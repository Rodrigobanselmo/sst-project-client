import assert from 'node:assert/strict';
import { buildOsSavePayload, pickOsContent, OS_FIELDS } from './os-model';

const section = {
  blocks: [{ text: 'Conteúdo de referência' }],
  entityMap: {},
} as any;
const source = {
  med: section,
  companyId: 'source',
  id: 99,
  status: 'INACTIVE',
};
assert.deepEqual(
  Object.keys(pickOsContent(source)).sort(),
  [...OS_FIELDS].sort(),
);
const imported = buildOsSavePayload(source, 'target', {
  companyId: 'target',
  id: 7,
});
assert.equal(imported.companyId, 'target');
assert.equal(imported.id, 7);
assert.equal(imported.med, section);
assert.equal('status' in imported, false);
const inherited = buildOsSavePayload(source, 'target', {
  companyId: 'source',
  id: 99,
});
assert.equal('id' in inherited, false);
assert.equal(inherited.companyId, 'target');
assert.equal(pickOsContent(null).med, null);
console.log(
  'OS import isolates content, target company and existing target record.',
);
