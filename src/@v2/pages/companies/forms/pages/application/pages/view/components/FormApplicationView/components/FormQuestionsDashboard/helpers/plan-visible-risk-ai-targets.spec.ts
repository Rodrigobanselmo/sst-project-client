import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { planVisibleRiskAiTargets, type VisibleRiskAiCandidate } from './plan-visible-risk-ai-targets';

const sector = (hierarchyId: string, overrides: Partial<VisibleRiskAiCandidate> = {}): VisibleRiskAiCandidate => ({ hierarchyId, level: 4, allowed: true, eligible: true, processing: false, ...overrides });
describe('AI for a factor in the visible scope', () => {
  it('keeps only the supplied visible sectors and removes duplicates', () => {
    assert.deepEqual(planVisibleRiskAiTargets([sector('visible'), sector('visible')]).targets, [['visible']]);
  });
  it('skips unauthorized levels, protected sectors and active processing', () => {
    const plan = planVisibleRiskAiTargets([sector('high'), sector('very-high', { level: 5 }), sector('moderate', { level: 3, allowed: false }), sector('low', { level: 2, allowed: false }), sector('protected', { eligible: false }), sector('busy', { processing: true })]);
    assert.deepEqual(plan.targets, [['high'], ['very-high']]);
    assert.deepEqual(plan.deniedLevels, [2, 3]);
    assert.equal(plan.protectedCount, 1);
    assert.equal(plan.processingCount, 1);
  });
  it('allows a released lower band or master permission and deduplicates grouped analyses', () => {
    const plan = planVisibleRiskAiTargets([sector('a', { level: 3, groupId: 'group' }), sector('b', { level: 3, groupId: 'group' }), sector('c', { level: 1 })]);
    assert.deepEqual(plan.targets, [['a', 'b'], ['c']]);
    assert.deepEqual(plan.deniedLevels, []);
  });
  it('does not produce a request when every visible target is excluded', () => {
    assert.deepEqual(planVisibleRiskAiTargets([sector('denied', { allowed: false })]).targets, []);
  });
});
