import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getActionPlanTabIndex } from './action-plan-tab-index.ts';

test('reconhece as duas abas recebidas pela URL e mantém valores numéricos', () => {
  assert.equal(getActionPlanTabIndex('1'), 1);
  assert.equal(getActionPlanTabIndex('2'), 2);
  assert.equal(getActionPlanTabIndex(1), 1);
  assert.equal(getActionPlanTabIndex(2), 2);
});

test('URL ausente ou inválida volta ao Plano de ação em vez de deixar o conteúdo vazio', () => {
  for (const value of [undefined, null, '', '3', 'abc', 0, 3, ['2']]) {
    assert.equal(getActionPlanTabIndex(value), 1);
  }
});
