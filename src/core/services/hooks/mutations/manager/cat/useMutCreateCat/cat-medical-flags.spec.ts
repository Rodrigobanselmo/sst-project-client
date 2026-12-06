import assert from 'node:assert/strict';
import { withCatMedicalFlags } from './cat-medical-flags';
const missing = {
  isIndInternacao: undefined,
  isIndAfast: undefined,
  observacao: 'SIMULAÇÃO',
};
const encoded = JSON.parse(JSON.stringify(withCatMedicalFlags(missing)));
assert.deepEqual(encoded, {
  isIndInternacao: false,
  isIndAfast: false,
  observacao: 'SIMULAÇÃO',
});
assert.equal(missing.isIndInternacao, undefined);
for (const isIndInternacao of [true, false]) {
  for (const isIndAfast of [true, false]) {
    assert.deepEqual(withCatMedicalFlags({ isIndInternacao, isIndAfast }), {
      isIndInternacao,
      isIndAfast,
    });
  }
}
assert.deepEqual(withCatMedicalFlags({ isIndInternacao: true }), {
  isIndInternacao: true,
  isIndAfast: false,
});
console.log('CAT medical flags: OK');
