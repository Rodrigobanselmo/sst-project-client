import assert from 'node:assert/strict';
import { test } from 'node:test';
import { structuralSourceActionPolicy } from './structural-source-action-policy';

test('disabled service preserves consultation and never offers structural review, even to a configurator', () => {
  const result = structuralSourceActionPolicy(false, { canReadHistory: true, canUpdate: true, canConfigure: true });
  assert.equal(result.label, 'Histórico do cadastro — consulta');
  assert(!result.label.includes('eSocial'));
  assert.equal(result.consultationOnly, true);
  assert.equal(result.canReview, false);
  assert.deepEqual(result.items.map(i => i.mode), ['history', 'archived']);
});
test('commercial activation does not grant history or update permissions', () => {
  for (const enabled of [false, true]) {
    const result = structuralSourceActionPolicy(enabled, { canReadHistory: false, canUpdate: false, canConfigure: true });
    assert.deepEqual(result.items.map(i => i.mode), ['archived']);
    assert.equal(result.canReview, false);
  }
});
test('enabled service preserves the previous review choices and their permissions', () => {
  for (const canConfigure of [false, true]) {
    const result = structuralSourceActionPolicy(true, { canReadHistory: true, canUpdate: true, canConfigure });
    assert.equal(result.label, 'Histórico e revisão do cadastro — eSocial');
    assert.equal(result.consultationOnly, false);
    assert.equal(result.canReview, true);
    assert.deepEqual(result.items.map(i => i.mode), ['history', 'review', 'archived']);
    assert.equal(result.items[1].label, canConfigure ? 'Revisar dados e participações' : 'Revisar encerramento');
  }
});
test('a missing history permission never becomes a history shortcut', () => {
  const result = structuralSourceActionPolicy(false, { canReadHistory: false, canUpdate: true, canConfigure: true });
  assert.deepEqual(result.items.map(i => i.mode), ['archived']);
});
test('commercial enablement and master UI rights never replace the server tenant scope', () => {
  const result = structuralSourceActionPolicy(true, { canReadHistory: true, canUpdate: true, canConfigure: true, canAccessReview: false });
  assert.equal(result.canReview, false);
  assert.equal(result.consultationOnly, true);
  assert.equal(result.label, 'Histórico do cadastro — consulta');
  assert.deepEqual(result.items.map(i => i.mode), ['history', 'archived']);
});
