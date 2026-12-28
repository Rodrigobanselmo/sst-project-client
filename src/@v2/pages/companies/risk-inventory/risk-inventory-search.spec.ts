import assert from 'node:assert/strict';
import { test } from 'node:test';
import type {
  RiskInventoryUnit,
  RiskInventoryRow,
} from '@v2/services/security/risk-inventory/risk-inventory.types';
import { filterRiskInventoryUnits } from './risk-inventory-search';

const first: RiskInventoryUnit = {
  id: 'a',
  kind: 'REAL_GSE',
  originType: null,
  name: 'GSE Higienistas Ocupacionais | Limpeza de peças',
  description: 'Descrição técnica fora da busca por nomes',
  exposedEmployeeCount: 2,
  scope: ['Setor de manutenção'],
  epis: [],
  homogeneousGroupIds: [],
  sourceElementIds: [],
  rows: [{ originText: 'Cargo: Técnico de Segurança' } as RiskInventoryRow],
};
const second: RiskInventoryUnit = {
  ...first,
  id: 'b',
  name: 'Administrativo',
  description: null,
  scope: ['Financeiro'],
  rows: [],
};
const units = [first, second];
test('finds GSE, sector, role and characterized element regardless of accents/case', () => {
  for (const query of [
    'HIGIENISTAS',
    'manutencao',
    'tecnico de seguranca',
    'limpeza de pecas',
  ])
    assert.deepEqual(filterRiskInventoryUnits(units, query), [first]);
});
test('multiple terms can match scope and origin while preserving the full unit', () => {
  const result = filterRiskInventoryUnits(units, 'manutencao tecnico');
  assert.equal(result[0], first);
  assert.equal(result[0].rows, first.rows);
  assert.equal(units.length, 2);
});
test('blank query restores original units and no match returns empty', () => {
  assert.equal(filterRiskInventoryUnits(units, '  '), units);
  assert.deepEqual(filterRiskInventoryUnits(units, 'inexistente'), []);
});
