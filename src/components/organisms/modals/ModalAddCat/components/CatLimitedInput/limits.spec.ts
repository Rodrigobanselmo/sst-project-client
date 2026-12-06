import assert from 'node:assert/strict';
import { CAT_TEXT_LIMITS, catLengthErrors } from './limits';
for (const field of Object.keys(
  CAT_TEXT_LIMITS,
) as (keyof typeof CAT_TEXT_LIMITS)[]) {
  const max = CAT_TEXT_LIMITS[field];
  assert.deepEqual(catLengthErrors({ [field]: 'x'.repeat(max) }, [field]), []);
  assert.deepEqual(catLengthErrors({ [field]: 'x'.repeat(max + 1) }, [field]), [
    field,
  ]);
  assert.deepEqual(catLengthErrors({}, [field]), []);
}
const imported = { complemento: 'A'.repeat(31), observacao: 'B'.repeat(256) };
assert.deepEqual(catLengthErrors(imported, ['complemento', 'observacao']), [
  'complemento',
  'observacao',
]);
assert.equal(imported.complemento.length, 31); // Dados importados não são truncados silenciosamente.
console.log('CAT field length boundaries: OK');
