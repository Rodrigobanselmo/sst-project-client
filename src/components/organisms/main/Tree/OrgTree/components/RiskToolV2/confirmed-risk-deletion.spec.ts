import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deleteConfirmedRisk } from './confirmed-risk-deletion';

test('deletes only the confirmed editable occurrence once', async () => {
  const calls: string[] = [];
  const lock = { pending: false };
  let finish!: () => void;
  const remove = async (id: string) => {
    calls.push(id);
    await new Promise<void>((resolve) => {
      finish = resolve;
    });
  };
  assert.equal(await deleteConfirmedRisk('a', 'b', true, lock, remove), false);
  assert.equal(await deleteConfirmedRisk('a', 'a', false, lock, remove), false);
  assert.equal(await deleteConfirmedRisk('', 'a', true, lock, remove), false);
  assert.deepEqual(calls, []);
  const first = deleteConfirmedRisk('a', 'a', true, lock, remove);
  assert.equal(await deleteConfirmedRisk('a', 'a', true, lock, remove), false);
  assert.deepEqual(calls, ['a']);
  finish();
  assert.equal(await first, true);
  assert.equal(lock.pending, false);
});
test('failure unlocks retry without reporting a successful deletion', async () => {
  const lock = { pending: false };
  await assert.rejects(
    deleteConfirmedRisk('a', 'a', true, lock, async () => {
      throw new Error('simulated');
    }),
  );
  assert.equal(lock.pending, false);
  let called = 0;
  assert.equal(
    await deleteConfirmedRisk('a', 'a', true, lock, async () => {
      called++;
    }),
    true,
  );
  assert.equal(called, 1);
});
