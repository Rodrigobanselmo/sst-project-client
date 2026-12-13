import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nr16Review, nr16ActivitySource } from './nr16-review';
const identity = {
  id: 'electric',
  name: 'Eletricidade',
  type: 'ACI',
  cas: null,
};
const review = {
  version: 'NR16_REVIEW_20261213',
  identity,
  status: 'CONDITIONAL_ACTIVITY',
  annex: 'IV',
  referencePercentage: 30,
  assessment: 'ACTIVITY_AREA_AND_REPORT',
  reviewedAt: '2026-12-13',
  notes: [
    {
      title: 'Condição',
      text: 'Exige avaliação.',
      source: {
        label: 'MTE · p. 13',
        url: '/biblioteca/nr16-texto-oficial-2025.pdf#page=13',
      },
    },
  ],
};
const risk = { ...identity, json: { nr16Review: review } };
test('accepts verified current references but not automatic entitlements', () => {
  assert(nr16Review(risk));
  assert.equal(
    nr16Review({
      ...risk,
      json: { nr16Review: { ...review, referencePercentage: 40 } },
    }),
    null,
  );
  assert.equal(nr16Review({ ...risk, name: 'Other' }), null);
  assert.equal(nr16Review({ ...risk, type: 'QUI' }), null);
  assert.equal(
    nr16Review({
      ...risk,
      json: { nr16Review: { ...review, annex: 'V', status: 'AUTOMATIC' } },
    }),
    null,
  );
});
test('requires full valid notes and safe hosted physical page targets', () => {
  for (const url of [
    'https://preview.vercel.app/manual.pdf',
    'javascript:alert(1)',
    '/biblioteca/nr16-texto-oficial-2025.pdf#page=23',
    '/biblioteca/nr16-texto-oficial-2025.pdf',
  ]) {
    assert.equal(
      nr16Review({
        ...risk,
        json: {
          nr16Review: {
            ...review,
            notes: [{ ...review.notes[0], source: { label: 'MTE', url } }],
          },
        },
      }),
      null,
    );
  }
  assert.equal(
    nr16Review({ ...risk, json: { nr16Review: { ...review, notes: [] } } }),
    null,
  );
  assert.equal(
    nr16Review({
      ...risk,
      json: {
        nr16Review: { ...review, notes: [{ ...review.notes[0], text: '' }] },
      },
    }),
    null,
  );
});
test('keeps no specific entry distinct from unreviewed and preserves source pagination', () => {
  assert.equal(nr16Review({ ...identity, json: {} }), null);
  assert(
    nr16Review({
      ...risk,
      json: {
        nr16Review: {
          ...review,
          annex: 'NONE',
          status: 'NO_SPECIFIC_ENTRY',
          referencePercentage: null,
        },
      },
    }),
  );
  assert.equal(
    nr16ActivitySource({
      normativeCode: 'NR16_RAD_7',
      normativeReference: 'MTE · NR-16 · Anexo (*) · p. 22',
    }),
    '/biblioteca/nr16-texto-oficial-2025.pdf#page=22',
  );
  assert.equal(
    nr16ActivitySource({
      normativeCode: 'NR16_IV_1a',
      normativeReference: 'MTE · p. 999',
    }),
    null,
  );
});
