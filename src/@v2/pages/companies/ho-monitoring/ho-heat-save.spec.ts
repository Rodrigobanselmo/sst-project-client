import assert from 'node:assert/strict';
import { test } from 'node:test';
import { heatSheetWriter, IndependentHeatSheet } from './ho-heat-records';

test('a new sheet creates once, retries the same revision after failure and advances after success', async () => {
  const sheet: IndependentHeatSheet = {
    id: 'one',
    name: 'Ficha',
    revision: 0,
    quantity: {},
    riskDataId: null,
    simulation: false,
    revisions: [],
  };
  const calls: unknown[] = [];
  const save = heatSheetWriter(sheet, '/sheets', async (url, body) => {
    calls.push([url, body.id, body.revision]);
    if (calls.length === 2) throw Error('Falha de conexão');
    return {
      ...sheet,
      quantity: body.quantity,
      revision: Number(body.revision || 0) + 1,
    };
  });
  await save({ first: true });
  await assert.rejects(save({ second: true }), /Falha/);
  await save({ second: true });
  await save({ third: true });
  assert.deepEqual(calls, [
    ['/sheets', 'one', undefined],
    ['/sheets/one/correction', undefined, 1],
    ['/sheets/one/correction', undefined, 1],
    ['/sheets/one/correction', undefined, 2],
  ]);
  assert.equal(sheet.revision, 0);
});
