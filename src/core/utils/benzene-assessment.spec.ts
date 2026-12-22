import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  BENZENE_ACTIVITIES,
  BENZENE_ID,
  BENZENE_OTHER,
  benzeneValidationError,
  evaluateBenzene,
  isBenzeneRisk,
} from './benzene-assessment';

const selection = (code: string) => ({
  normativeCode: code,
  activityType: 'INSALUBRIDADE',
});
const draft = (code = BENZENE_OTHER) => ({
  realActivity: 'Atividade real já registrada no campo existente.',
  activities: [selection(code)],
  benzeneAssessment: {
    version: 1,
    justification:
      'Interpretação técnica demonstrativa, com fundamento a revisar.',
  },
});
test('as cinco referências identificam grau máximo, sem criar conclusão automática', () => {
  assert.equal(BENZENE_ACTIVITIES.length, 5);
  for (const [code] of BENZENE_ACTIVITIES) {
    const value = draft(code);
    assert.equal(benzeneValidationError(value), undefined);
    assert.equal(evaluateBenzene(value).degree, 'MAX');
    assert.equal(evaluateBenzene(value).status, 'REVIEW_REQUIRED');
  }
});
test('sexta opção exige só justificativa, reutilizando a atividade real', () => {
  const value = draft();
  assert.equal(benzeneValidationError(value), undefined);
  assert.equal(evaluateBenzene(value).degree, null);
  value.benzeneAssessment.justification = '   ';
  assert.match(benzeneValidationError(value)!, /justificativa/);
});
test('atividade real existente permanece obrigatória sem campo duplicado', () => {
  assert.match(
    benzeneValidationError({ ...draft(), realActivity: '' })!,
    /campo existente/,
  );
});
test('sexta opção não pode ser misturada às cinco referências', () => {
  const value = draft();
  value.activities.push(selection(BENZENE_ACTIVITIES[0][0]));
  assert.match(benzeneValidationError(value)!, /separadamente/);
});
test('referências inválidas, duplicadas e contratos malformados são rejeitados', () => {
  assert.ok(benzeneValidationError(draft('BENZENE_13_FORGED')));
  const value = draft();
  value.activities.push(value.activities[0]);
  assert.ok(benzeneValidationError(value));
  assert.ok(
    benzeneValidationError({ ...draft(), benzeneAssessment: { version: 99 } }),
  );
  assert.ok(
    benzeneValidationError({
      ...draft(),
      benzenePrevention: { version: 1, ppeob: {} },
    }),
  );
  assert.ok(
    benzeneValidationError({
      ...draft(),
      benzeneAssessment: { version: 1, justification: 'x'.repeat(8001) },
    }),
  );
});
test('gestão, composição e VRT não alteram o resultado trabalhista', () => {
  const value = draft(BENZENE_ACTIVITIES[0][0]);
  const expected = evaluateBenzene(value);
  for (const applicability of ['APPLIES', 'OUTSIDE_SCOPE', 'UNKNOWN']) {
    const next = {
      ...value,
      benzenePrevention: {
        version: 1,
        applicability,
        composition: '0,1%',
        exposureEvaluation: 'Abaixo do VRT',
        ppeob: 'Documentado',
      },
    };
    assert.equal(benzeneValidationError(next), undefined);
    assert.deepEqual(evaluateBenzene(next), expected);
  }
});
test('salvar e reabrir o contrato mantém a atividade, justificativa e prevenção separadas', () => {
  const value = {
    ...draft(),
    benzenePrevention: {
      version: 1,
      applicability: 'UNKNOWN',
      controls: 'A verificar',
    },
  };
  const reopened = JSON.parse(JSON.stringify(value));
  assert.deepEqual(reopened, value);
  assert.equal(benzeneValidationError(reopened), undefined);
  assert.equal(evaluateBenzene(reopened).degree, null);
});
test('legados sem resposta não recebem fatos ou grau por inferência', () => {
  const legacy = { realActivity: 'Registro antigo', activities: [] };
  const before = JSON.stringify(legacy);
  assert.equal(benzeneValidationError(legacy), undefined);
  assert.equal(evaluateBenzene(legacy).status, 'PENDING');
  assert.equal(JSON.stringify(legacy), before);
});
test('o fluxo não se aplica a outro hidrocarboneto ou à benzidina', () => {
  assert.equal(isBenzeneRisk({ id: BENZENE_ID }), true);
  assert.equal(isBenzeneRisk({ cas: '71-43-2', appendix: '13-A' }), true);
  assert.equal(isBenzeneRisk({ cas: '92-87-5', appendix: '13' }), false);
});

test('conclusão direta depende da exposição e dos controles, não do PPEOB', () => {
  const value = {
    ...draft(BENZENE_ACTIVITIES[0][0]),
    benzeneAssessment: {
      version: 1,
      exposure: 'YES',
      controls: 'NOT_ELIMINATED',
    },
  };
  assert.equal(evaluateBenzene(value).status, 'CHARACTERIZED');
  assert.equal(
    evaluateBenzene({
      ...value,
      benzeneAssessment: { ...value.benzeneAssessment, exposure: 'UNKNOWN' },
    }).status,
    'REVIEW_REQUIRED',
  );
  assert.equal(
    evaluateBenzene({
      ...value,
      benzeneAssessment: { ...value.benzeneAssessment, controls: 'ELIMINATED' },
    }).status,
    'REVIEW_REQUIRED',
  );
  assert.equal(
    evaluateBenzene({
      ...value,
      benzeneAssessment: { ...value.benzeneAssessment, exposure: 'NO' },
    }).status,
    'NOT_CHARACTERIZED',
  );
});

import { benzeneScenarioContext } from './benzene-assessment';
const risk = { severity: 5 };
function professional(probability = 3) {
  const value: any = draft();
  const row: any = { probability, exposure: 'HI', generateSources: [{ name: 'Amostragem' }], adms: [{ medName: 'Restrição de acesso' }], engs: [], epis: [], activities: value };
  Object.assign(value.benzeneAssessment, { professionalMode: 'CURRENT_OCCUPATIONAL_RISK', professionalAdopted: true });
  value.benzeneAssessment.professionalContext = benzeneScenarioContext(risk, row);
  return { value, row };
}
test('risco atual alto prevalece sobre residual projetado baixo', () => {
  const { value, row } = professional();
  Object.assign(row, { probabilityAfter: 1, residualLegacyBand: 1, residualLabel: 'Muito baixo' });
  const result = evaluateBenzene(value, risk, row);
  assert.equal(result.status, 'CHARACTERIZED');
  assert.equal(result.degree, 'MAX');
  assert.match(result.text, /neutralização não foi estabelecida/);
});
test('baixo ou moderado não declaram neutralização automaticamente', () => {
  const { value, row } = professional(1);
  assert.equal(evaluateBenzene(value, risk, row).status, 'NOT_CHARACTERIZED');
  assert.match(evaluateBenzene(value, risk, row).text, /não constitui declaração de neutralização/);
});
test('alterar cenário, controles ou risco atual exige confirmação renovada', () => {
  for (const change of [ (r: any) => r.generateSources.push({ name: 'Outra fonte' }), (r: any) => r.probability = 1, (r: any) => r.adms = [], (r: any) => r.activities.realActivity += ' alteração' ]) {
    const { value, row } = professional(); change(row);
    assert.equal(evaluateBenzene(value, risk, row).status, 'REVIEW_REQUIRED');
  }
});
test('neutralização por controles existentes exige confirmação e fundamento atuais', () => {
  const { value, row } = professional(1);
  Object.assign(value.benzeneAssessment, { neutralization: 'OTHER_CONTROLS', neutralizationBasis: 'Controles implementados e verificados.', otherControlsEffective: true });
  assert.equal(evaluateBenzene(value, risk, row).status, 'REVIEW_REQUIRED');
  value.benzeneAssessment.neutralizationContext = benzeneScenarioContext(risk, row);
  assert.equal(evaluateBenzene(value, risk, row).status, 'NOT_CHARACTERIZED');
  value.benzeneAssessment.otherControlsEffective = false;
  assert.equal(evaluateBenzene(value, risk, row).status, 'REVIEW_REQUIRED');
});
test('EPI reaproveita os nove critérios e validade, sem quantidade mínima artificial', () => {
  const checks = ['efficientlyCheck','epcCheck','longPeriodsCheck','validationCheck','tradeSignCheck','sanitationCheck','maintenanceCheck','unstoppedCheck','trainingCheck'];
  const { value, row } = professional(1);
  row.epis = [{ id: 10, ca: '12345', isValid: true, expiredDate: '2099-01-01', epiRiskData: Object.fromEntries(checks.map(k => [k, true])) }];
  Object.assign(value.benzeneAssessment, { neutralization: 'EPI', neutralizationBasis: 'Suficiência do conjunto verificada.' });
  const confirm = () => {
    value.benzeneAssessment.professionalContext = benzeneScenarioContext(risk, row);
    value.benzeneAssessment.neutralizationContext = benzeneScenarioContext(risk, row);
  };
  confirm();
  assert.equal(evaluateBenzene(value, risk, row).status, 'NOT_CHARACTERIZED');
  for (const check of checks) {
    row.epis[0].epiRiskData[check] = false; confirm();
    assert.equal(evaluateBenzene(value, risk, row).status, 'REVIEW_REQUIRED');
    row.epis[0].epiRiskData[check] = true;
  }
  row.epis[0].expiredDate = '2000-01-01'; confirm();
  assert.equal(evaluateBenzene(value, risk, row).status, 'REVIEW_REQUIRED');
});

import { missingBenzeneReferences } from './benzene-assessment';
test('vínculo de catálogo é aditivo e não modifica as referências existentes', () => {
  const original = [{ normativeCode: BENZENE_ACTIVITIES[0][0], description: 'Referência previamente revisada' }];
  const before = JSON.stringify(original);
  const missing = missingBenzeneReferences(original);
  assert.equal(missing.length, 5);
  assert.equal(missing.filter(x => x.grauInsalubridade === 'MAX').length, 4);
  assert.equal(missingBenzeneReferences([...original, ...missing]).length, 0);
  assert.equal(JSON.stringify(original), before);
});
test('laudo com getters usa a mesma conclusão e contexto do editor', () => {
  const { value, row } = professional();
  const documentRow = { ...row, administrativeMeasures: row.adms.map((x: any) => ({ name: x.medName })), engineeringMeasures: [] };
  delete documentRow.adms; delete documentRow.engs;
  Object.defineProperty(documentRow, 'probability', { enumerable: false, get: () => 3 });
  Object.defineProperty(documentRow, 'isQuantity', { enumerable: false, get: () => false });
  assert.equal(evaluateBenzene(value, risk, documentRow).status, 'CHARACTERIZED');
});
