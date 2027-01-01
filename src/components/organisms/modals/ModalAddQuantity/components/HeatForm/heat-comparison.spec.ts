import assert from 'node:assert/strict';
import {
  calculateHeat,
  emptyHeatAssessment,
  heatOccupationalRisk,
} from 'core/utils/heat-assessment';
import { heatComparison, ltcatComparison } from './heat-comparison';
const a = emptyHeatAssessment(true, 'DIRECT');
Object.assign(a, {
  clothing: 'UNIFORM',
  routine: 'DAILY',
  acclimatization: 'NO',
  environment: 'CLOSED',
  representative: true,
  stabilized: true,
  instrument: 'test',
  calibration: 'test',
});
Object.assign(a.situations[0], {
  time: '08:00',
  endTime: '08:59',
  task: 'test',
  location: 'test',
  minutes: '60',
  activityId: '80',
  directValue: '24.13766666666667',
  declared: true,
});
const r = calculateHeat(a);
assert.ok(r.valid, r.missing.join());
assert.deepEqual(heatComparison(r).names, ['NR-9', 'NHO 06']);
assert.equal(
  heatComparison({ ...r, nr9: { ...r.nr9, value: r.nr9.limit } }).min,
  0,
);
assert.deepEqual(
  heatComparison({ ...r, nr9: { ...r.nr9, value: r.nr9.value! + 0.000001 } })
    .names,
  ['NR-9'],
);
assert.equal(
  heatOccupationalRisk(a, {
    ...r,
    nho06: { ...r.nho06, ceilingExceeded: true },
  }).level,
  6,
);
assert.deepEqual(
  heatComparison(calculateHeat({ ...a, acclimatization: 'UNKNOWN' })).names,
  [],
);
assert.equal(
  heatComparison(calculateHeat({ ...a, routine: 'NON_ROUTINE' })).criteria[1]
    .margin,
  null,
);
assert.deepEqual(
  heatComparison(calculateHeat({ ...a, clothing: 'SHORT' })).names,
  [],
);
assert.deepEqual(
  heatComparison(calculateHeat({ ...a, clothing: 'POLYOLEFIN' })).names,
  ['NR-9'],
);

import { resolveHeatPolicy, type HeatPolicy } from 'core/utils/heat-pgr-policy';
const selected = (mode: HeatPolicy['mode'], result = r) =>
  resolveHeatPolicy(a, { mode, revision: 1 }, result).selected?.source;
const lower15 = { ...r, nr15: { ...r.nr15, limit: 23 } };
const lowerNho = { ...r, nho06: { ...r.nho06, limit: 22 } };
assert.equal(selected('MOST_RESTRICTIVE'), 'NR-9');
assert.equal(selected('NR9', lower15), 'NR-9');
assert.equal(selected('NR9_STRICTER_NR15', lower15), 'NR-15');
assert.equal(selected('NR9_STRICTER_NHO06', lowerNho), 'NHO 06');
assert.equal(selected('MOST_RESTRICTIVE', lowerNho), 'NHO 06');
assert.equal(
  selected('MOST_RESTRICTIVE', {
    ...lower15,
    nho06: { ...r.nho06, limit: 23 },
  }),
  undefined,
);

const ltcat = ltcatComparison(r);
assert.equal(ltcat.limit, 27.6);
assert.equal(ltcat.margin?.toFixed(4), '3.4623');
assert.equal(ltcat.action, null);
assert.equal(
  ltcatComparison({ ...r, nr15: { ...r.nr15, outOfScope: true } }).margin,
  null,
);
assert.equal(
  ltcatComparison({ ...r, nho06: { ...r.nho06, value: null } }).margin,
  null,
);
for (const delta of [-1, 0, 1]) {
  const test = ltcatComparison({
    ...r,
    nho06: { ...r.nho06, adjustment: 1, value: 27.6 - delta },
  });
  assert.equal(test.margin, delta);
  assert.equal(test.adjustment, 1);
}

import { heatPgrReceipts } from './heat-pgr-receipts';
import { resolveHeatPolicy } from 'core/utils/heat-pgr-policy';
import type {
  HeatSource,
  IndependentHeatSheet,
} from '@v2/pages/companies/ho-monitoring/ho-heat-records';
const sent = resolveHeatPolicy(a, { mode: 'NR9', revision: 1 }, r);
const destination = {
  id: 'link',
  name: 'Setor',
  heatScenarioContextCurrent: 'A',
  json: {
    heatAssessment: { reviewed: true },
    heatScenarioContext: 'A',
    fieldOrigin: { id: 'sheet', revision: 3, pgr: sent },
  },
} as HeatSource;
const history = [
  {
    revision: 4,
    snapshot: {
      quantity: { heatMeasurementTimeline: { revision: 3 } },
      adoptionScopes: [{ id: 'link', pgr: sent }],
    },
  },
] as IndependentHeatSheet['revisions'];
const receipt = (rows?: HeatSource[]) =>
  heatPgrReceipts('sheet', 3, r.version, rows, history);
assert.deepEqual(heatPgrReceipts('sheet', 3, r.version, [], []), []);
assert.deepEqual(
  heatPgrReceipts('sheet', undefined, r.version, [destination], history),
  [],
);
assert.deepEqual(
  heatPgrReceipts('sheet', 4, r.version, [destination], history),
  [],
);
assert.equal(receipt([destination]).length, 1);
assert.equal(receipt([destination])[0].status, 'active');
const forecast = resolveHeatPolicy(
  a,
  { mode: 'MOST_RESTRICTIVE', revision: 2 },
  r,
);
assert.notEqual(
  (receipt([destination])[0].decision as typeof sent).mode,
  forecast.mode,
);
assert.equal(receipt([destination])[0].decision?.selected?.source, 'NR-9');
assert.equal(receipt()[0].status, 'unknown');
assert.equal(receipt([{ ...destination, json: null }])[0].status, 'history');
assert.equal(
  receipt([{ ...destination, heatScenarioContextCurrent: 'B' }])[0].status,
  'history',
);
assert.equal(receipt([destination, { ...destination, id: 'other' }]).length, 2);
destination.json.fieldOrigin.pending = true;
assert.equal(receipt([destination])[0].status, 'history');
destination.json.fieldOrigin.pending = false;
delete destination.json.fieldOrigin.pgr;
assert.equal(
  heatPgrReceipts('sheet', 3, r.version, [destination], [])[0].decision,
  undefined,
);

destination.json.heatResult = r;
destination.json.heatAssessment = { ...a, reviewed: true };
const legacy = receipt([destination])[0].decision;
assert.equal(legacy?.selected?.source, 'NR-9');
assert.equal(legacy?.selected?.limit, r.nr9.limit);
assert.ok(legacy && !('mode' in legacy));

import {heatChangeError} from 'core/utils/heat-validity';
assert.ok(heatChangeError({intent:'NEW_MEASUREMENT',reason:'test'}));
assert.ok(heatChangeError({intent:'NEW_MEASUREMENT',reason:'test',previousEndOn:'2027-02-29'}));
assert.ok(heatChangeError({intent:'NEW_MEASUREMENT',reason:'test',previousEndOn:'2028-02-28'},'2028-02-29'));
assert.equal(heatChangeError({intent:'NEW_MEASUREMENT',reason:'test',previousEndOn:'2028-02-29'}),'');
assert.equal(heatChangeError({intent:'CORRECTION',reason:'test'}),'');
destination.json.heatMeasurementTimeline={effectiveFrom:'2099-01-01', history:[]};
assert.equal(receipt([destination])[0].status,'scheduled');
destination.json.heatMeasurementTimeline.history.push({
  change:'NEW_MEASUREMENT',effectiveThrough:'2098-12-31',fieldOrigin:{id:'older',revision:1,pgr:sent},
  measurement:{heatScenarioContext:'A'},engineResult:r
});
assert.equal(heatPgrReceipts('older',1,r.version,[destination],[])[0].status,'active');
