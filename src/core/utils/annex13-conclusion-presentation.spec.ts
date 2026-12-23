import {
  annex13DeclarationContext,
  annex13DeclarationReviewed,
  annex13DeclarationError,
} from './annex13-declaration';
import { annex13ConclusionPresentation } from './annex13-conclusion-presentation';
const activity = {
  normativeCode: 'NR15_A13_OILS',
  description: 'Manipulação de óleos minerais.',
  activityType: 'INSALUBRIDADE',
  grauInsalubridade: 'MAX',
};
const risk = (status = 'CONDITIONAL_ACTIVITY') => ({
  type: 'QUI',
  cas: null,
  grauInsalubridade: null,
  activities: [activity],
  json: {
    nr15ChemicalReview: {
      version: 'NR15_CHEMICAL_REVIEW_20261212',
      status,
      annex: '13',
      subject: 'Óleos minerais',
      condition: 'Confirmar identidade e composição do produto.',
      possibleDegrees: ['MAX'],
      referenceDegree: null,
      identity: { cas: null, name: 'Óleos minerais' },
    },
  },
});
const row = () => ({
  activities: {
    realActivity: 'Lubrificação de bomba com óleos minerais de baixo refino.',
    activities: [activity],
  },
});
it('presents selected reference without claiming technical characterization or inferring neutralization', () => {
  const value = row();
  const before = JSON.stringify(value);
  const result = annex13ConclusionPresentation(risk(), value);
  expect(result.pending).toBe(false);
  expect(result.headline).toContain(
    'Enquadramento de referência selecionado — grau máximo (40%)',
  );
  expect(result.headline).not.toContain('caracterizada');
  expect(JSON.stringify(value)).toBe(before);
});
it('explains a collective-identity pending review even with an adopted activity', () => {
  const result = annex13ConclusionPresentation(risk('REVIEW_REQUIRED'), row());
  expect(result.pending).toBe(true);
  expect(result.references).toHaveLength(1);
  expect(result.reasons).toContain(
    'Confirmar identidade e composição do produto.',
  );
});
it('explains missing activity/text, absent review and stale catalogue without guessing a percentage', () => {
  const empty = annex13ConclusionPresentation(risk(), {});
  expect(empty.pending).toBe(true);
  expect(empty.reasons.join(' ')).toContain('Nenhuma atividade');
  const stale = row();
  stale.activities.activities = [{ ...activity, grauInsalubridade: 'MED' }];
  expect(
    annex13ConclusionPresentation(risk(), stale).reasons.join(' '),
  ).toContain('divergente');
  const unknown = annex13ConclusionPresentation(
    { type: 'QUI', activities: [] },
    row(),
  );
  expect(unknown.pending).toBe(true);
  expect(unknown.reasons.join(' ')).toContain('critérios');
});
it('does not reuse current/residual risk as an insalubrity conclusion', () => {
  const a = annex13ConclusionPresentation(risk('REVIEW_REQUIRED'), {
    ...row(),
    probability: 1,
    residualProbability: 1,
  });
  const b = annex13ConclusionPresentation(risk('REVIEW_REQUIRED'), {
    ...row(),
    probability: 5,
    residualProbability: 5,
  });
  expect(a).toEqual(b);
});

it('explains the zero-exposure evidence pending for benzidine without requiring a percentage', () => {
  const enclosure = {
    normativeCode: 'NR15_A13_ZERO_ENCLOSURE',
    description: 'Hermetizar o processo ou operação.',
    activityType: 'INSALUBRIDADE',
    grauInsalubridade: null,
  };
  const r = { ...risk('ZERO_EXPOSURE'), activities: [enclosure] };
  const value = {
    activities: {
      realActivity: 'Amostragem de benzidina em circuito fechado.',
      activities: [enclosure],
    },
  };
  const before = JSON.stringify(value);
  const result = annex13ConclusionPresentation(r, value);
  expect(result.pending).toBe(true);
  expect(result.reasons.join(' ')).toContain('Falta comprovar a hermetização');
  expect(result.reasons.join(' ')).toContain('qualquer exposição ou contato por qualquer via');
  expect(result.reasons.join(' ')).toContain('não exige percentual');
  expect(result.reasons.join(' ')).not.toContain('grau percentual confirmado');
  expect(result.headline).not.toMatch(/10%|20%|40%/);
  expect(result.references[0].grauInsalubridade).toBeFalsy();
  expect(JSON.stringify(value)).toBe(before);
});

it('still flags an unconfirmed degree for an activity that requires a percentage', () => {
  const ungraded = { ...activity, grauInsalubridade: undefined };
  const result = annex13ConclusionPresentation(
    { ...risk(), activities: [ungraded] },
    { activities: { realActivity: 'Lubrificação de bomba.', activities: [ungraded] } },
  );
  expect(result.pending).toBe(true);
  expect(result.reasons.join(' ')).toContain('grau percentual confirmado');
});

it('resolves a persisted subactivity against its catalogue group and explicit parent degree', () => {
  const r = risk('REVIEW_REQUIRED');
  const group = {
    description: 'Grau Máximo — NR15 Anexo 13 (Lista Exemplificativa)',
    activityType: 'INSALUBRIDADE',
    grauInsalubridade: 'MAX',
    subActivities: [{ description: 'Manipulação de óleos minerais.' }],
  };
  const selected = {
    description: group.description,
    activityType: group.activityType,
    subActivity: group.subActivities[0].description,
  };
  const before = JSON.stringify(selected);
  const result = annex13ConclusionPresentation(
    { ...r, activities: [group] },
    {
      activities: {
        realActivity: 'Lubrificação de bomba.',
        activities: [selected],
      },
    },
  );
  expect(result.references[0].grauInsalubridade).toBe('MAX');
  expect(result.reasons).toEqual([
    'Confirmar identidade e composição do produto.',
  ]);
  expect(JSON.stringify(selected)).toBe(before);
});

it('concludes by reviewed technical declaration without requiring product or FDS and invalidates changed inputs', () => {
  const r = risk('REVIEW_REQUIRED');
  const value: any = row().activities;
  value.annex13Declaration = {
    version: 1,
    statement:
      'Manipulação de óleo mineral de baixo refino na lubrificação da bomba, conforme caracterização técnica declarada.',
    reviewed: true,
  };
  value.annex13Declaration.context = annex13DeclarationContext(r, value);
  const result = annex13ConclusionPresentation(r, { activities: value });
  expect(result.pending).toBe(false);
  expect(result.headline).toContain(
    'Avaliação concluída pela caracterização técnica declarada',
  );
  expect(annex13DeclarationReviewed(r, value)).toBe(true);
  for (const changed of [
    { ...value, realActivity: 'Outra atividade' },
    { ...value, activities: [] },
    {
      ...value,
      annex13Declaration: {
        ...value.annex13Declaration,
        statement: 'Outro agente',
      },
    },
  ]) {
    expect(annex13DeclarationReviewed(r, changed)).toBe(false);
    expect(
      annex13ConclusionPresentation(r, { activities: changed }).pending,
    ).toBe(true);
  }
  expect(
    annex13DeclarationError({
      annex13Declaration: { version: 1, statement: '', reviewed: true },
    }),
  ).toBeDefined();
  expect(
    annex13DeclarationError({
      annex13Declaration: { version: 99, statement: 'x', reviewed: true },
    }),
  ).toBeDefined();
});
