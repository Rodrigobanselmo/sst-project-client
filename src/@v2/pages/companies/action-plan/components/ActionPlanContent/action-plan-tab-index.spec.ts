import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getActionPlanTabIndex } from './action-plan-tab-index.ts';

test('reconhece as três abas recebidas pela URL e mantém valores numéricos', () => {
  assert.equal(getActionPlanTabIndex('3'), 3);
  assert.equal(getActionPlanTabIndex(3), 3);
  assert.equal(getActionPlanTabIndex('1'), 1);
  assert.equal(getActionPlanTabIndex('2'), 2);
  assert.equal(getActionPlanTabIndex(1), 1);
  assert.equal(getActionPlanTabIndex(2), 2);
});

test('URL ausente ou inválida volta ao Plano de ação em vez de deixar o conteúdo vazio', () => {
  for (const value of [undefined, null, '', '4', 'abc', 0, 4, ['2']]) {
    assert.equal(getActionPlanTabIndex(value), 1);
  }
});
