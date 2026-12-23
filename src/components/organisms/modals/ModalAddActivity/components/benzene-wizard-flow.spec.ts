import { BENZENE_OTHER } from 'core/utils/benzene-assessment';
import {
  BENZENE_WIZARD_STEPS,
  benzeneWizardStepError,
  firstBenzeneWizardIssue,
} from './benzene-wizard-flow';
const value = () => ({
  realActivity: 'Coleta manual em ponto de amostragem.',
  activities: [{ normativeCode: BENZENE_OTHER, activityType: 'INSALUBRIDADE' }],
  benzeneAssessment: {
    version: 1,
    justification: 'Fundamentação do profissional para o cenário.',
  },
  benzenePrevention: {
    version: 1,
    composition: 'Composição preservada para o PGR.',
  },
});
describe('benzene guided review', () => {
  it('starts with the activity and reserves the conclusion for the final stage', () => {
    expect(BENZENE_WIZARD_STEPS.map((s) => s.label)).toEqual([
      'Atividade real',
      'Enquadramento',
      'Fundamentação',
      'Revisão final',
    ]);
  });
  it.each(['', '   ', 'x'.repeat(8001)])(
    'does not advance without a valid activity (%s)',
    (realActivity) => {
      expect(benzeneWizardStepError(0, { ...value(), realActivity })).toContain(
        'atividade real',
      );
    },
  );
  it('requires a reference before advancing and detects duplicate/mixed choices', () => {
    expect(benzeneWizardStepError(1, { ...value(), activities: [] })).toContain(
      'Selecione',
    );
    expect(
      benzeneWizardStepError(1, {
        ...value(),
        activities: [...value().activities, ...value().activities],
      }),
    ).toContain('Revise');
  });
  it('returns to the first affected step after going back and clearing earlier data', () => {
    expect(
      firstBenzeneWizardIssue({ ...value(), realActivity: '' }),
    ).toMatchObject({ step: 0 });
    expect(
      firstBenzeneWizardIssue({ ...value(), activities: [] }),
    ).toMatchObject({ step: 1 });
    expect(
      firstBenzeneWizardIssue({
        ...value(),
        benzeneAssessment: { version: 1 },
      }),
    ).toMatchObject({ step: 2 });
  });
  it('keeps all drafts unchanged and permits reviewing/saving a pending assessment without auto-confirming', () => {
    const draft = value();
    const snapshot = JSON.stringify(draft);
    for (const step of [0, 1, 2, 1, 0, 1, 2])
      expect(benzeneWizardStepError(step, draft)).toBeUndefined();
    expect(firstBenzeneWizardIssue(draft)).toBeUndefined();
    expect(JSON.stringify(draft)).toBe(snapshot);
    expect(
      (draft.benzeneAssessment as any).professionalAdopted,
    ).toBeUndefined();
    expect(draft.benzenePrevention.composition).toContain('preservada');
  });
});
