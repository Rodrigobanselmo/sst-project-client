import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  navigationColumns,
  placeNavigationBlock,
  moveNavigation,
  orderNavigation,
  navigationGroupKey,
} from './navigation-layout';

test('moves in both directions, including the last position', () => {
  assert.deepEqual(moveNavigation([], ['a', 'b', 'c'], 'a', 'c'), [
    'b',
    'c',
    'a',
  ]);
  assert.deepEqual(moveNavigation(['a', 'b', 'c'], ['a', 'b', 'c'], 'c', 'a'), [
    'c',
    'a',
    'b',
  ]);
});
test('preserves hidden IDs without rendering inaccessible entries, appending new destinations', () => {
  assert.deepEqual(
    moveNavigation(['a', 'hidden', 'b'], ['a', 'b', 'new'], 'a', 'b'),
    ['hidden', 'b', 'a', 'new'],
  );
  assert.deepEqual(
    orderNavigation(['a', 'b', 'new'], ['hidden', 'b', 'a'], (id) => id),
    ['b', 'a', 'new'],
  );
});
test('rejects cross-group and stale targets', () => {
  assert.deepEqual(moveNavigation(['a', 'b'], ['a', 'b'], 'other-group', 'b'), [
    'a',
    'b',
  ]);
});
test('group identity survives permission-filtered catalogue positions', () => {
  assert.equal(
    navigationGroupKey(
      [
        { id: 'company', label: 'Empresa' },
        { id: 'company-4', label: 'Gestão', parentId: 'company' },
      ],
      'company-4',
    ),
    navigationGroupKey(
      [
        { id: 'company', label: 'Empresa' },
        { id: 'company-1', label: 'Gestão', parentId: 'company' },
      ],
      'company-1',
    ),
  );
});

test('migrates a flat order into columns without changing an existing assignment', () => {
  const layout = { revision: 1, blocks: ['a', 'b', 'c', 'd', 'e'], groups: [] };
  const columns = navigationColumns(layout, layout.blocks);
  assert.deepEqual(
    columns.map((column) => column.items),
    [['a', 'e'], ['b'], ['c'], ['d']],
  );
  const moved = placeNavigationBlock(columns, 'a', 'column-3', null);
  assert.deepEqual(
    moved.map((column) => column.items),
    [['e'], ['b'], ['c', 'a'], ['d']],
  );
  assert.deepEqual(
    navigationColumns({ ...layout, blockColumns: moved }, [
      'a',
      'b',
      'c',
      'd',
      'e',
      'new',
    ]).map((column) => column.items),
    [['e'], ['b', 'new'], ['c', 'a'], ['d']],
  );
});
test('places blocks above and below others, across distant and empty columns, preserving hidden blocks', () => {
  const columns = [
    { id: 'column-1', items: ['a', 'hidden', 'b'] },
    { id: 'column-2', items: [] },
    { id: 'column-3', items: [] },
    { id: 'column-4', items: ['c'] },
  ];
  assert.deepEqual(
    placeNavigationBlock(columns, 'c', 'column-1', 'a')[0].items,
    ['c', 'a', 'hidden', 'b'],
  );
  assert.deepEqual(
    placeNavigationBlock(columns, 'a', 'column-4', null)[3].items,
    ['c', 'a'],
  );
  assert.deepEqual(
    placeNavigationBlock(columns, 'b', 'column-2', null)[1].items,
    ['b'],
  );
  assert.deepEqual(
    placeNavigationBlock(columns, 'b', 'column-1', 'a')[0].items,
    ['b', 'a', 'hidden'],
  );
  assert.deepEqual(columns[0].items, ['a', 'hidden', 'b']);
});
