import assert from 'node:assert/strict';
import { heatCoverage } from './heat-coverage';
import { planHeatAdoption, type HeatSource } from './ho-heat-records';
const a = { id: 'a', name: 'Operador' };
const b = { id: 'b', name: 'Técnico' };
const first = {
  id: '1',
  coverageJobs: [a, b],
  json: {
    fieldOrigin: { id: 'sheet', revision: 2, jobs: [a] },
    heatAssessment: { reviewed: true },
    heatScenarioContext: 'x',
  },
  heatScenarioContextCurrent: 'x',
} as HeatSource;
const second = {
  id: '2',
  coverageJobs: [a, b],
  updatedAt: 'today',
  json: { ibtug: '25' },
} as HeatSource;
const rows = [first, second];
const before = JSON.stringify(rows);
const initial = heatCoverage(rows, 'sheet', 2, []);
assert.equal(initial.covered, 1);
assert.equal(initial.outside, 1);
const { decision } = planHeatAdoption(second, rows, 'sheet', 2, []);
const next = heatCoverage(rows, 'sheet', 2, [decision]);
assert.equal(next.covered, 2);
assert.equal(next.outside, 0);
assert.equal(next.replacements, 1);
assert.deepEqual([...next.byId.get('2')!.included], ['b']);
assert.equal(heatCoverage(rows, 'sheet', 3, []).covered, 0);
assert.equal(heatCoverage([second], 'sheet', 2, []).covered, 0);
assert.equal(
  heatCoverage([{ ...second, coverageJobs: undefined }], 'sheet', 2, [])
    .complete,
  false,
);
assert.equal(JSON.stringify(rows), before);
assert.equal(initial.total, 2);
assert.equal(next.total, 2);
const linked = heatCoverage([{ ...second, coverageJobs: [a] }], 'sheet', 2, []);
assert.equal(linked.total, 1);
assert.equal(linked.covered, 0);
assert.equal(
  heatCoverage([{ ...second, coverageJobs: [] }], 'sheet', 2, []).total,
  0,
);

// Whole-entity adoptions keep shared jobs on both entities. Coverage totals still count each job once.
const entity = planHeatAdoption(second, rows, 'sheet', 2, [], true);
assert.deepEqual(entity.decision.jobIds, ['a','b']);
assert.equal(entity.decision.partial, false);
assert.equal(entity.decision.entityScope, true);
assert.equal(heatCoverage(rows,'sheet',2,[entity.decision]).covered,2);
