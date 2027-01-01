import assert from 'node:assert/strict';
import { emptyHeatAssessment, calculateHeat, historicalHeatRisk, heatOccupationalRisk } from './heat-assessment';
import { heatEngineComparison } from './heat-engine-change';
const a = emptyHeatAssessment();
Object.assign(a, {
  environment: 'CLOSED',
  routine: 'DAILY',
  clothing: 'UNIFORM',
  acclimatization: 'YES',
  representative: true,
  stabilized: true,
  instrument: 'A',
  calibration: 'B',
});
Object.assign(a.situations[0], {
  time: '10:00',
  task: 'Teste',
  location: 'A',
  activityId: '55',
  minutes: '60',
  readings: ['25', '25', '25', '25', '26'],
});
const heatResult = calculateHeat(a);
const sheet = { heatAssessment: a, heatResult };
assert.equal(heatEngineComparison(sheet), null);
heatResult.version = 'previous';
const prior = JSON.stringify(sheet);
assert.ok(
  !heatEngineComparison(sheet)?.rows.some((row) =>
    row.label.includes('Limite'),
  ),
);
assert.equal(JSON.stringify(sheet), prior);
heatResult.nr15.limit = 99;
const diff = heatEngineComparison(sheet);
assert.equal(
  diff?.rows.find((row) => row.label === 'NR-15 · Limite')?.before,
  '99 °C',
);
assert.equal(heatResult.nr15.limit, 99);

const original = { ...a, acclimatization: 'NO' as const };
const legacy = {
  ...heatResult, version: 'HEAT/2', valid: true,
  nr9: { ...heatResult.nr9, band: 'ACCEPTABLE' as const, value: 24.1377, limit: 24.3 },
  nho06: { ...heatResult.nho06, ceilingExceeded: false },
};
assert.equal(historicalHeatRisk(original, legacy).label, 'Baixo');
assert.match(historicalHeatRisk(original, legacy).reason, /margem não foi confirmada/);
assert.equal(heatOccupationalRisk(original, legacy).label, 'Alto');
const frozen = {
  ...legacy,
  revisionRisk: { engine: legacy.version, level: 2, label: 'Baixo', reason: 'Justificativa da revisão' },
};
assert.equal(historicalHeatRisk(original, frozen).reason, 'Justificativa da revisão');
