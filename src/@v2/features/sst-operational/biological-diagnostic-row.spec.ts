import assert from 'node:assert/strict';
import { test } from 'node:test';
import { biologicalDiagnosticRow } from './biological-diagnostic-row';
import {
  evaluateBiologicalAnnex14,
  BIOLOGICAL_SCOPE,
} from 'core/utils/biological-annex14';
const code = 'NR15_14_05';
const risk = {
  id: Object.keys(BIOLOGICAL_SCOPE).find((id) =>
    BIOLOGICAL_SCOPE[id].includes(code),
  ),
  type: 'BIO',
};
const row: any = {
  id: 'isolated',
  exposure: 'HP',
  activities: {
    realActivity: 'Atendimento clínico hipotético.',
    activities: [{ activityType: 'INSALUBRIDADE', normativeCode: code }],
    biologicalConditions: {
      version: 2,
      conclusionMode: 'NR15_LITERAL',
      operations: [
        {
          code,
          contactConfirmed: 'YES',
          specificConfirmed: 'YES',
          routine: 'INTERMITTENT',
          isolationContact: 'NO',
          neutralization: 'NOT_ESTABLISHED',
        },
      ],
    },
  },
};
test('pendências de contato incluem habitualidade ausente sem presumir fatos', () => {
  const draft = structuredClone(row);
  draft.exposure = null;
  const operation = draft.activities.biologicalConditions.operations[0];
  operation.contactConfirmed = 'UNKNOWN';
  operation.specificConfirmed = 'UNKNOWN';
  const before = JSON.stringify(draft);
  const result = evaluateBiologicalAnnex14(risk, biologicalDiagnosticRow(draft));
  assert.equal(result.status, 'INSUFFICIENT');
  assert.match(result.conclusion, /contato efetivo/);
  assert.match(result.conclusion, /pacientes/);
  assert.match(result.conclusion, /habitualidade não informada/);
  assert.equal(JSON.stringify(draft), before);
  draft.exposure = 'HI';
  assert.doesNotMatch(evaluateBiologicalAnnex14(risk, biologicalDiagnosticRow(draft)).conclusion, /habitualidade não informada/);
});
test('conclusão usa a habitualidade atual da tela apesar da rotina antiga na resposta', () => {
  const before = JSON.stringify(row);
  for (const [exposure, expected] of [
    ['HP', 'CHARACTERIZED'],
    ['HI', 'NOT_CHARACTERIZED'],
    ['O', 'NOT_CHARACTERIZED'],
    [null, 'INSUFFICIENT'],
  ]) {
    assert.equal(
      evaluateBiologicalAnnex14(
        risk,
        biologicalDiagnosticRow({ ...row, exposure }),
      ).status,
      expected,
    );
  }
  assert.equal(JSON.stringify(row), before);
});
test('troca de critério atualiza imediatamente sem aguardar a resposta do servidor', () => {
  const intermittent = { ...row, exposure: 'HI' };
  const patch = {
    activities: {
      ...row.activities,
      biologicalConditions: {
        ...row.activities.biologicalConditions,
        conclusionMode: 'TST',
      },
    },
  };
  assert.equal(
    evaluateBiologicalAnnex14(risk, biologicalDiagnosticRow(intermittent))
      .status,
    'NOT_CHARACTERIZED',
  );
  assert.equal(
    evaluateBiologicalAnnex14(
      risk,
      biologicalDiagnosticRow(intermittent, patch),
    ).status,
    'CHARACTERIZED',
  );
  assert.equal(
    row.activities.biologicalConditions.conclusionMode,
    'NR15_LITERAL',
  );
});
test('resposta sem exposição preserva rotina e contrato inválido não é completado', () => {
  const { exposure, ...withoutExposure } = row;
  assert.equal(
    biologicalDiagnosticRow(withoutExposure).activities,
    row.activities,
  );
  const invalid = {
    ...row,
    activities: { biologicalConditions: { version: 2 } },
  };
  assert.equal(biologicalDiagnosticRow(invalid).activities, invalid.activities);
});
