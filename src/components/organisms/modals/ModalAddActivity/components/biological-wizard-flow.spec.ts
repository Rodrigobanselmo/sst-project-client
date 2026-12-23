import {
  biologicalWizardStepError,
  isBiologicalActivityRisk,
} from './biological-wizard-flow';
import catalogue from 'core/utils/biological-legacy-catalogue.spec.fixture.json';
import { evaluateBiologicalAnnex14 } from 'core/utils/biological-annex14';

const risk = catalogue.find(
  (r) => r.activities[0].normativeCode === 'NR15_14_03',
)!;
const value = () => ({
  realActivity: 'Coleta de amostras em galerias e tanques de esgoto.',
  activities: [
    {
      ...risk.activities[0],
      subActivity: risk.activities[0].subActivities[0].description,
    },
  ],
  biologicalExposure: 'HP',
  biologicalConditions: {
    version: 2,
    conclusionMode: 'NR15_LITERAL',
    operations: [
      {
        code: 'NR15_14_03',
        contactConfirmed: 'YES',
        specificConfirmed: 'YES',
        routine: 'CONTINUOUS',
        neutralization: 'NOT_ESTABLISHED',
      },
    ],
    notes: 'Premissas hipotéticas.',
    references: 'Documento da avaliação.',
  },
});
it('uses the existing biological scope and leaves other annexes/types outside the wizard', () => {
  expect(catalogue.every(isBiologicalActivityRisk)).toBe(true);
  expect(isBiologicalActivityRisk({ ...risk, type: 'QUI' })).toBe(false);
  expect(isBiologicalActivityRisk({ id: 'unknown', type: 'BIO' })).toBe(false);
});
it('requires adoption rather than a suggestion or another reference type', () => {
  for (const activities of [
    [],
    [{ activityType: 'PERICULOSIDADE' }],
    [{ activityType: 'NOCIVIDADE_PREVIDENCIARIA' }],
  ])
    expect(
      biologicalWizardStepError(1, { ...value(), activities }, risk),
    ).toContain('Adicione uma atividade');
  expect(biologicalWizardStepError(1, value(), risk)).toBeUndefined();
});
it('preserves sewage fields and the original diagnostic while navigating every step', () => {
  const draft = value();
  const before = JSON.stringify(draft);
  const result = evaluateBiologicalAnnex14(risk, {
    exposure: 'HP',
    activities: draft,
  });
  for (const step of [0, 1, 2, 1, 0, 1, 2])
    expect(biologicalWizardStepError(step, draft, risk)).toBeUndefined();
  expect(JSON.stringify(draft)).toBe(before);
  expect(
    evaluateBiologicalAnnex14(risk, { exposure: 'HP', activities: draft }),
  ).toEqual(result);
});
it('allows a pending biological evaluation without confirming contact or neutralization', () => {
  const draft = {
    ...value(),
    biologicalConditions: { version: 2, operations: [{ code: 'NR15_14_03' }] },
  };
  expect(biologicalWizardStepError(2, draft, risk)).toBeUndefined();
  expect(evaluateBiologicalAnnex14(risk, { activities: draft }).status).toBe(
    'INSUFFICIENT',
  );
});
it('keeps contract validation and agent-specific scope without mutating removed-operation drafts', () => {
  expect(
    biologicalWizardStepError(
      2,
      { ...value(), biologicalConditions: { version: 99, operations: [] } },
      risk,
    ),
  ).toContain('inválidas');
  const draft = value();
  draft.biologicalConditions.operations.push({
    ...draft.biologicalConditions.operations[0],
    code: 'NR15_14_01',
  });
  const before = JSON.stringify(draft);
  expect(biologicalWizardStepError(2, draft, risk)).toBeUndefined();
  expect(JSON.stringify(draft)).toBe(before);
});
it('retains text limits and optional-reference requirements', () => {
  expect(
    biologicalWizardStepError(0, { realActivity: 'x'.repeat(8001) }, risk),
  ).toContain('8.000');
  expect(
    biologicalWizardStepError(
      0,
      { realActivity: '', activities: [{ optionalReferenceId: 'x' }] },
      risk,
    ),
  ).toContain('Descreva');
});
