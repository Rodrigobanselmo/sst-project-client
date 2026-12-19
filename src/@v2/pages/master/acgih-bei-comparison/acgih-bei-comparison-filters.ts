import { AcgihBeiIndicatorConfidenceEnum } from '@v2/services/medicine/acgih-bei-indicator/service/acgih-bei-indicator.types';
import {
  AcgihBeiComparisonDecisionEnum,
  AcgihBeiComparisonStatusEnum,
  AcgihBeiOperationalStatusEnum,
  AcgihBeiSuggestedActionEnum,
} from '@v2/services/medicine/acgih-bei-comparison/service/acgih-bei-comparison.types';

export const COMPARISON_FILTER_ALL = 'ALL';

export type ComparisonFilterAll = typeof COMPARISON_FILTER_ALL;

export type ComparisonFilterState = {
  comparisonStatus: AcgihBeiComparisonStatusEnum | ComparisonFilterAll;
  operationalStatus: AcgihBeiOperationalStatusEnum | ComparisonFilterAll;
  suggestedAction: AcgihBeiSuggestedActionEnum | ComparisonFilterAll;
  confidence: AcgihBeiIndicatorConfidenceEnum | ComparisonFilterAll;
  reviewDecision: AcgihBeiComparisonDecisionEnum | ComparisonFilterAll;
  hasReview: 'true' | 'false' | ComparisonFilterAll;
};

export type QuickStatusKey =
  | 'divergent'
  | 'resolved-equivalence'
  | 'review'
  | 'candidate'
  | 'covered';

export type QuickFilterDraft = {
  lowConfidence: boolean;
  status: QuickStatusKey | null;
  eligible: boolean;
};

export type DecisionFilterKey =
  | 'no-decision'
  | 'with-decision'
  | 'false-divergence'
  | 'real-divergence'
  | 'acgih-error'
  | 'nr7-error'
  | 'pending';

export type DecisionFilterDraft = {
  key: DecisionFilterKey | null;
};

export const QUICK_STATUS_OPTIONS: Array<{
  key: QuickStatusKey;
  label: string;
  tooltip: string;
}> = [
  {
    key: 'divergent',
    label: 'Divergentes',
    tooltip:
      'Divergência técnica ainda em aberto (status operacional). Itens resolvidos por equivalência técnica não aparecem aqui.',
  },
  {
    key: 'resolved-equivalence',
    label: 'Resolvidos por equivalência',
    tooltip:
      'Divergências resolvidas por decisão técnica humana (equivalência / falso divergente). O status bruto calculado permanece preservado.',
  },
  {
    key: 'review',
    label: 'Requer revisão',
    tooltip:
      'Pendentes de decisão técnica humana (status operacional). Itens que já receberam decisão saem desta fila e aparecem pelos filtros de decisão técnica.',
  },
  {
    key: 'candidate',
    label: 'Candidatos novos',
    tooltip: 'Sem equivalência clara; possível candidato para fase futura.',
  },
  {
    key: 'covered',
    label: 'Já cobertos',
    tooltip: 'ACGIH/BEI confirma item já coberto pela NR-7/Biblioteca.',
  },
];

export const DECISION_FILTER_OPTIONS: Array<{
  key: DecisionFilterKey;
  label: string;
}> = [
  { key: 'no-decision', label: 'Sem decisão' },
  { key: 'with-decision', label: 'Com decisão' },
  { key: 'false-divergence', label: 'Falso divergente / equivalência' },
  { key: 'real-divergence', label: 'Divergência real' },
  { key: 'acgih-error', label: 'Erro ACGIH' },
  { key: 'nr7-error', label: 'Erro NR-7' },
  { key: 'pending', label: 'Pendente' },
];

const QUICK_DECISION_VALUES: AcgihBeiComparisonDecisionEnum[] = [
  AcgihBeiComparisonDecisionEnum.FALSE_DIVERGENCE_EQUIVALENT,
  AcgihBeiComparisonDecisionEnum.REAL_DIVERGENCE,
  AcgihBeiComparisonDecisionEnum.SOURCE_ACGIH_ERROR,
  AcgihBeiComparisonDecisionEnum.SOURCE_NR7_ERROR,
  AcgihBeiComparisonDecisionEnum.NEEDS_FURTHER_REVIEW,
];

const QUICK_OPERATIONAL_VALUES: AcgihBeiOperationalStatusEnum[] = [
  AcgihBeiOperationalStatusEnum.DIVERGENT,
  AcgihBeiOperationalStatusEnum.RESOLVED_EQUIVALENCE,
  AcgihBeiOperationalStatusEnum.NEEDS_REVIEW,
];

const QUICK_COMPARISON_VALUES: AcgihBeiComparisonStatusEnum[] = [
  AcgihBeiComparisonStatusEnum.NEW_CANDIDATE,
  AcgihBeiComparisonStatusEnum.ALREADY_COVERED,
];

export function readQuickFilterDraft(
  state: ComparisonFilterState,
): QuickFilterDraft {
  let status: QuickStatusKey | null = null;
  if (state.operationalStatus === AcgihBeiOperationalStatusEnum.DIVERGENT) {
    status = 'divergent';
  } else if (
    state.operationalStatus ===
    AcgihBeiOperationalStatusEnum.RESOLVED_EQUIVALENCE
  ) {
    status = 'resolved-equivalence';
  } else if (
    state.operationalStatus === AcgihBeiOperationalStatusEnum.NEEDS_REVIEW
  ) {
    status = 'review';
  } else if (
    state.comparisonStatus === AcgihBeiComparisonStatusEnum.NEW_CANDIDATE
  ) {
    status = 'candidate';
  } else if (
    state.comparisonStatus === AcgihBeiComparisonStatusEnum.ALREADY_COVERED
  ) {
    status = 'covered';
  }

  return {
    lowConfidence: state.confidence === AcgihBeiIndicatorConfidenceEnum.LOW,
    status,
    eligible:
      state.suggestedAction === AcgihBeiSuggestedActionEnum.ADD_REFERENCE_ONLY,
  };
}

export function applyQuickFilterDraft(
  state: ComparisonFilterState,
  draft: QuickFilterDraft,
): ComparisonFilterState {
  const next = { ...state };

  if (draft.lowConfidence) {
    next.confidence = AcgihBeiIndicatorConfidenceEnum.LOW;
  } else if (state.confidence === AcgihBeiIndicatorConfidenceEnum.LOW) {
    next.confidence = COMPARISON_FILTER_ALL;
  }

  if (draft.eligible) {
    next.suggestedAction = AcgihBeiSuggestedActionEnum.ADD_REFERENCE_ONLY;
  } else if (
    state.suggestedAction === AcgihBeiSuggestedActionEnum.ADD_REFERENCE_ONLY
  ) {
    next.suggestedAction = COMPARISON_FILTER_ALL;
  }

  if (draft.status === 'divergent') {
    next.operationalStatus = AcgihBeiOperationalStatusEnum.DIVERGENT;
    next.comparisonStatus = COMPARISON_FILTER_ALL;
  } else if (draft.status === 'resolved-equivalence') {
    next.operationalStatus = AcgihBeiOperationalStatusEnum.RESOLVED_EQUIVALENCE;
    next.comparisonStatus = COMPARISON_FILTER_ALL;
  } else if (draft.status === 'review') {
    next.operationalStatus = AcgihBeiOperationalStatusEnum.NEEDS_REVIEW;
    next.comparisonStatus = COMPARISON_FILTER_ALL;
  } else if (draft.status === 'candidate') {
    next.comparisonStatus = AcgihBeiComparisonStatusEnum.NEW_CANDIDATE;
    next.operationalStatus = COMPARISON_FILTER_ALL;
  } else if (draft.status === 'covered') {
    next.comparisonStatus = AcgihBeiComparisonStatusEnum.ALREADY_COVERED;
    next.operationalStatus = COMPARISON_FILTER_ALL;
  } else {
    if (
      QUICK_OPERATIONAL_VALUES.includes(
        state.operationalStatus as AcgihBeiOperationalStatusEnum,
      )
    ) {
      next.operationalStatus = COMPARISON_FILTER_ALL;
    }
    if (
      QUICK_COMPARISON_VALUES.includes(
        state.comparisonStatus as AcgihBeiComparisonStatusEnum,
      )
    ) {
      next.comparisonStatus = COMPARISON_FILTER_ALL;
    }
  }

  return next;
}

export function countQuickFilters(draft: QuickFilterDraft): number {
  return (
    Number(draft.lowConfidence) +
    Number(draft.eligible) +
    Number(draft.status !== null)
  );
}

export function readDecisionFilterDraft(
  state: ComparisonFilterState,
): DecisionFilterDraft {
  if (state.hasReview === 'false') return { key: 'no-decision' };
  if (state.hasReview === 'true') return { key: 'with-decision' };
  if (
    state.reviewDecision ===
    AcgihBeiComparisonDecisionEnum.FALSE_DIVERGENCE_EQUIVALENT
  ) {
    return { key: 'false-divergence' };
  }
  if (state.reviewDecision === AcgihBeiComparisonDecisionEnum.REAL_DIVERGENCE) {
    return { key: 'real-divergence' };
  }
  if (
    state.reviewDecision === AcgihBeiComparisonDecisionEnum.SOURCE_ACGIH_ERROR
  ) {
    return { key: 'acgih-error' };
  }
  if (
    state.reviewDecision === AcgihBeiComparisonDecisionEnum.SOURCE_NR7_ERROR
  ) {
    return { key: 'nr7-error' };
  }
  if (
    state.reviewDecision === AcgihBeiComparisonDecisionEnum.NEEDS_FURTHER_REVIEW
  ) {
    return { key: 'pending' };
  }
  return { key: null };
}

export function applyDecisionFilterDraft(
  state: ComparisonFilterState,
  draft: DecisionFilterDraft,
): ComparisonFilterState {
  const next = { ...state };

  if (draft.key === 'no-decision') {
    next.hasReview = 'false';
    next.reviewDecision = COMPARISON_FILTER_ALL;
    return next;
  }
  if (draft.key === 'with-decision') {
    next.hasReview = 'true';
    next.reviewDecision = COMPARISON_FILTER_ALL;
    return next;
  }
  if (draft.key === 'false-divergence') {
    next.reviewDecision =
      AcgihBeiComparisonDecisionEnum.FALSE_DIVERGENCE_EQUIVALENT;
    next.hasReview = COMPARISON_FILTER_ALL;
    return next;
  }
  if (draft.key === 'real-divergence') {
    next.reviewDecision = AcgihBeiComparisonDecisionEnum.REAL_DIVERGENCE;
    next.hasReview = COMPARISON_FILTER_ALL;
    return next;
  }
  if (draft.key === 'acgih-error') {
    next.reviewDecision = AcgihBeiComparisonDecisionEnum.SOURCE_ACGIH_ERROR;
    next.hasReview = COMPARISON_FILTER_ALL;
    return next;
  }
  if (draft.key === 'nr7-error') {
    next.reviewDecision = AcgihBeiComparisonDecisionEnum.SOURCE_NR7_ERROR;
    next.hasReview = COMPARISON_FILTER_ALL;
    return next;
  }
  if (draft.key === 'pending') {
    next.reviewDecision = AcgihBeiComparisonDecisionEnum.NEEDS_FURTHER_REVIEW;
    next.hasReview = COMPARISON_FILTER_ALL;
    return next;
  }

  next.hasReview = COMPARISON_FILTER_ALL;
  if (
    QUICK_DECISION_VALUES.includes(
      state.reviewDecision as AcgihBeiComparisonDecisionEnum,
    )
  ) {
    next.reviewDecision = COMPARISON_FILTER_ALL;
  }
  return next;
}

export function countDecisionFilters(draft: DecisionFilterDraft): number {
  return draft.key ? 1 : 0;
}

export function countComparisonFilters(state: ComparisonFilterState): number {
  return (
    Number(state.comparisonStatus !== COMPARISON_FILTER_ALL) +
    Number(state.operationalStatus !== COMPARISON_FILTER_ALL) +
    Number(state.suggestedAction !== COMPARISON_FILTER_ALL) +
    Number(state.confidence !== COMPARISON_FILTER_ALL) +
    Number(state.reviewDecision !== COMPARISON_FILTER_ALL) +
    Number(state.hasReview !== COMPARISON_FILTER_ALL)
  );
}

export function emptyComparisonFilterState(): ComparisonFilterState {
  return {
    comparisonStatus: COMPARISON_FILTER_ALL,
    operationalStatus: COMPARISON_FILTER_ALL,
    suggestedAction: COMPARISON_FILTER_ALL,
    confidence: COMPARISON_FILTER_ALL,
    reviewDecision: COMPARISON_FILTER_ALL,
    hasReview: COMPARISON_FILTER_ALL,
  };
}

export function emptyQuickFilterDraft(): QuickFilterDraft {
  return { lowConfidence: false, status: null, eligible: false };
}

export function emptyDecisionFilterDraft(): DecisionFilterDraft {
  return { key: null };
}
