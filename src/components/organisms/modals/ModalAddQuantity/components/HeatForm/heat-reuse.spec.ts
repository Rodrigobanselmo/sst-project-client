import assert from 'node:assert/strict';
import {
  emptyHeatAssessment,
  heatSensors,
  HeatSituation,
} from 'core/utils/heat-assessment';
import { heatReuse } from './heat-reuse';

const sensors = Array.from({ length: 20 }, (_, i) => ({
  tbn: String(20 + i),
  tg: '30',
  tbs: '',
}));
const s: HeatSituation = {
  ...emptyHeatAssessment().situations[0],
  mode: 'DETAILED',
  solar: 'NO',
  time: '23:55',
  minutes: '30',
  sensors,
};
assert.equal(heatReuse({ ...s, sensors: sensors.slice(1) }, 1), null);
assert.equal(heatReuse({ ...s, time: '' }, 1), null);
assert.equal(heatReuse({ ...s, solar: 'YES' }, 1), null);
assert.equal(heatReuse(s, 1)?.step, 1);
assert.equal(heatReuse({ ...s, interval: 2 }, 1)?.samples[9].tbn, '38');
const copy = heatReuse({ ...s, interval: 3 }, 1)!;
assert.equal(copy.count, 7);
assert.equal(copy.samples.length, 20);
assert.equal(copy.samples[6].tbn, '38');
assert.equal(copy.samples[7].tbn, '');
copy.samples[0].tg = '31';
assert.equal(sensors[0].tg, '30');
assert.equal(
  heatReuse({ ...s, interval: 3, samples: copy.samples }, 1)?.count,
  0,
);
assert.equal(heatReuse(s, 2)?.count, 20);
const stable = {
  ...s,
  sensors: sensors.map((r, i) =>
    i < 14 ? r : { ...r, tbn: i === 14 ? '20.4' : '20' },
  ),
};
assert.equal(heatSensors(stable).mean, 23);
assert.equal(heatSensors(stable).count, 5);
assert.equal(heatReuse(stable, 1), null);
const minuteRows = Array.from({ length: 60 }, (_, i) => ({
  ...sensors[i % 20],
}));
const full = { ...s, minutes: '60', sensors: minuteRows };
for (const n of [20, 21, 25, 30, 40, 45, 50, 58, 59, 60]) {
  const plan = heatReuse({ ...full, sensors: minuteRows.slice(0, n) }, 1)!;
  assert.equal(plan.count, n);
  assert.equal(plan.remaining, 60 - n);
  assert.deepEqual(plan.minuteSeries?.samples, minuteRows.slice(0, n));
}
const returned = heatReuse({ ...full, samples: copy.samples, interval: 3 }, 1)!;
assert.equal(returned.count, 13);
assert.equal(returned.minuteSeries!.differences, 1);
assert.equal(returned.minuteSeries!.samples[0].tg, '31');
assert.equal(returned.minuteSeries!.samples.length, 60);
assert.equal(full.sensors[0].tg, '30');
assert.deepEqual(heatReuse(full, 1)?.minuteSeries?.samples, minuteRows);
assert.equal(heatReuse(full, 2)?.minuteSeries, null);
