import assert from 'node:assert/strict';
import { test } from 'node:test';
import { incompatibleMappingLines } from './mapping-compatibility.ts';

const rows = [
  {
    line: 2,
    sector: 'Empilhadeira',
    factor: 'Controle',
    sectorId: 'warehouse',
    riskId: 'control',
    excluded: false,
  },
  {
    line: 3,
    sector: 'Almoxarifado',
    factor: 'Controle',
    sectorId: 'warehouse',
    riskId: 'control',
    excluded: false,
  },
  {
    line: 4,
    sector: 'Transporte',
    factor: 'Controle',
    sectorId: 'transport',
    riskId: 'control',
    excluded: false,
  },
];
test('rejects a different sector already occupied by the same factor', () => {
  assert.deepEqual(
    incompatibleMappingLines(rows, 'sector', 'Empilhadeira', 'transport'),
    [2, 4],
  );
  assert.deepEqual(
    incompatibleMappingLines(rows, 'sector', 'Empilhadeira', 'new'),
    [],
  );
});
test('excluded rows do not occupy destinations', () => {
  assert.deepEqual(
    incompatibleMappingLines(
      rows.map((r) => ({ ...r, excluded: r.line === 4 })),
      'sector',
      'Empilhadeira',
      'transport',
    ),
    [],
  );
});
test('simulates every row of a source factor, not only its first sector', () => {
  const all = [
    ...rows,
    {
      line: 10,
      sector: 'Transporte',
      factor: 'Demandas',
      sectorId: 'transport',
      riskId: 'demands',
      excluded: false,
    },
  ];
  assert.deepEqual(
    incompatibleMappingLines(all, 'factor', 'Demandas', 'control'),
    [4, 10],
  );
});
test('allows sector choice when only factors inside that source collide', () => {
  const all = [...rows, { ...rows[0], line: 9, factor: 'Mudanças' }];
  assert.deepEqual(
    incompatibleMappingLines(all, 'sector', 'Empilhadeira', 'new'),
    [],
  );
});
test('unrelated existing conflicts do not disable a valid choice', () => {
  assert.deepEqual(
    incompatibleMappingLines(rows, 'sector', 'Transporte', 'new'),
    [],
  );
});
