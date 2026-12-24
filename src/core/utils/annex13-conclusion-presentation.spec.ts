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
it('presents objective conclusion without inferring neutralization', () => {
  const value = row();
  const before = JSON.stringify(value);
  const result = annex13ConclusionPresentation(risk(), value);
  expect(result.pending).toBe(false);
  expect(result.headline).toContain(
    'Caracterizada a insalubridade em grau máximo (40%).',
  );
  expect(result.explanation).not.toMatch(/eficaz|neutraliz/);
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
  expect(empty.reasons.join(' ')).toContain('Não foi estabelecida');
  const stale = row();
  stale.activities.activities = [{ ...activity, grauInsalubridade: 'MED' }];
  expect(
    annex13ConclusionPresentation(risk(), stale).reasons.join(' '),
  ).toContain('divergência');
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
  expect(result.reasons.join(' ')).toContain('integridade das vedações');
  expect(result.reasons.join(' ')).toContain('contato por qualquer via');
  expect(result.explanation).toContain('não estabelece grau ou percentual');
  expect(result.reasons.join(' ')).not.toContain('grau de insalubridade aplicável');
  expect(result.headline).not.toMatch(/10%|20%|40%/);
  expect(result.headline).toBe('Regime de nenhuma exposição — atendimento não demonstrado.');
  expect(result.explanation).toContain('Este item não estabelece grau ou percentual');
  expect(result.explanation).toContain('risco grave e iminente');
  expect(result.explanation).not.toMatch(/sistema|obrigatória de interrupção foi retirada|navegação|opção selecionada/i);
  expect(result.explanation).not.toContain('Conclusão de insalubridade pendente');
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
  expect(result.reasons.join(' ')).toContain('grau de insalubridade aplicável');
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
    'Caracterizada a insalubridade em grau máximo (40%).',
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


it('uses structured frequency and current risk without changing the normative conclusion', () => {
  const presentations = ['HP', 'HI', 'O'].map(exposure => annex13ConclusionPresentation(
    { ...risk(), severity: 4 }, { ...row(), exposure, probability: 4, probabilityAfter: 1 }));
  expect(presentations[0].explanation).toContain('habitual e permanente');
  expect(presentations[1].explanation).toContain('habitual e intermitente');
  expect(presentations[2].explanation).toContain('Mesmo com essa frequência ocasional');
  for (const result of presentations) {
    expect(result.explanation).toContain('“Alto”');
    expect(result.headline).toContain('máximo (40%)');
    expect(result.pending).toBe(false);
  }
  expect(annex13ConclusionPresentation({ ...risk(), severity: 5 }, { ...row(), exposure: 'O', probability: 5 }).explanation).toContain('“Muito Alto”');
  const custom = annex13ConclusionPresentation(risk(), { ...row(), exposure: 'O', probability: 1,
    matrixSource: 'CUSTOM', matrixVersionId: 'version', resolvedLabel: 'Crítico da empresa' });
  expect(custom.explanation).toContain('“Crítico da empresa”');
  const missing = annex13ConclusionPresentation(risk(), { ...row() });
  expect(missing.explanation).toContain('caracterizar a frequência de exposição');
  expect(missing.explanation).toContain('estabelecer a classificação do risco ocupacional');
});

it('uses expert findings rather than form or software language in the conclusion', () => {
  for (const exposure of ['HP', 'HI', 'O']) {
    const text = annex13ConclusionPresentation({ ...risk(), severity: 4 }, { ...row(), exposure, probability: 4 }).explanation;
    expect(text).toContain('caracterizada');
    expect(text).toContain('análise das condições de trabalho evidenciou risco ocupacional “Alto”');
    expect(text).not.toMatch(/registrad[ao]|informad[ao]|selecionad[ao]|preenchid[ao]|opção escolhida/i);
  }
  const pending = annex13ConclusionPresentation(risk('REVIEW_REQUIRED'), row());
  expect(pending.pending).toBe(true);
  expect(pending.explanation).not.toMatch(/selecionad[ao]|registrad[ao]/i);
});

it('connects activity to law and moves the legacy control paragraph after exposure without mutating the activity', () => {
  const value = { ...row(), exposure: 'HP', probability: 4 };
  const activityText = 'Lubrificação de bomba durante manutenção mecânica.';
  const controls = 'Entre as medidas que integram esse cenário, há treinamento contínuo.';
  value.activities.realActivity = `${activityText} ${controls}`;
  const before = JSON.stringify(value);
  const result = annex13ConclusionPresentation({ ...risk(), severity: 4 }, value);
  expect(result.explanation).toContain(`${activityText} Corresponde à atividade prevista`);
  expect(result.explanation.indexOf(controls)).toBeGreaterThan(result.explanation.indexOf('habitual e permanente'));
  expect(result.explanation).toContain('não comprova eliminação ou neutralização');
  expect(result.explanation).not.toContain('não foram capazes');
  expect(result.quotationRanges.map(range => result.explanation.slice(range.offset, range.offset + range.length))).toEqual(['“Manipulação de óleos minerais.”']);
  expect(JSON.stringify(value)).toBe(before);
});
it('uses existing measures without promoting recommendations or inferring efficacy', () => {
  const result = annex13ConclusionPresentation(risk(), { ...row(),
    adms: [{ medName: 'Treinamento de manutenção' }],
    engineeringMeasures: [{ name: 'Enclausuramento' }],
    recs: [{ name: 'Recomendação futura exclusiva' }] });
  expect(result.explanation).toContain('Treinamento de manutenção');
  expect(result.explanation).toContain('Enclausuramento');
  expect(result.explanation).not.toContain('Recomendação futura exclusiva');
  expect(result.explanation).not.toMatch(/ineficaz|foram incapazes|foram capazes/);
});

it('avoids repeating the scenario introduction while preserving normative quotations', () => {
  const result = annex13ConclusionPresentation({ ...risk(), severity: 4 }, { ...row(), exposure: 'HP', probability: 4 });
  expect(result.explanation).toContain('. Corresponde à atividade prevista no Anexo 13');
  expect(result.explanation).not.toContain('Esse cenário');
  expect(result.explanation).not.toContain('Nesse contexto');
  expect(result.explanation).toContain('A classificação do risco orienta a prevenção e não determina o grau de insalubridade.');
});

 it('adopts zero-exposure limitations without treating adoption as proof or a percentage', () => {
  const a = { normativeCode: 'NR15_A13_ZERO_ENCLOSURE', description: 'Hermetizar o processo ou operação.', activityType: 'INSALUBRIDADE', grauInsalubridade: null };
  const r = { ...risk('ZERO_EXPOSURE'), activities: [a] };
  const v: any = { realActivity: 'Amostragem de benzidina em circuito fechado.', activities: [a], annex13Declaration: { version: 1, statement: 'Permanecem pendentes evidências de integridade das vedações e ausência de vazamentos.', reviewed: true } };
  v.annex13Declaration.context = annex13DeclarationContext(r, v);
  expect(annex13DeclarationReviewed(r, v)).toBe(true);
  const result = annex13ConclusionPresentation(r, { activities: v });
  expect(result.pending).toBe(true);
  expect(result.reasons).toContain(v.annex13Declaration.statement);
  expect(result.reasons.join(' ')).toContain('integridade das vedações');
  expect(result.explanation).not.toContain(v.annex13Declaration.statement);
  expect(result.headline).not.toMatch(/10%|20%|40%/);
  expect(result.headline).toBe('Regime de nenhuma exposição — atendimento não demonstrado.');
  expect(result.explanation).toContain('Este item não estabelece grau ou percentual');
  expect(result.explanation).toContain('risco grave e iminente');
  expect(result.explanation).not.toMatch(/sistema|obrigatória de interrupção foi retirada|navegação|opção selecionada/i);
  expect(result.explanation).not.toContain('Conclusão de insalubridade pendente');
  expect(annex13DeclarationReviewed(r, { ...v, realActivity: 'Outra operação.' })).toBe(false);
  const invalid = { ...v, activities: [{ ...a, grauInsalubridade: 'MAX' }] };
  invalid.annex13Declaration = { ...v.annex13Declaration, context: annex13DeclarationContext(r, invalid) };
  expect(annex13DeclarationReviewed(r, invalid)).toBe(false);
 });
