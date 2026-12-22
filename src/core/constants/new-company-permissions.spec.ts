import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newCompanyPermissions } from './new-company-permissions';

test('new companies do not inherit commercial eSocial even when the parent has it enabled', () => {
  const parent = Object.freeze(['1', '3', '4', '2', '5', '6']);
  assert.deepEqual(newCompanyPermissions(parent), ['1', '3', '4', '2', '6']);
  assert.deepEqual(parent, ['1', '3', '4', '2', '5', '6']);
});
test('all other permissions retain their values and order', () => {
  assert.deepEqual(newCompanyPermissions(['6', '2', '1']), ['6', '2', '1']);
  assert.deepEqual(newCompanyPermissions(['6', '5', '2', '5']), ['6', '2']);
});
test('an unavailable or empty parent does not grant any service', () => {
  for (const parent of [undefined, null, []])
    assert.deepEqual(newCompanyPermissions(parent), []);
});
