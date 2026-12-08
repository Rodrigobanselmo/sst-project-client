import {
  durableSnapshot,
  readRiskAiState,
  riskAiStatePath,
  writeRiskAiState,
} from './durable-ai-state/risk-ai-state.service';
import {
  RiskAiStateWriter,
  PersistenceStatus,
} from './durable-ai-state/risk-ai-state-writer';
import { RiskByOccurrenceAiSession } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/by-risk-occurrence/risk-by-occurrence-ai-session.util';
import {
  AiRiskOccurrenceIdentity,
  aiRiskOccurrenceContextKey,
} from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/by-risk-occurrence/ai-risk-occurrence.identity';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useLayoutEffect,
} from 'react';

import {
  AiTemporaryDocumentSource,
  DetailedRisk,
  ExistingRiskReview,
} from '@v2/services/security/characterization/characterization/ai-analyze-characterization/service/ai-analyze-characterization.types';

import { mergeAiRiskSuggestions } from '../components/ModalAiAnalysisContent/merge-ai-risk-suggestions.util';
import {
  mergeExistingRiskReviews,
  removeModularSuggestion,
} from '../components/ModalAiAnalysisContent/ai-risk-field-suggestion.util';
import {
  AiRiskAnalysisSessionKeyParams,
  AiRiskAnalysisSessionSnapshot,
  buildAiRiskAnalysisSessionKey,
  clearAiRiskAnalysisSession,
  readAiRiskAnalysisSession,
  writeAiRiskAnalysisSession,
} from '../utils/ai-risk-analysis-session-storage.util';

const createEmptyState = (): AiRiskAnalysisSessionSnapshot => ({
  suggestions: [],
  existingRiskReviews: [],
  addedRiskIds: [],
  dismissedRiskIds: [],
  modifiedRisks: {},
  userGuidance: '',
  temporaryDocumentSource: null,
  expandedSuggestionIds: [],
  appliedModularSuggestionKeys: [],
  dismissedModularSuggestionKeys: [],
  hasAnalyzed: false,
});

export const useCharacterizationAiRiskAnalysisState = (
  params: AiRiskAnalysisSessionKeyParams,
  occurrenceSession?: {
    identity: AiRiskOccurrenceIdentity;
    controller: RiskByOccurrenceAiSession;
  },
) => {
  const sessionKey = occurrenceSession
    ? aiRiskOccurrenceContextKey(occurrenceSession.identity)
    : buildAiRiskAnalysisSessionKey(params);

  const [suggestions, setSuggestions] = useState<DetailedRisk[]>(
    () => createEmptyState().suggestions,
  );
  const [existingRiskReviews, setExistingRiskReviews] = useState<
    ExistingRiskReview[]
  >(() => createEmptyState().existingRiskReviews);
  const [addedRiskIds, setAddedRiskIds] = useState<string[]>(
    () => createEmptyState().addedRiskIds,
  );
  const [dismissedRiskIds, setDismissedRiskIds] = useState<string[]>(
    () => createEmptyState().dismissedRiskIds,
  );
  const [modifiedRisks, setModifiedRisks] = useState<
    Record<string, DetailedRisk>
  >(() => createEmptyState().modifiedRisks);
  const [userGuidance, setUserGuidance] = useState(
    () => createEmptyState().userGuidance,
  );
  const [temporaryDocumentSource, setTemporaryDocumentSource] =
    useState<AiTemporaryDocumentSource | null>(
      () => createEmptyState().temporaryDocumentSource,
    );
  const [expandedSuggestionIds, setExpandedSuggestionIds] = useState<string[]>(
    () => createEmptyState().expandedSuggestionIds,
  );
  const [appliedModularSuggestionKeys, setAppliedModularSuggestionKeys] =
    useState<string[]>(() => createEmptyState().appliedModularSuggestionKeys);
  const [dismissedModularSuggestionKeys, setDismissedModularSuggestionKeys] =
    useState<string[]>(() => createEmptyState().dismissedModularSuggestionKeys);
  const [hasAnalyzed, setHasAnalyzed] = useState(
    () => createEmptyState().hasAnalyzed,
  );
  const remotePath = occurrenceSession ? null : riskAiStatePath(params);
  const [persistence, setPersistence] = useState<PersistenceStatus>({
    status: remotePath ? 'loading' : 'saved',
  });
  const [reloadCount, setReloadCount] = useState(0);
  const writerRef = useRef<RiskAiStateWriter | null>(null);
  const loadedPathRef = useRef<string | null>(null);
  const [loadedPath, setLoadedPath] = useState<string | null>(null);
  const reloadPersistence = useCallback(
    () => setReloadCount((value) => value + 1),
    [],
  );
  const retryPersistence = useCallback(() => {
    if (writerRef.current) writerRef.current.retry();
    else reloadPersistence();
  }, [reloadPersistence]);

  const [hydratedKey, setHydratedKey] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      await Promise.resolve();
      if (!active) return;
      if (!sessionKey) {
        writerRef.current?.observe();
        writerRef.current = null;
        loadedPathRef.current = null;
        setLoadedPath(null);
        const emptyState = createEmptyState();
        setSuggestions(emptyState.suggestions);
        setExistingRiskReviews(emptyState.existingRiskReviews);
        setAddedRiskIds(emptyState.addedRiskIds);
        setDismissedRiskIds(emptyState.dismissedRiskIds);
        setModifiedRisks(emptyState.modifiedRisks);
        setUserGuidance(emptyState.userGuidance);
        setTemporaryDocumentSource(emptyState.temporaryDocumentSource);
        setExpandedSuggestionIds(emptyState.expandedSuggestionIds);
        setAppliedModularSuggestionKeys(
          emptyState.appliedModularSuggestionKeys,
        );
        setDismissedModularSuggestionKeys(
          emptyState.dismissedModularSuggestionKeys,
        );
        setHasAnalyzed(emptyState.hasAnalyzed);
        setHydratedKey(null);
        return;
      }

      if (
        hydratedKey === sessionKey &&
        (!remotePath || loadedPathRef.current === remotePath) &&
        reloadCount === 0
      )
        return;

      const localState = occurrenceSession
        ? {
            ...createEmptyState(),
            ...occurrenceSession.controller.readPending(
              occurrenceSession.identity,
            ),
          }
        : readAiRiskAnalysisSession(sessionKey) || createEmptyState();
      const restore = (restored: AiRiskAnalysisSessionSnapshot) => {
        setSuggestions(restored.suggestions);
        setExistingRiskReviews(restored.existingRiskReviews);
        setAddedRiskIds(restored.addedRiskIds);
        setDismissedRiskIds(restored.dismissedRiskIds);
        setModifiedRisks(restored.modifiedRisks);
        setUserGuidance(restored.userGuidance);
        setTemporaryDocumentSource(restored.temporaryDocumentSource);
        setExpandedSuggestionIds(restored.expandedSuggestionIds);
        setAppliedModularSuggestionKeys(restored.appliedModularSuggestionKeys);
        setDismissedModularSuggestionKeys(
          restored.dismissedModularSuggestionKeys,
        );
        setHasAnalyzed(restored.hasAnalyzed);
        setHydratedKey(sessionKey);
      };
      if (!remotePath) {
        restore(localState);
        return;
      }
      setPersistence({ status: 'loading' });
      loadedPathRef.current = null;
      setLoadedPath(null);
      writerRef.current?.observe();
      writerRef.current = null;
      readRiskAiState(remotePath)
        .then((result) => {
          if (!active) return;
          const restored = result.snapshot
            ? {
                ...result.snapshot,
                temporaryDocumentSource: localState.temporaryDocumentSource,
              }
            : localState;
          restore(restored);
          // An empty server record can import the existing browser-session review once.
          const initial = durableSnapshot(
            result.snapshot ? restored : createEmptyState(),
          );
          const writer = new RiskAiStateWriter(
            result.revision,
            initial,
            (revision, snapshot) =>
              writeRiskAiState(remotePath, revision, snapshot),
            setPersistence,
          );
          writerRef.current = writer;
          loadedPathRef.current = remotePath;
          setLoadedPath(remotePath);
          setPersistence({ status: 'saved' });
          writer.save(durableSnapshot(restored));
        })
        .catch(() => {
          if (active)
            setPersistence({
              status: 'error',
              message:
                'Não foi possível carregar a análise salva. Tente novamente antes de revisar.',
            });
        });
    };
    void hydrate();
    return () => {
      active = false;
      writerRef.current?.observe();
    };
  }, [sessionKey, remotePath, reloadCount]);

  useEffect(() => {
    if (!remotePath) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (writerRef.current?.unsaved) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [remotePath]);

  useEffect(() => {
    if (!sessionKey || hydratedKey !== sessionKey) return;

    if (occurrenceSession) {
      occurrenceSession.controller.savePending(occurrenceSession.identity, {
        existingRiskReviews,
        appliedModularSuggestionKeys,
        dismissedModularSuggestionKeys,
        userGuidance,
      });
      return;
    }
    writeAiRiskAnalysisSession(sessionKey, {
      suggestions,
      existingRiskReviews,
      addedRiskIds,
      dismissedRiskIds,
      modifiedRisks,
      userGuidance,
      temporaryDocumentSource,
      expandedSuggestionIds,
      appliedModularSuggestionKeys,
      dismissedModularSuggestionKeys,
      hasAnalyzed,
    });
    if (remotePath && loadedPathRef.current === remotePath) {
      writerRef.current?.save(
        durableSnapshot({
          suggestions,
          existingRiskReviews,
          addedRiskIds,
          dismissedRiskIds,
          modifiedRisks,
          userGuidance,
          temporaryDocumentSource,
          expandedSuggestionIds,
          appliedModularSuggestionKeys,
          dismissedModularSuggestionKeys,
          hasAnalyzed,
        }),
      );
    }
  }, [
    sessionKey,
    remotePath,
    hydratedKey,
    suggestions,
    existingRiskReviews,
    addedRiskIds,
    dismissedRiskIds,
    modifiedRisks,
    userGuidance,
    temporaryDocumentSource,
    expandedSuggestionIds,
    appliedModularSuggestionKeys,
    dismissedModularSuggestionKeys,
    hasAnalyzed,
  ]);

  const visibleSuggestions = useMemo(
    () => suggestions.filter((risk) => !dismissedRiskIds.includes(risk.id)),
    [dismissedRiskIds, suggestions],
  );

  const addedRiskIdsSet = useMemo(() => new Set(addedRiskIds), [addedRiskIds]);

  const expandedSuggestionIdsSet = useMemo(
    () => new Set(expandedSuggestionIds),
    [expandedSuggestionIds],
  );

  const appliedModularSuggestionKeysSet = useMemo(
    () => new Set(appliedModularSuggestionKeys),
    [appliedModularSuggestionKeys],
  );

  const dismissedModularSuggestionKeysSet = useMemo(
    () => new Set(dismissedModularSuggestionKeys),
    [dismissedModularSuggestionKeys],
  );

  const hasVisibleSuggestions = visibleSuggestions.length > 0;

  const dismissedRiskIdsRef = useRef(dismissedRiskIds);
  useLayoutEffect(() => {
    dismissedRiskIdsRef.current = dismissedRiskIds;
  }, [dismissedRiskIds]);

  const mergeIncomingSuggestions = useCallback((incoming: DetailedRisk[]) => {
    setSuggestions((current) =>
      mergeAiRiskSuggestions({
        existing: current,
        incoming,
        dismissedRiskIds: dismissedRiskIdsRef.current,
      }),
    );
  }, []);

  const mergeIncomingExistingRiskReviews = useCallback(
    (incoming: ExistingRiskReview[]) => {
      setExistingRiskReviews((current) =>
        mergeExistingRiskReviews({
          existing: current,
          incoming,
        }),
      );
      setHasAnalyzed(true);
    },
    [],
  );

  const markAnalyzed = useCallback(() => {
    setHasAnalyzed(true);
  }, []);

  /**
   * Keep session-only badges aligned with GSE truth.
   * Removed GSE risks must not keep "Adicionado nesta sessão".
   * Reviews for deleted risks are dropped from session state.
   */
  const reconcileWithExistingRiskIds = useCallback(
    (existingRiskIds: Set<string>) => {
      setAddedRiskIds((current) => {
        const next = current.filter((id) => existingRiskIds.has(id));
        if (
          next.length === current.length &&
          next.every((id, index) => id === current[index])
        ) {
          return current;
        }
        return next;
      });

      setExistingRiskReviews((current) => {
        const next = current.filter((review) =>
          existingRiskIds.has(review.riskId),
        );
        if (next.length === current.length) return current;
        return next;
      });
    },
    [],
  );

  const markRiskAdded = useCallback((riskId: string) => {
    setAddedRiskIds((current) =>
      current.includes(riskId) ? current : [...current, riskId],
    );
  }, []);

  const markModularSuggestionApplied = useCallback((key: string) => {
    setAppliedModularSuggestionKeys((current) =>
      current.includes(key) ? current : [...current, key],
    );
  }, []);

  const dismissModularSuggestion = useCallback((key: string) => {
    setDismissedModularSuggestionKeys((current) =>
      current.includes(key) ? current : [...current, key],
    );
    setExistingRiskReviews((current) => removeModularSuggestion(current, key));
  }, []);

  const dismissSuggestion = useCallback((riskId: string) => {
    setDismissedRiskIds((current) =>
      current.includes(riskId) ? current : [...current, riskId],
    );
    setExpandedSuggestionIds((current) =>
      current.filter((id) => id !== riskId),
    );
  }, []);

  const setSuggestionExpanded = useCallback(
    (riskId: string, isExpanded: boolean) => {
      setExpandedSuggestionIds((current) => {
        if (isExpanded) {
          return current.includes(riskId) ? current : [...current, riskId];
        }
        return current.filter((id) => id !== riskId);
      });
    },
    [],
  );

  const expandAllSuggestions = useCallback((riskIds: string[]) => {
    setExpandedSuggestionIds((current) => {
      const next = new Set(current);
      riskIds.forEach((id) => next.add(id));
      return Array.from(next);
    });
  }, []);

  const collapseAllSuggestions = useCallback((riskIds?: string[]) => {
    if (!riskIds) {
      setExpandedSuggestionIds([]);
      return;
    }
    const idsToCollapse = new Set(riskIds);
    setExpandedSuggestionIds((current) =>
      current.filter((id) => !idsToCollapse.has(id)),
    );
  }, []);

  const clearSessionState = useCallback(() => {
    const emptyState = createEmptyState();
    setSuggestions(emptyState.suggestions);
    setExistingRiskReviews(emptyState.existingRiskReviews);
    setAddedRiskIds(emptyState.addedRiskIds);
    setDismissedRiskIds(emptyState.dismissedRiskIds);
    setModifiedRisks(emptyState.modifiedRisks);
    setUserGuidance(emptyState.userGuidance);
    setTemporaryDocumentSource(emptyState.temporaryDocumentSource);
    setExpandedSuggestionIds(emptyState.expandedSuggestionIds);
    setAppliedModularSuggestionKeys(emptyState.appliedModularSuggestionKeys);
    setDismissedModularSuggestionKeys(
      emptyState.dismissedModularSuggestionKeys,
    );
    setHasAnalyzed(emptyState.hasAnalyzed);
    if (occurrenceSession)
      occurrenceSession.controller.savePending(
        occurrenceSession.identity,
        createEmptyState(),
      );
    else clearAiRiskAnalysisSession(sessionKey);
  }, [sessionKey, occurrenceSession]);

  return {
    persistence: {
      ...persistence,
      enabled: !!remotePath,
      retry: retryPersistence,
      reload: reloadPersistence,
      blocking:
        !!remotePath &&
        (persistence.status === 'loading' || loadedPath !== remotePath),
    },
    suggestions,
    existingRiskReviews,
    visibleSuggestions,
    addedRiskIds,
    addedRiskIdsSet,
    dismissedRiskIds,
    modifiedRisks,
    setModifiedRisks,
    userGuidance,
    setUserGuidance,
    temporaryDocumentSource,
    setTemporaryDocumentSource,
    expandedSuggestionIds,
    expandedSuggestionIdsSet,
    appliedModularSuggestionKeys,
    appliedModularSuggestionKeysSet,
    dismissedModularSuggestionKeysSet,
    hasVisibleSuggestions,
    hasAnalyzed,
    mergeIncomingSuggestions,
    mergeIncomingExistingRiskReviews,
    markAnalyzed,
    reconcileWithExistingRiskIds,
    markRiskAdded,
    markModularSuggestionApplied,
    dismissModularSuggestion,
    dismissSuggestion,
    setSuggestionExpanded,
    expandAllSuggestions,
    collapseAllSuggestions,
    clearSessionState,
    sessionKey,
  };
};

export type CharacterizationAiRiskAnalysisState = ReturnType<
  typeof useCharacterizationAiRiskAnalysisState
>;
