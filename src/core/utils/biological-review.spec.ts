import test from 'node:test';
import assert from 'node:assert/strict';
import {
  biologicalClassification,
  biologicalReview,
} from './biological-review.ts';
const nr = {
  type: 'BIO',
  name: 'Lixo urbano (coleta e industrialização)',
  grauInsalubridade: 'MAX',
  esocialCode: null,
  json: {
    biologicalReview: {
      version: 'BIO_LEGAL_BASES_20261213',
      legalBasis: 'NR15_ANNEX14',
      status: 'LISTED',
      identity: { id: 'nr', name: 'Lixo urbano (coleta e industrialização)' },
      referenceDegree: 'MAX',
      esocialCode: null,
      condition: 'Contato permanente com lixo urbano.',
      normativeReference: 'NR-15 · Anexo 14',
      sources: ['https://www.gov.br/nr15'],
    },
  },
};
test('urban waste has only the labour classification in this identity', () => {
  assert.equal(biologicalReview(nr)?.legalBasis, 'NR15_ANNEX14');
  assert.equal(biologicalClassification(nr)?.label, 'Insalubre · 40% · NR-15');
});
test('social waste keeps the wording without adding urbano or an NR15 grade', () => {
  const s = {
    ...nr,
    name: 'Coleta e industrialização do lixo',
    grauInsalubridade: null,
    esocialCode: '03.01.007',
    json: {
      biologicalReview: {
        ...nr.json.biologicalReview,
        legalBasis: 'RPS_ANNEX_IV',
        referenceDegree: null,
        esocialCode: '03.01.007',
        identity: { id: 'in', name: 'Coleta e industrialização do lixo' },
      },
    },
  };
  assert.equal(biologicalClassification(s)?.label, 'Previdenciário · Anexo IV');
});
test('a changed name, degree, or accidental social code invalidates the labour classification', () => {
  for (const patch of [
    { name: 'Lixo industrial' },
    { grauInsalubridade: 'MED' },
    { esocialCode: '03.01.007' },
  ])
    assert.equal(
      biologicalClassification({ ...nr, ...patch })?.label,
      'Revisão biológica pendente',
    );
});
test('unlisted biological descriptions do not create classification tags', () => {
  const r = {
    ...nr,
    grauInsalubridade: null,
    json: {
      biologicalReview: {
        ...nr.json.biologicalReview,
        legalBasis: 'UNSPECIFIED',
        status: 'REVIEW_REQUIRED',
        referenceDegree: null,
      },
    },
  };
  assert.equal(biologicalClassification(r), null);
  r.json.biologicalReview.status = 'NO_SPECIFIC_ENTRY';
  assert.equal(biologicalReview(r)?.status, 'NO_SPECIFIC_ENTRY');
  assert.equal(biologicalClassification(r), null);
});
test('chemical and biological review metadata never cross risk types', () =>
  assert.equal(biologicalClassification({ ...nr, type: 'QUI' }), null));
test('unknown metadata versions are not trusted', () =>
  assert.equal(
    biologicalReview({
      ...nr,
      json: {
        biologicalReview: { ...nr.json.biologicalReview, version: 'other' },
      },
    }),
    null,
  ));
