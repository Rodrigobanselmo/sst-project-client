import assert from 'node:assert/strict';
import {
  emptyHeatAssessment,
  emptySensorRow,
  HeatSituation,
} from 'core/utils/heat-assessment';
import { heatStabilityAdvice as advice } from './heat-stability-advice';
const rows = ['25', '25.3', '25.5', '25.6', '25.7', '25.8', '25.7'].map(
  (tbn) => ({ tbn, tg: '27', tbs: '' }),
);
const s: HeatSituation = {
  ...emptyHeatAssessment(true).situations[0],
  mode: 'DETAILED',
  solar: 'NO',
  sensors: rows.slice(0, 6),
};
assert.equal(advice({ ...s, sensors: rows.slice(0, 5) }), null);
assert.deepEqual(advice(s), { end: 6, sensors: ['TBN'] });
assert.equal(advice({ ...s, sensors: rows }), null);
assert.deepEqual(
  advice({ ...s, sensors: [...s.sensors!, emptySensorRow()] }),
  advice(s),
);
assert.equal(advice({ ...s, solar: 'YES' }), null);
assert.equal(advice({ ...s, mode: 'SIMPLE' }), null);
assert.equal(advice({ ...s, solar: 'UNKNOWN' }), null);
assert.equal(
  advice({
    ...s,
    sensors: s.sensors!.map((r, i) => (i === 2 ? emptySensorRow() : r)),
  }),
  null,
);
const solar = s.sensors!.map((r) => ({ ...r, tbs: r.tbn, tbn: '25' }));
assert.deepEqual(advice({ ...s, solar: 'YES', sensors: solar }), {
  end: 6,
  sensors: ['TBS'],
});
assert.equal(advice({ ...s, sensors: solar }), null);
assert.equal(
  advice({
    ...s,
    sensors: rows
      .slice(0, 6)
      .map((r, i) => ({ ...r, tbn: i % 2 ? '25.4' : '25' })),
  }),
  null,
);
