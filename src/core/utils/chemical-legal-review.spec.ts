import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  chemicalLegalReview,
  chemicalNr15Status,
  type ChemicalLegalReview,
} from './chemical-legal-review';
const review: ChemicalLegalReview = {
  version: 'CHEMICAL_LEGAL_RATIONALES_20261213',
  nr15: {
    status: 'NO_SPECIFIC_ENTRY',
    reference: 'NR-15',
    condition: 'Sem previsão específica para a descrição.',
    sources: ['https://www.gov.br/nr15'],
    referenceDegree: null,
  },
  previdenciary: {
    status: 'NOT_IDENTIFIED',
    reference: 'Decreto 3.048',
    condition: 'Sem correspondência identificada.',
    sources: ['https://www.planalto.gov.br/'],
    esocialCode: null,
  },
};
test('negative explanations remain available without a positive tag', () => {
  const r = chemicalLegalReview({
    type: 'QUI',
    json: { chemicalLegalReview: review },
  });
  assert(r);
  assert.match(chemicalNr15Status(r), /Sem enquadramento/);
  assert(r.previdenciary.condition);
});
test('pending review is not presented as non-insalubrious', () => {
  assert.match(
    chemicalNr15Status({
      ...review,
      nr15: { ...review.nr15, status: 'REVIEW_REQUIRED' },
    }),
    /pendente/,
  );
});
test('stale code and invalid sources are rejected', () => {
  assert.equal(
    chemicalLegalReview({
      type: 'QUI',
      esocialCode: '01.01.001',
      json: { chemicalLegalReview: review },
    }),
    null,
  );
  assert.equal(
    chemicalLegalReview({
      type: 'QUI',
      json: {
        chemicalLegalReview: {
          ...review,
          nr15: { ...review.nr15, sources: ['javascript:alert(1)'] },
        },
      },
    }),
    null,
  );
});
test('other agent types cannot use chemical explanations', () => {
  assert.equal(
    chemicalLegalReview({ type: 'BIO', json: { chemicalLegalReview: review } }),
    null,
  );
});

test('referências locais da biblioteca permanecem visíveis sem aceitar URLs relativas arbitrárias', () => {
  const local = structuredClone(review);
  local.nr15.sources = ['/biblioteca/nr15-anexo-13-oficial.pdf#page=3'];
  const risk = {
    type: 'QUI',
    json: { chemicalLegalReview: local },
    esocialCode: local.previdenciary.esocialCode,
  } as Parameters<typeof chemicalLegalReview>[0];
  assert.ok(chemicalLegalReview(risk));
  for (const unsafe of [
    '//example.com/fonte',
    '/biblioteca/../fora.pdf',
    '/biblioteca/%2e%2e/fora.pdf',
    '/fora-da-biblioteca/fonte',
    'javascript:alert(1)',
  ]) {
    local.nr15.sources = [unsafe];
    assert.equal(chemicalLegalReview(risk), null);
  }
});
