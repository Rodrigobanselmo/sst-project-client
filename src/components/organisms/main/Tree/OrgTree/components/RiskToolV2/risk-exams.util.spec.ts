import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  contextualExamEntries,
  examOccurrenceKey,
  hasSpecificExams,
} from './risk-exams.util';
test('same agent in different GSEs keeps separate exam occurrences', () => {
  const a = examOccurrenceKey({ id: 'occurrence-a', riskId: 'acetone' });
  const b = examOccurrenceKey({ id: 'occurrence-b', riskId: 'acetone' });
  assert.notEqual(a, b);
  assert.equal(contextualExamEntries([{ key: a }, { key: b }]).length, 2);
});
test('collapsed occurrence registration takes precedence over expanded fallback', () => {
  const scope = { key: 'a', label: 'Acetona · GSE A' };
  assert.deepEqual(
    contextualExamEntries([scope, { key: 'a', fallback: true }]),
    [scope],
  );
  assert.deepEqual(
    contextualExamEntries([{ key: 'a', fallback: true }, scope]),
    [scope],
  );
});
test('inherited exams alone do not identify a specific configuration', () => {
  assert.equal(
    hasSpecificExams({ exams: [{ examsRiskData: { isStandard: true } }] }),
    false,
  );
  assert.equal(
    hasSpecificExams({ exams: [{ examsRiskData: { isStandard: false } }] }),
    true,
  );
  assert.equal(hasSpecificExams({ standardExams: false }), true);
  assert.equal(hasSpecificExams(undefined), false);
});
test('context registry removes old occurrences without admitting catalog entries', () => {
  const records = new Map([
    ['a', { key: 'occurrence-a' }],
    ['b', { key: 'occurrence-b' }],
  ]);
  records.delete('a');
  assert.deepEqual(contextualExamEntries(records.values()), [
    { key: 'occurrence-b' },
  ]);
});
