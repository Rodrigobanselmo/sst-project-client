const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(
  path.resolve(
    __dirname,
    '../../src/@v2/components/organisms/STable/implementation/SActionPlanTable/helpers/group-action-plan-applications-by-risk.ts',
  ),
  'utf8',
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;
const loaded = { exports: {} };
new Function('exports', 'module', compiled)(loaded.exports, loaded);
const { groupActionPlanApplicationsByRisk: groupByRisk } = loaded.exports;
const application = (
  id,
  riskId,
  status = 'PENDING',
  responsible = null,
  validDate = null,
) => ({
  id,
  risk: { id: riskId, name: 'Mesmo nome' },
  status,
  responsible,
  validDate,
});
const group = (applications) => ({
  id: 'workspace--action',
  applications,
  recommendation: { name: 'Treinar' },
});
test('collects interleaved risks without losing applications or changing priority order within them', () => {
  const source = [
    application('1', 'emotional'),
    application('2', 'leadership'),
    application('3', 'emotional'),
    application('4', 'cognitive'),
  ];
  const results = groupByRisk(group(source));
  assert.deepEqual(
    results.map((entry) => entry.risks[0].id),
    ['emotional', 'leadership', 'cognitive'],
  );
  assert.deepEqual(
    results[0].applications.map((entry) => entry.id),
    ['1', '3'],
  );
  assert.equal(
    results.reduce((sum, entry) => sum + entry.applicationsCount, 0),
    source.length,
  );
  assert.equal(results[0].applications[1], source[2]);
  assert.deepEqual(
    source.map((entry) => entry.id),
    ['1', '2', '3', '4'],
  );
});
test('uses risk identity instead of merging different risks with the same label', () => {
  const results = groupByRisk(
    group([application('1', 'a'), application('2', 'b')]),
  );
  assert.equal(results.length, 2);
  assert.notEqual(results[0].id, results[1].id);
});
test('summarizes status, responsible and deadline only within the corresponding risk', () => {
  const date = new Date('2026-12-01T12:00:00Z');
  const person = { id: 'person', name: 'Responsável' };
  const results = groupByRisk(
    group([
      application('1', 'a', 'DONE', person, date),
      application('2', 'b'),
      application('3', 'a', 'DONE', person, new Date(date)),
    ]),
  );
  assert.equal(results[0].status, 'DONE');
  assert.equal(results[0].statusMultiple, false);
  assert.equal(results[0].responsible.id, person.id);
  assert.equal(results[0].validDateMultiple, false);
  assert.equal(results[1].status, 'PENDING');
});
test('marks mixed information without selecting a misleading representative value', () => {
  const results = groupByRisk(
    group([
      application('1', 'a', 'DONE'),
      application('2', 'a', 'PENDING', { id: 'p' }, new Date()),
    ]),
  );
  assert.equal(results[0].statusMultiple, true);
  assert.equal(results[0].status, null);
  assert.equal(results[0].responsibleMultiple, true);
  assert.equal(results[0].validDateMultiple, true);
  assert.deepEqual(groupByRisk(group([])), []);
});
