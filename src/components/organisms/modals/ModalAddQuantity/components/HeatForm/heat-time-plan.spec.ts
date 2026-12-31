import assert from 'node:assert/strict';
import {
  emptyHeatAssessment,
  withHeatEnd,
  heatSequenceError,
} from 'core/utils/heat-assessment';
import { heatTimePlan } from './heat-time-plan';
const a = emptyHeatAssessment(true);
const row = (time: string, n = 5, nextDay = false) =>
  withHeatEnd({
    ...a.situations[0],
    id: time,
    time,
    readings: Array(n).fill('25'),
    nextDay,
  });
const rows = [
  row('12:13', 6),
  row('12:18'),
  row('12:23'),
  row('12:28'),
  row('12:50'),
];
const before = JSON.stringify(rows);
const plan = heatTimePlan(rows)!;
assert.equal(JSON.stringify(rows), before);
assert.deepEqual(
  plan.changes.map((c) => c.after),
  ['12:19 – 12:23', '12:24 – 12:28', '12:29 – 12:33'],
);
assert.equal(plan.situations[4], rows[4]);
assert.equal(plan.situations[1].readings, rows[1].readings);
assert.equal(heatSequenceError({ ...a, situations: plan.situations }), '');
assert.equal(heatTimePlan(plan.situations)!.changes.length, 0);
const night = heatTimePlan([
  row('23:55'),
  row('23:59'),
  row('00:04', 5, true),
])!;
assert.deepEqual(
  night.situations.map((s) => s.time),
  ['23:55', '00:00', '00:05'],
);
assert.equal(night.situations[1].nextDay, true);
assert.equal(
  heatTimePlan([row('23:55', 5, true), row('23:59', 5, true)]),
  null,
);
console.log('OK');
