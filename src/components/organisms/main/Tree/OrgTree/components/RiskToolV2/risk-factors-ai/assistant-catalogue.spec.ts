import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { acceptPendingAiSuggestion } from './accept-pending-ai-suggestion.util';
const source = readFileSync('src/components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/resolve-assistant-catalogue.ts', 'utf8');
const exports: any = {};
const requests: any[] = [];
let active = true, choice: string | null = 'existing', confirmed = true;
let response: any = { status: 'REVISED', suggestion: 'Inspeção a cada 6 meses conforme NR-12.', note: 'Preserva a frequência e a referência.', existingOptions: [{ id: 'existing', label: 'Inspeção a cada 6 meses conforme NR-12.', reason: 'Mesmo mecanismo, frequência e norma.', role: 'recommendation', classification: 'ENG', system: true }] };
const api = { post: async (url: string, body: any) => {
  requests.push({ url, body });
  if (url.endsWith('neutral-language')) return { data: response };
  return { data: { id: url.endsWith('existing-selection') ? body.id : 'created', recName: body.role === 'recommendation' ? response.suggestion : null, medName: body.role === 'control' ? response.suggestion : null, recType: body.role === 'recommendation' ? 'ENG' : null, medType: body.role === 'control' ? 'ENG' : null, status: 'ACTIVE' } };
} };
runInNewContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, { exports, require: () => ({ api }) });
const suggestion: any = { key: 'original-key', riskId: 'risk', value: 'Inspecionar a cada 6 meses conforme NR-12.', field: 'recommendedEngineeringMeasures', action: 'accept-recommendation', recType: 'ENG' };
const params: any = { suggestion, companyId: 'company', isActive: () => active, choose: async () => choice, confirm: async () => confirmed };
(async () => {
  assert.equal((await exports.resolveAssistantCatalogue(params)).id, 'existing');
  assert.deepEqual(requests.map(r => r.url), ['/rec-med/neutral-language', '/rec-med/existing-selection']);
  assert.equal(requests[1].body.expectedLabel, response.suggestion);
  const recReview = response;
  response = { ...response, existingOptions: response.existingOptions.map((o: any) => ({ ...o, role: 'control' })) };
  assert.equal((await exports.resolveAssistantCatalogue({ ...params, suggestion: { ...suggestion, action: 'confirm-existence', field: 'existingEngineeringMeasures' } })).medName, response.suggestion);
  response = recReview;
  choice = 'new'; requests.length = 0;
  assert.equal((await exports.resolveAssistantCatalogue(params)).id, 'created');
  assert.equal(requests[1].body.confirmed, true); assert.equal(requests[1].body.text, response.suggestion);
  confirmed = false; requests.length = 0;
  assert.equal(await exports.resolveAssistantCatalogue(params), null); assert.equal(requests.length, 1);
  active = false; confirmed = true; requests.length = 0;
  assert.equal(await exports.resolveAssistantCatalogue(params), null); assert.equal(requests.length, 1);
  active = true; response = { ...response, existingOptions: [...response.existingOptions, ...response.existingOptions, ...response.existingOptions] };
  await assert.rejects(exports.resolveAssistantCatalogue(params));
  const row: any = { id: 'row', riskId: 'risk', recs: [], adms: [], engs: [], generateSources: [] };
  for (const field of ['recommendedEngineeringMeasures', 'existingEngineeringMeasures', 'existingAdministrativeMeasures']) {
    const rec = field.startsWith('recommended'); const writes: any[] = [], marked: string[] = [];
    const selected: any = { id: 'selected', recName: rec ? 'Descrição neutra.' : null, medName: rec ? null : 'Descrição neutra.' };
    const result = await acceptPendingAiSuggestion({
      suggestion: { ...suggestion, field, action: rec ? 'accept-recommendation' : 'confirm-existence' }, riskData: row, companyId: 'company',
      resolveCatalogue: async () => selected, confirmExistence: async () => true,
      write: async payload => { writes.push(payload); },
      readSavedRow: async () => ({ ...row, [rec ? 'recs' : field.includes('Engineering') ? 'engs' : 'adms']: [selected] }),
      markApplied: key => marked.push(key),
    });
    assert.equal(result, 'applied'); assert.deepEqual(marked, ['original-key']);
    const payload = writes[0];
    assert.equal(payload.recAddOnly, undefined); assert.equal(payload.engsAddOnly, undefined); assert.equal(payload.admsAddOnly, undefined);
    assert.deepEqual(Object.keys(payload).filter(key => key !== 'probabilityAfter'), [rec ? 'recs' : field.includes('Engineering') ? 'engs' : 'adms']);
  }
  let writes = 0;
  const result = await acceptPendingAiSuggestion({ suggestion, riskData: row, companyId: 'company', resolveCatalogue: async () => null, confirmExistence: async () => true, write: async () => { writes++; }, readSavedRow: async () => row, markApplied: () => { throw Error('must remain pending'); } });
  assert.equal(result, 'cancelled'); assert.equal(writes, 0);
  console.log('PASS: catalogue review, revalidation, explicit creation/cancel, stale occurrence, invalid contract, three column payloads preserve one role and verify its ID.');
})().catch(e => { console.error(e); process.exitCode = 1; });
