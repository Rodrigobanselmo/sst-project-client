import assert from 'node:assert/strict';
import { HEAT_CLOTHING } from 'core/utils/heat-assessment';
import { Answer, clothingAdjustment, guidance } from './heat-clothing-guide';

const confirmed: Answer[] = ['NO', 'NO', 'NO', 'NO', 'YES'];
assert.equal(guidance('DAILY', confirmed), 'YES');
assert.equal(guidance('NON_ROUTINE', confirmed), 'NO');
assert.equal(guidance('DAILY', []), 'UNKNOWN');
assert.equal(guidance('DAILY', [...confirmed.slice(0, 4), 'NO']), 'UNKNOWN');
for (let i = 0; i < 4; i++) {
  const answers = [...confirmed];
  answers[i] = 'YES';
  assert.equal(guidance('DAILY', answers), 'NO');
  answers[i] = 'UNKNOWN';
  assert.equal(guidance('DAILY', answers), 'UNKNOWN');
}

const adjustment = (id: string, hood: boolean) =>
  clothingAdjustment(HEAT_CLOTHING.find(c => c.id === id)!, hood);
assert.equal(adjustment('UNIFORM', false), '+0 °C');
assert.equal(adjustment('SMS', true), '+1,5 °C');
assert.match(adjustment('SHORT', false), /-1 °C .*sem ajuste tabelado/);
assert.match(adjustment('POLYOLEFIN', true), /\+2 °C .*\+3 °C/);
