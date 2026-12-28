import {
  inventoryEpiCode,
  inventoryEpiLegend,
} from './inventory-epi-reference';
import assert from 'node:assert/strict';
const epis = [
  { ca: '30402', equipment: 'Respirador' },
  { ca: '30402', equipment: 'Respirador' },
  { ca: '123', equipment: 'Luva' },
  { ca: '30402', equipment: 'Outro modelo' },
];
assert.equal(inventoryEpiCode(epis[0]), 'CA: 30402');
for (const ca of ['', '0', '1', '2'])
  assert.equal(
    inventoryEpiCode({ ca, equipment: 'Sem utilização' }),
    'Sem utilização',
  );
assert.deepEqual(inventoryEpiLegend(epis), [
  'CA 123 — Luva',
  'CA 30402 — Outro modelo',
  'CA 30402 — Respirador',
]);
assert.deepEqual(inventoryEpiLegend([{ ca: '0', equipment: 'Não usado' }]), []);
assert.deepEqual(inventoryEpiLegend([{ ca: '999999', equipment: '' }]), [
  'CA 999999 — Descrição não disponível',
]);
