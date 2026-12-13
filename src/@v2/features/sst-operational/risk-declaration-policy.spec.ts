import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  hasSpecificEsocialCode,
  isDecisionBound,
} from './risk-declaration-policy.ts';
test('ordinary conditions require a specific code; the exception is never an ordinary code', () => {
  for (const code of [undefined, '', '05.01.001', 'electricity'])
    assert.equal(hasSpecificEsocialCode(code), false);
  for (const code of ['02.01.001', '01.01.001', '09.01.001'])
    assert.equal(hasSpecificEsocialCode(code), true);
});
test('a decision copied from another company, risk or assessment cannot reveal ordinary conditions', () => {
  const d = { companyId: 'c', riskId: 'r', assessmentId: 'a', confirmed: true };
  assert.equal(isDecisionBound(d, 'c', 'r', 'a'), true);
  assert.equal(isDecisionBound(d, 'other', 'r', 'a'), false);
  assert.equal(isDecisionBound(d, 'c', 'other', 'a'), false);
  assert.equal(isDecisionBound(d, 'c', 'r', 'other'), false);
  assert.equal(
    isDecisionBound({ ...d, confirmed: false }, 'c', 'r', 'a'),
    false,
  );
});
