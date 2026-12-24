import { annex13CoherenceAlert } from './annex13-coherence-alert';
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

it('warns for the three lower current-risk classes without altering conclusion or draft', () => {
  for (const [severity, probability] of [[1, 1], [4, 1], [4, 3]]) {
    const r = { ...risk(), severity };
    const value = { ...row(), exposure: 'HP', probability, probabilityAfter: 5 };
    const before = JSON.stringify(value);
    const conclusion = annex13ConclusionPresentation(r, value);
    const alert = annex13CoherenceAlert(r, value);
    expect(alert?.title).toBe('Atenção à coerência da fundamentação');
    expect(alert?.message).toContain('grau máximo (40%)');
    expect(alert?.message).toContain('podem coexistir');
    expect(annex13ConclusionPresentation(r, value)).toEqual(conclusion);
    expect(JSON.stringify(value)).toBe(before);
  }
});
it('does not warn for high, very high, missing classification or pending conclusions', () => {
  expect(annex13CoherenceAlert({ ...risk(), severity: 4 }, { ...row(), probability: 4, probabilityAfter: 1 })).toBeNull();
  expect(annex13CoherenceAlert({ ...risk(), severity: 5 }, { ...row(), probability: 5 })).toBeNull();
  expect(annex13CoherenceAlert(risk(), row())).toBeNull();
  expect(annex13CoherenceAlert({ ...risk('REVIEW_REQUIRED'), severity: 1 }, { ...row(), probability: 1 })).toBeNull();
});
it('respects custom labels and their mapped band, and quantitative authority', () => {
  const custom = { ...row(), matrixSource: 'CUSTOM', matrixVersionId: 'version', resolvedLabel: 'Atenção específica', resolvedLegacyBand: 3, probability: 5 };
  expect(annex13CoherenceAlert(risk(), custom)?.message).toContain('“Atenção específica”');
  expect(annex13CoherenceAlert(risk(), { ...custom, resolvedLegacyBand: null })).toBeNull();
  expect(annex13CoherenceAlert({ ...risk(), severity: 5 }, { ...row(), isQuantity: true, level: 2, probability: 5 })?.message).toContain('“Baixo”');
});
