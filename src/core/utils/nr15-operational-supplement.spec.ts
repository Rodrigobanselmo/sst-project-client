import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nr15OperationalSupplement } from './nr15-operational-supplement';
const review = {
  version: 'NR15_OPERATIONS_COMPLETION_20261213',
  identity: { id: 'benzene', name: 'Benzeno', cas: '71-43-2', type: 'QUI' },
  annex: '13-A',
  notes: [
    {
      title: 'VRT',
      text: 'Não é limite seguro.',
      source: {
        url: '/biblioteca/nr15-texto-oficial-2025.pdf#page=107',
        label: 'MTE · p. 107',
      },
    },
  ],
};
const risk = {
  ...review.identity,
  json: { nr15OperationalSupplement: review },
};
test('displays verified reference without changing limit values', () => {
  assert(nr15OperationalSupplement(risk));
  assert.equal(
    nr15OperationalSupplement(risk)?.notes[0].source.url,
    review.notes[0].source.url,
  );
});
test('rejects stale identity, class and source rather than displaying another agent’s notes', () => {
  for (const patch of [
    { id: 'other' },
    { name: 'Outro' },
    { cas: '1-11-1' },
    { type: 'BIO' },
  ])
    assert.equal(nr15OperationalSupplement({ ...risk, ...patch }), null);
  assert.equal(
    nr15OperationalSupplement({
      ...risk,
      json: { nr15OperationalSupplement: { ...review, version: 'other' } },
    }),
    null,
  );
});
test('accepts the separate physical operation and requires official hosted page targets', () => {
  assert(
    nr15OperationalSupplement({
      ...risk,
      type: 'FIS',
      json: {
        nr15OperationalSupplement: {
          ...review,
          annex: '13',
          identity: { ...review.identity, type: 'FIS' },
        },
      },
    }),
  );
  for (const url of [
    'javascript:alert(1)',
    'https://preview.vercel.app/manual.pdf',
    '/biblioteca/nr15-texto-oficial-2025.pdf',
    '/biblioteca/nr15-texto-oficial-2025.pdf#page=1',
  ])
    assert.equal(
      nr15OperationalSupplement({
        ...risk,
        json: {
          nr15OperationalSupplement: {
            ...review,
            notes: [
              {
                ...review.notes[0],
                source: { ...review.notes[0].source, url },
              },
            ],
          },
        },
      }),
      null,
    );
});
test('rejects an incomplete note as a whole', () => {
  assert.equal(
    nr15OperationalSupplement({
      ...risk,
      json: {
        nr15OperationalSupplement: {
          ...review,
          notes: [{ ...review.notes[0], text: '' }],
        },
      },
    }),
    null,
  );
});
test('accepts reviewed xylene and nickel references only at their verified pages', () => {
  for (const [annex, url] of [
    ['11', '/biblioteca/epa-identidade-xilenos-1994.pdf#page=22'],
    ['11', '/biblioteca/nr15-anexo-11-oficial.pdf#page=5'],
    ['13', '/biblioteca/cetem-processamento-niquel-2009.pdf#page=2'],
  ]) {
    const sample = (sourceUrl: string) => ({
      ...risk,
      json: {
        nr15OperationalSupplement: {
          ...review,
          annex,
          notes: [
            {
              ...review.notes[0],
              source: { label: 'Fonte conferida', url: sourceUrl },
            },
          ],
        },
      },
    });
    assert(nr15OperationalSupplement(sample(url)));
    assert.equal(
      nr15OperationalSupplement(sample(url.replace(/page=\d+/, 'page=999'))),
      null,
    );
  }
});
