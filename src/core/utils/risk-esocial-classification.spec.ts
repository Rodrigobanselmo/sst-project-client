import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { riskEsocialClassification as resolve } from './risk-esocial-classification';

test('existing code wins over PPP and provisional metadata', () => {
  assert.equal(
    resolve({
      esocialCode: '02.01.001',
      isPPP: false,
      json: { esocialClassification: { status: 'NOT_IDENTIFIED' } },
    }).label,
    '02.01.001',
  );
});
test('unchecked PPP without code is explicitly provisional', () => {
  assert.equal(resolve({ isPPP: false }).source, 'PPP_UNCHECKED_INITIAL_RULE');
  assert.match(resolve({ isPPP: false }).label, /provisório/);
});
test('explicit unassessed overrides initial rule', () => {
  assert.equal(
    resolve({
      isPPP: false,
      json: { esocialClassification: { status: 'UNASSESSED' } },
    }).label,
    'Não avaliado',
  );
});
test('manual decision is distinct from provisional backfill', () => {
  assert.equal(
    resolve({
      json: {
        esocialClassification: { status: 'NOT_IDENTIFIED', source: 'MANUAL' },
      },
    }).label,
    'Sem código eSocial identificado',
  );
  assert.match(
    resolve({
      json: {
        esocialClassification: {
          status: 'NOT_IDENTIFIED',
          source: 'PPP_UNCHECKED_INITIAL_RULE',
        },
      },
    }).label,
    /provisório/,
  );
});
test('empty data is unassessed', () =>
  assert.equal(resolve({}).status, 'UNASSESSED'));
