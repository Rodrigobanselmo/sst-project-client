import { annex13DeclarationContext } from 'core/utils/annex13-declaration';
import {
  annex13WizardStepError,
  isAnnex13ActivityRisk,
} from './annex13-wizard-flow';

it('recognizes chemical Anexo 13 catalogue activities without matching unrelated annexes', () => {
  const risk = (reference: string, type = 'QUI') => ({
    type,
    activities: [{ activityType: 'INSALUBRIDADE', description: reference }],
  });
  expect(
    isAnnex13ActivityRisk(
      risk('Grau Máximo — NR15 Anexo 13 (Lista Exemplificativa)'),
    ),
  ).toBe(true);
  expect(isAnnex13ActivityRisk(risk('NR-15 · Anexo 13 · Arsênio'))).toBe(true);
  for (const reference of [
    'NR15 Anexo 13-A',
    'NR15 Anexo 13A',
    'NR15 Anexo 14',
    'NR16 Anexo 13',
    'NR15 Anexos 11–13',
  ])
    expect(isAnnex13ActivityRisk(risk(reference))).toBe(false);
  expect(isAnnex13ActivityRisk(risk('NR15 Anexo 13', 'BIO'))).toBe(false);
  expect(
    isAnnex13ActivityRisk({
      type: 'QUI',
      name: 'Hidrocarbonetos sem referência',
    }),
  ).toBe(false);
});
it('does not infer a degree or apply benzene criteria to other agents', () => {
  const draft = {
    realActivity: 'Lubrificação de bomba.',
    activities: [
      {
        description: 'Óleos minerais',
        grauInsalubridade: 'MAX',
        activityType: 'INSALUBRIDADE',
      },
    ],
    custom: { preserved: true },
  };
  const before = JSON.stringify(draft);
  for (let step = 0; step < 4; step++)
    expect(annex13WizardStepError(step, draft)).toBeUndefined();
  expect(JSON.stringify(draft)).toBe(before);
  expect(annex13WizardStepError(1, { activities: [] })).toContain(
    'Adicione uma atividade',
  );
  expect(
    annex13WizardStepError(1, {
      activities: [{ activityType: 'PERICULOSIDADE' }],
    }),
  ).toContain('Adicione uma atividade');
  expect(
    annex13WizardStepError(1, {
      activities: [],
      proposal: { suggestions: draft.activities },
    }),
  ).toContain('Adicionar à seleção');
  expect(
    annex13WizardStepError(0, { realActivity: 'x'.repeat(8001) }),
  ).toContain('8.000');
});

it('includes reviewed activity-linked and zero-exposure agents without changing their criteria', () => {
  for (const status of ['CONDITIONAL_ACTIVITY', 'ZERO_EXPOSURE']) {
    const risk = {
      type: 'QUI',
      json: {
        nr15ChemicalReview: {
          version: 'NR15_CHEMICAL_REVIEW_20261212',
          status,
          annex: '13',
          subject: 'Critério específico do agente',
          condition: 'Condição original preservada.',
          possibleDegrees: status === 'ZERO_EXPOSURE' ? [] : ['MED', 'MAX'],
          referenceDegree: null,
          degreeDefinition: 'ACTIVITY_LINKED',
          identity: { cas: null, name: 'Agente de teste' },
        },
      },
    };
    const before = JSON.stringify(risk);
    expect(isAnnex13ActivityRisk(risk)).toBe(true);
    expect(JSON.stringify(risk)).toBe(before);
    expect(
      isAnnex13ActivityRisk({
        ...risk,
        json: {
          nr15ChemicalReview: { ...risk.json.nr15ChemicalReview, annex: '11' },
        },
      }),
    ).toBe(false);
  }
});

it('blocks stale declaration consent at foundation without changing the edited activity', () => {
  const activity = { activityType: 'INSALUBRIDADE', description: 'Operação normativa', grauInsalubridade: 'MAX' };
  const risk = { id: 'risk', activities: [activity] };
  const value = { realActivity: 'Lubrificação da bomba.', activities: [activity], annex13Declaration: { version: 1, statement: 'Caracterização revisada.', reviewed: true, context: '' } };
  value.annex13Declaration.context = annex13DeclarationContext(risk, value);
  expect(annex13WizardStepError(2, value, risk)).toBeUndefined();
  value.realActivity = 'Lubrificação da bomba durante manutenção mecânica.';
  const before = JSON.stringify(value);
  expect(annex13WizardStepError(2, value, risk)).toContain('confirme o aceite');
  expect(JSON.stringify(value)).toBe(before);
  value.annex13Declaration.reviewed = false;
  expect(annex13WizardStepError(2, value, risk)).toContain('confirme o aceite');
  value.annex13Declaration.reviewed = true;
  value.annex13Declaration.context = annex13DeclarationContext(risk, value);
  expect(annex13WizardStepError(2, value, risk)).toBeUndefined();
  expect(annex13WizardStepError(2, { ...value, annex13Declaration: undefined }, risk)).toBeUndefined();
});
