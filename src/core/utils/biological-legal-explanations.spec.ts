import test from 'node:test';
import assert from 'node:assert/strict';
import {
  biologicalLegalEntries,
  BiologicalLegalExplanations,
} from './biological-legal-explanations';
import {
  BiologicalReview,
  biologicalClassification,
} from './biological-review';
const explanation = (
  status:
    | 'NO_SPECIFIC_ENTRY'
    | 'SEPARATE_IDENTITY'
    | 'SCENARIO_DEPENDENT'
    | 'LISTED',
) => ({
  status,
  reference: 'Referência oficial',
  condition: 'Justificativa específica do agente.',
  sources: ['https://www.gov.br/fonte'],
});
const review = (): BiologicalReview => ({
  version: 'BIO_LEGAL_BASES_20261213',
  legalBasis: 'UNSPECIFIED',
  status: 'NO_SPECIFIC_ENTRY',
  identity: { id: 'id', name: 'Efluentes' },
  referenceDegree: null,
  esocialCode: null,
  condition: 'Amostragem não identifica trabalho em galerias.',
  normativeReference: null,
  sources: ['https://www.gov.br/fonte'],
  legalExplanations: {
    version: 'BIO_LEGAL_RATIONALES_20261213',
    reviewedAt: '2026-12-13',
    nr15: explanation('NO_SPECIFIC_ENTRY'),
    previdenciary: explanation('NO_SPECIFIC_ENTRY'),
  },
});
test('negative decisions expose both explanations and sources without generating a tag', () => {
  const r = review();
  const entries = biologicalLegalEntries(r);
  assert.equal(entries.length, 2);
  for (const e of entries) {
    assert(e.condition);
    assert.equal(e.sources.length, 1);
    assert.match(e.statusLabel, /Sem enquadramento/);
  }
  assert.equal(
    biologicalClassification({
      type: 'BIO',
      name: 'Efluentes',
      json: { biologicalReview: r },
    }),
    null,
  );
});
test('separate biological identities are explained without adding the other classification', () => {
  const r = review();
  r.legalBasis = 'NR15_ANNEX14';
  r.status = 'LISTED';
  r.referenceDegree = 'MED';
  r.legalExplanations!.nr15 = explanation('LISTED');
  r.legalExplanations!.previdenciary = explanation('SEPARATE_IDENTITY');
  const e = biologicalLegalEntries(r);
  assert.equal(e[0].statusLabel, 'Grau de referência: 20%');
  assert.match(e[1].statusLabel, /cadastro independente/);
  assert.equal(r.esocialCode, null);
});
test('optional sanitary references remain scenario-dependent with no automatic degree or code', () => {
  const r = review();
  r.status = 'SCENARIO_DEPENDENT';
  r.legalExplanations!.nr15 = explanation('SCENARIO_DEPENDENT');
  r.legalExplanations!.previdenciary = explanation('SCENARIO_DEPENDENT');
  for (const e of biologicalLegalEntries(r))
    assert.match(e.statusLabel, /cenário de uso/);
  assert.equal(r.referenceDegree, null);
  assert.equal(r.esocialCode, null);
});
test('older and malformed metadata still show the stored condition and sources', () => {
  const r = review();
  delete r.legalExplanations;
  assert.equal(biologicalLegalEntries(r)[0].condition, r.condition);
  r.legalExplanations = {
    ...review().legalExplanations!,
    version: 'unknown',
  } as unknown as BiologicalLegalExplanations;
  assert.equal(biologicalLegalEntries(r)[0].condition, r.condition);
});
