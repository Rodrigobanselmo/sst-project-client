import assert from 'node:assert/strict';
import test from 'node:test';
import { physicalInsalubrity, physicalReview } from './physical-review';
const risk = {
  type: 'FIS',
  name: 'Frio',
  grauInsalubridade: 'MED',
  esocialCode: null,
  json: {
    physicalReview: {
      version: 'PHYSICAL_LEGAL_REVIEW_20261213',
      identity: { id: 'cold', name: 'Frio' },
      nr15: {
        status: 'LISTED',
        annex: '9',
        referenceDegree: 'MED',
        reference: 'NR-15 · Anexo 9',
        condition: 'Câmaras frigoríficas sem proteção adequada.',
      },
      previdenciary: {
        status: 'NO_SPECIFIC_ENTRY',
        esocialCode: null,
        condition: 'Sem item atual específico.',
      },
    },
  },
};
test('cold has NR15 grade without inventing a social code', () => {
  assert.equal(physicalInsalubrity(risk)?.label, 'Insalubre · 20%');
  assert.equal(physicalReview(risk)?.previdenciary.esocialCode, null);
});
test('a physical agent may have both independent references', () => {
  const r = structuredClone(risk);
  r.esocialCode = '02.01.001' as any;
  r.json.physicalReview.previdenciary.esocialCode = '02.01.001' as any;
  r.json.physicalReview.previdenciary.status = 'LISTED';
  assert.equal(physicalInsalubrity(r)?.label, 'Insalubre · 20%');
});
test('code alone never creates an insalubrity tag', () => {
  const r = structuredClone(risk);
  r.grauInsalubridade = null as any;
  r.json.physicalReview.nr15.referenceDegree = null as any;
  r.json.physicalReview.nr15.status = 'NO_SPECIFIC_ENTRY';
  assert.equal(physicalInsalubrity(r), null);
});
test('changed identity, grade, code and cross-type metadata are rejected', () => {
  for (const patch of [
    { name: 'Luz negra' },
    { grauInsalubridade: 'MAX' },
    { esocialCode: '02.01.015' },
    { type: 'BIO' },
  ])
    assert.equal(physicalReview({ ...risk, ...patch }), null);
});
