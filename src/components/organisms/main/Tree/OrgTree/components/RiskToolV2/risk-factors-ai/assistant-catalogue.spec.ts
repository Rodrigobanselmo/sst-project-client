import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { acceptPendingAiSuggestion } from './accept-pending-ai-suggestion.util';
const source = readFileSync(
  'src/components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/resolve-assistant-catalogue.ts',
  'utf8',
);
const catalogueExports: any = {};
const requests: any[] = [];
let active = true,
  choice: string | null = 'existing',
  confirmed = true;
let editedText: string | undefined;
let response: any = {
  status: 'REVISED',
  suggestion: 'Inspeção a cada 6 meses conforme NR-12.',
  note: 'Preserva a frequência e a referência.',
  existingOptions: [
    {
      id: 'existing',
      label: 'Inspeção a cada 6 meses conforme NR-12.',
      reason: 'Mesmo mecanismo, frequência e norma.',
      role: 'recommendation',
      classification: 'ENG',
      system: true,
    },
  ],
};
const api = {
  post: async (url: string, body: any) => {
    requests.push({ url, body });
    if (url.endsWith('neutral-language')) return { data: response };
    if (url.startsWith('/generate-source/'))
      return {
        data: {
          id:
            url.endsWith('existing-selection') ||
            url.endsWith('catalogue-update')
              ? body.id
              : 'created-source',
          name: response.suggestion,
          riskId: body.riskId,
          status: 'ACTIVE',
        },
      };
    return {
      data: {
        id: url.endsWith('existing-selection') ? body.id : 'created',
        recName: body.role === 'recommendation' ? response.suggestion : null,
        medName: body.role === 'control' ? response.suggestion : null,
        recType: body.role === 'recommendation' ? 'ENG' : null,
        medType: body.role === 'control' ? 'ENG' : null,
        status: 'ACTIVE',
      },
    };
  },
};
runInNewContext(
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  { exports: catalogueExports, require: () => ({ api }) },
);
const suggestion: any = {
  key: 'original-key',
  riskId: 'risk',
  value: 'Inspecionar a cada 6 meses conforme NR-12.',
  field: 'recommendedEngineeringMeasures',
  action: 'accept-recommendation',
  recType: 'ENG',
};
const params: any = {
  suggestion,
  companyId: 'company',
  isActive: () => active,
  choose: async () =>
    choice ? { id: choice, text: editedText ?? response.suggestion } : null,
  confirm: async () => confirmed,
};
(async () => {
  assert.equal(
    (await catalogueExports.resolveAssistantCatalogue(params)).id,
    'existing',
  );
  assert.deepEqual(
    requests.map((r) => r.url),
    ['/rec-med/neutral-language', '/rec-med/existing-selection'],
  );
  assert.equal(requests[1].body.expectedLabel, response.suggestion);
  const recReview = response;
  response = {
    ...response,
    existingOptions: response.existingOptions.map((o: any) => ({
      ...o,
      role: 'control',
    })),
  };
  assert.equal(
    (
      await catalogueExports.resolveAssistantCatalogue({
        ...params,
        suggestion: {
          ...suggestion,
          action: 'confirm-existence',
          field: 'existingEngineeringMeasures',
        },
      })
    ).medName,
    response.suggestion,
  );
  response = recReview;
  choice = 'new';
  requests.length = 0;
  assert.equal(
    (await catalogueExports.resolveAssistantCatalogue(params)).id,
    'created',
  );
  assert.equal(requests[1].body.confirmed, true);
  assert.equal(requests[1].body.text, response.suggestion);
  choice = null;
  requests.length = 0;
  assert.equal(await catalogueExports.resolveAssistantCatalogue(params), null);
  assert.equal(requests.length, 1);
  active = false;
  choice = 'new';
  confirmed = true;
  requests.length = 0;
  assert.equal(await catalogueExports.resolveAssistantCatalogue(params), null);
  assert.equal(requests.length, 1);
  active = true;
  response = {
    ...response,
    existingOptions: [
      ...response.existingOptions,
      ...response.existingOptions,
      ...response.existingOptions,
    ],
  };
  await assert.rejects(catalogueExports.resolveAssistantCatalogue(params));
  const row: any = {
    id: 'row',
    riskId: 'risk',
    probability: null,
    probabilityAuthority: null,
    recs: [],
    adms: [],
    engs: [],
    generateSources: [],
  };
  for (const field of [
    'recommendedEngineeringMeasures',
    'existingEngineeringMeasures',
    'existingAdministrativeMeasures',
  ]) {
    const rec = field.startsWith('recommended');
    const writes: any[] = [],
      marked: string[] = [];
    const selected: any = {
      id: 'selected',
      recName: rec ? 'Descrição neutra.' : null,
      medName: rec ? null : 'Descrição neutra.',
    };
    const result = await acceptPendingAiSuggestion({
      suggestion: {
        ...suggestion,
        field,
        action: rec ? 'accept-recommendation' : 'confirm-existence',
      },
      riskData: row,
      companyId: 'company',
      resolveCatalogue: async () => selected,
      confirmExistence: async () => {
        throw Error(
          'Existence is confirmed in the catalogue review, not a separate modal',
        );
      },
      write: async (payload) => {
        writes.push(payload);
      },
      readSavedRow: async () => ({
        ...row,
        [rec ? 'recs' : field.includes('Engineering') ? 'engs' : 'adms']: [
          selected,
        ],
      }),
      markApplied: (key) => marked.push(key),
    });
    assert.equal(result, 'applied');
    assert.deepEqual(marked, ['original-key']);
    const payload = writes[0];
    assert.equal(payload.recAddOnly, undefined);
    assert.equal(payload.engsAddOnly, undefined);
    assert.equal(payload.admsAddOnly, undefined);
    assert.equal(
      'probabilityAfter' in payload,
      false,
      'A catalogue link without baseline probability must not write a residual',
    );
    assert.deepEqual(
      Object.keys(payload).filter((key) => key !== 'probabilityAfter'),
      [rec ? 'recs' : field.includes('Engineering') ? 'engs' : 'adms'],
    );
  }
  let writes = 0;
  const result = await acceptPendingAiSuggestion({
    suggestion,
    riskData: row,
    companyId: 'company',
    resolveCatalogue: async () => null,
    confirmExistence: async () => true,
    write: async () => {
      writes++;
    },
    readSavedRow: async () => row,
    markApplied: () => {
      throw Error('must remain pending');
    },
  });
  assert.equal(result, 'cancelled');
  assert.equal(writes, 0);
  const sourceSuggestion: any = {
    ...suggestion,
    field: 'generateSource',
    action: 'add',
    value: 'Movimentos repetitivos de mãos e punhos.',
  };
  active = true;
  choice = 'existing';
  confirmed = true;
  requests.length = 0;
  response = {
    status: 'UNCHANGED',
    suggestion: sourceSuggestion.value,
    note: 'Texto preservado.',
    existingOptions: [
      {
        id: 'existing',
        label: sourceSuggestion.value,
        reason: 'Mesmo mecanismo.',
        role: 'source',
        classification: 'Fonte geradora',
        system: true,
      },
    ],
  };
  const sourceSelected = await catalogueExports.resolveAssistantCatalogue({
    ...params,
    suggestion: sourceSuggestion,
  });
  assert.equal(sourceSelected.id, 'existing');
  assert.deepEqual(
    requests.map((r) => r.url),
    [
      '/generate-source/neutral-language',
      '/generate-source/existing-selection',
    ],
  );
  assert.deepEqual(JSON.parse(JSON.stringify(requests[0].body)), {
    companyId: 'company',
    riskId: 'risk',
    text: sourceSuggestion.value,
  });
  const sourceWrites: any[] = [],
    sourceMarks: string[] = [];
  assert.equal(
    await acceptPendingAiSuggestion({
      suggestion: sourceSuggestion,
      riskData: row,
      companyId: 'company',
      resolveCatalogue: async () => sourceSelected,
      confirmExistence: async () => true,
      write: async (payload) => {
        sourceWrites.push(payload);
      },
      readSavedRow: async () => ({ ...row, generateSources: [sourceSelected] }),
      markApplied: (key) => sourceMarks.push(key),
    }),
    'applied',
  );
  assert.deepEqual(sourceWrites, [{ generateSources: ['existing'] }]);
  assert.deepEqual(sourceMarks, ['original-key']);
  const failedMarks: string[] = [];
  assert.equal(
    await acceptPendingAiSuggestion({
      suggestion: sourceSuggestion,
      riskData: row,
      companyId: 'company',
      resolveCatalogue: async () => sourceSelected,
      confirmExistence: async () => true,
      write: async () => {},
      readSavedRow: async () => row,
      markApplied: (key) => failedMarks.push(key),
    }),
    'failed',
  );
  assert.equal(failedMarks.length, 0);
  choice = 'new';
  requests.length = 0;
  assert.equal(
    (
      await catalogueExports.resolveAssistantCatalogue({
        ...params,
        suggestion: sourceSuggestion,
      })
    ).id,
    'created-source',
  );
  assert.equal(requests[1].url, '/generate-source/suggestion-confirmation');
  assert.equal(requests[1].body.confirmed, true);
  editedText = 'Realizar AEP das tarefas de transporte manual.';
  requests.length = 0;
  await catalogueExports.resolveAssistantCatalogue({
    ...params,
    suggestion: sourceSuggestion,
  });
  assert.equal(
    requests[1].body.text,
    editedText,
    'Creation must preserve the human revision',
  );
  editedText = ' ';
  requests.length = 0;
  await assert.rejects(
    catalogueExports.resolveAssistantCatalogue({
      ...params,
      suggestion: sourceSuggestion,
    }),
    /descrição/,
  );
  assert.equal(requests.length, 1, 'Invalid human revision must not write');
  editedText = undefined;
  choice = null;
  requests.length = 0;
  assert.equal(
    await catalogueExports.resolveAssistantCatalogue({
      ...params,
      suggestion: sourceSuggestion,
    }),
    null,
  );
  assert.equal(requests.length, 1);
  choice = 'update:existing';
  confirmed = true;
  requests.length = 0;
  await assert.rejects(
    catalogueExports.resolveAssistantCatalogue({
      ...params,
      suggestion: sourceSuggestion,
      canUpdateCatalogue: false,
    }),
    /MASTER/,
  );
  assert.equal(requests.length, 1);
  requests.length = 0;
  const updatedSource = await catalogueExports.resolveAssistantCatalogue({
    ...params,
    suggestion: sourceSuggestion,
    canUpdateCatalogue: true,
  });
  assert.equal(updatedSource.id, 'existing');
  assert.equal(requests[1].url, '/generate-source/catalogue-update');
  assert.equal(requests[1].body.text, sourceSuggestion.value);
  editedText = 'Texto manual com AEP.';
  requests.length = 0;
  await catalogueExports.resolveAssistantCatalogue({
    ...params,
    suggestion: sourceSuggestion,
    canUpdateCatalogue: true,
  });
  assert.equal(
    requests[1].body.text,
    editedText,
    'Master updates must preserve the human revision',
  );
  editedText = undefined;
  assert.equal(
    requests[1].body.expectedLabel,
    response.existingOptions[0].label,
  );
  assert.equal(requests[1].body.confirmed, true);
  requests.length = 0;
  confirmed = false;
  assert.equal(
    await catalogueExports.resolveAssistantCatalogue({
      ...params,
      suggestion: sourceSuggestion,
      canUpdateCatalogue: true,
    }),
    null,
  );
  assert.equal(requests.length, 1);
  console.log(
    'PASS: catalogue review, revalidation, explicit creation/cancel, stale occurrence, invalid contract, three column payloads preserve one role and verify its ID.',
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
