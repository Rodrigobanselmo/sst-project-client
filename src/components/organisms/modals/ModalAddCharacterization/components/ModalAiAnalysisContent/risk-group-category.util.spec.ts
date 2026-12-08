import assert from 'node:assert/strict';
import { riskGroupCategory } from './risk-group-category.util';

assert.equal(
  riskGroupCategory('ERG', [{ sub_type: { name: 'Psicossociais' } }]),
  'PSIC',
);
assert.equal(
  riskGroupCategory('ERG', [{ sub_type: { name: 'Biomecânicos' } }]),
  'ERG',
);
assert.equal(riskGroupCategory('ERG'), 'ERG');
assert.equal(
  riskGroupCategory('FIS', [{ sub_type: { name: 'Psicossociais' } }]),
  'FIS',
);
assert.equal(riskGroupCategory('psic'), 'PSIC');
assert.equal(riskGroupCategory('BIO'), 'BIO');
console.log('risk-group-category: ok');
