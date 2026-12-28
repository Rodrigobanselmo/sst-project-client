import assert from 'node:assert/strict';
import { test } from 'node:test';
import { annex10CoherenceAlert } from './annex10-coherence-alert';
test('warns for low preventive classes without changing positive legal result or history', () => {
  for (const [severity, probability] of [
    [1, 1],
    [4, 1],
    [4, 3],
  ]) {
    const result = { hasInsalubridade: true, pending: false },
      row = { probability, probabilityAfter: 5 },
      before = JSON.stringify({ result, row });
    assert(annex10CoherenceAlert(result, { severity }, row));
    assert.equal(JSON.stringify({ result, row }), before);
  }
});
test('does not use residual, missing classification or pending conclusions to issue the advisory', () => {
  assert.equal(
    annex10CoherenceAlert(
      { hasInsalubridade: true },
      { severity: 5 },
      { probability: 5, probabilityAfter: 1 },
    ),
    null,
  );
  assert.equal(
    annex10CoherenceAlert(
      { hasInsalubridade: false },
      { severity: 1 },
      { probability: 1 },
    ),
    null,
  );
  assert.equal(
    annex10CoherenceAlert(
      { hasInsalubridade: true, pending: true },
      { severity: 1 },
      { probability: 1 },
    ),
    null,
  );
  assert.equal(annex10CoherenceAlert({ hasInsalubridade: true }, {}, {}), null);
  const custom = {
    matrixSource: 'CUSTOM',
    matrixVersionId: 'v',
    resolvedLabel: 'Faixa preventiva específica',
    resolvedLegacyBand: 3,
    probability: 5,
  };
  assert.equal(
    annex10CoherenceAlert({ hasInsalubridade: true }, {}, custom)?.label,
    'Faixa preventiva específica',
  );
});
