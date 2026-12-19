/**
 * UI-03 B09: agrupamento dos filtros rápidos e da decisão técnica.
 * npx tsx src/@v2/pages/master/acgih-bei-comparison/acgih-bei-comparison-filters.spec.ts
 */
import assert from 'node:assert/strict';

import { AcgihBeiIndicatorConfidenceEnum } from '@v2/services/medicine/acgih-bei-indicator/service/acgih-bei-indicator.types';
import {
  AcgihBeiComparisonDecisionEnum,
  AcgihBeiComparisonStatusEnum,
  AcgihBeiOperationalStatusEnum,
  AcgihBeiSuggestedActionEnum,
} from '@v2/services/medicine/acgih-bei-comparison/service/acgih-bei-comparison.types';

import {
  applyDecisionFilterDraft,
  applyQuickFilterDraft,
  COMPARISON_FILTER_ALL,
  ComparisonFilterState,
  countComparisonFilters,
  countDecisionFilters,
  countQuickFilters,
  emptyDecisionFilterDraft,
  emptyQuickFilterDraft,
  readDecisionFilterDraft,
  readQuickFilterDraft,
} from './acgih-bei-comparison-filters';

const baseState = (): ComparisonFilterState => ({
  comparisonStatus: COMPARISON_FILTER_ALL,
  operationalStatus: COMPARISON_FILTER_ALL,
  suggestedAction: COMPARISON_FILTER_ALL,
  confidence: COMPARISON_FILTER_ALL,
  reviewDecision: COMPARISON_FILTER_ALL,
  hasReview: COMPARISON_FILTER_ALL,
});

const afterLegacyDivergentAndLow = (): ComparisonFilterState => {
  const next = baseState();
  next.operationalStatus = AcgihBeiOperationalStatusEnum.DIVERGENT;
  next.comparisonStatus = COMPARISON_FILTER_ALL;
  next.confidence = AcgihBeiIndicatorConfidenceEnum.LOW;
  return next;
};

const applied = applyQuickFilterDraft(baseState(), {
  lowConfidence: true,
  status: 'divergent',
  eligible: false,
});
assert.deepEqual(applied, afterLegacyDivergentAndLow());
assert.equal(countQuickFilters(readQuickFilterDraft(applied)), 2);

const candidateClearsOperational = applyQuickFilterDraft(applied, {
  lowConfidence: true,
  status: 'candidate',
  eligible: true,
});
assert.equal(
  candidateClearsOperational.comparisonStatus,
  AcgihBeiComparisonStatusEnum.NEW_CANDIDATE,
);
assert.equal(
  candidateClearsOperational.operationalStatus,
  COMPARISON_FILTER_ALL,
);
assert.equal(
  candidateClearsOperational.suggestedAction,
  AcgihBeiSuggestedActionEnum.ADD_REFERENCE_ONLY,
);

const highConfidence = {
  ...baseState(),
  confidence: AcgihBeiIndicatorConfidenceEnum.HIGH,
  suggestedAction: AcgihBeiSuggestedActionEnum.REVIEW_DIVERGENCE,
  comparisonStatus: AcgihBeiComparisonStatusEnum.DIVERGENT,
};
const preservedDropdowns = applyQuickFilterDraft(
  highConfidence,
  emptyQuickFilterDraft(),
);
assert.deepEqual(preservedDropdowns, highConfidence);

const clearedOwned = applyQuickFilterDraft(
  candidateClearsOperational,
  emptyQuickFilterDraft(),
);
assert.equal(clearedOwned.confidence, COMPARISON_FILTER_ALL);
assert.equal(clearedOwned.suggestedAction, COMPARISON_FILTER_ALL);
assert.equal(clearedOwned.comparisonStatus, COMPARISON_FILTER_ALL);
assert.equal(clearedOwned.operationalStatus, COMPARISON_FILTER_ALL);

const cancelled = baseState();
assert.deepEqual(cancelled, baseState());

const decisionApplied = applyDecisionFilterDraft(baseState(), {
  key: 'real-divergence',
});
assert.equal(
  decisionApplied.reviewDecision,
  AcgihBeiComparisonDecisionEnum.REAL_DIVERGENCE,
);
assert.equal(decisionApplied.hasReview, COMPARISON_FILTER_ALL);
assert.equal(countDecisionFilters(readDecisionFilterDraft(decisionApplied)), 1);

const noDecision = applyDecisionFilterDraft(decisionApplied, {
  key: 'no-decision',
});
assert.equal(noDecision.hasReview, 'false');
assert.equal(noDecision.reviewDecision, COMPARISON_FILTER_ALL);

const dropdownDecision = {
  ...baseState(),
  reviewDecision: AcgihBeiComparisonDecisionEnum.IGNORE_MONITOR,
};
assert.equal(readDecisionFilterDraft(dropdownDecision).key, null);
assert.deepEqual(
  applyDecisionFilterDraft(dropdownDecision, emptyDecisionFilterDraft()),
  dropdownDecision,
);

const clearedDecision = applyDecisionFilterDraft(
  noDecision,
  emptyDecisionFilterDraft(),
);
assert.equal(clearedDecision.hasReview, COMPARISON_FILTER_ALL);
assert.equal(clearedDecision.reviewDecision, COMPARISON_FILTER_ALL);

const reopened = readQuickFilterDraft(applied);
assert.deepEqual(reopened, {
  lowConfidence: true,
  status: 'divergent',
  eligible: false,
});

assert.equal(countComparisonFilters(baseState()), 0);
assert.equal(
  countComparisonFilters({
    ...baseState(),
    comparisonStatus: AcgihBeiComparisonStatusEnum.DIVERGENT,
    suggestedAction: AcgihBeiSuggestedActionEnum.REVIEW_DIVERGENCE,
  }),
  2,
);

console.log('acgih-bei-comparison-filters.spec.ts ok');
