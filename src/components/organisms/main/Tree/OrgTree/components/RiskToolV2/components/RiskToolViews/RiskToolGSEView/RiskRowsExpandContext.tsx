import { GeneralInformationActionsProvider } from '../../GeneralInformationActions';
import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useMemo,
  useState,
} from 'react';

type RiskRowsExpandContextValue = {
  isExpanded: (riskRowId: string) => boolean;
  toggle: (riskRowId: string) => void;
  setExpanded: (ids: string[], expanded: boolean) => void;
  setKnownRowIds: (riskRowIds: string[]) => void;
  expandAll: () => void;
  collapseAll: () => void;
  allExpanded: boolean;
  allCollapsed: boolean;
  hasRows: boolean;
};

const RiskRowsExpandContext = createContext<RiskRowsExpandContextValue | null>(
  null,
);

/**
 * Default: todos recolhidos (visão gerencial).
 * `expandedIds` guarda apenas os que o usuário expandiu.
 * Troca de lista de riscos (ex.: outra entidade) zera o estado.
 */
export function RiskRowsExpandProvider({
  children,
  initialExpandedRowId,
}: {
  children: React.ReactNode;
  initialExpandedRowId?: string;
}) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [knownRowIds, setKnownRowIdsState] = useState<string[]>([]);

  const knownRowIdsRef = useRef<string[]>([]);
  const setKnownRowIds = useCallback(
    (riskRowIds: string[]) => {
      const previous = knownRowIdsRef.current;
      if (
        previous.length === riskRowIds.length &&
        previous.every((id, index) => id === riskRowIds[index])
      )
        return;
      knownRowIdsRef.current = riskRowIds;
      setKnownRowIdsState(riskRowIds);
      setExpandedIds(
        new Set(
          initialExpandedRowId && riskRowIds.includes(initialExpandedRowId)
            ? [initialExpandedRowId]
            : [],
        ),
      );
    },
    [initialExpandedRowId],
  );

  const isExpanded = useCallback(
    (riskRowId: string) => expandedIds.has(riskRowId),
    [expandedIds],
  );

  const toggle = useCallback((riskRowId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(riskRowId)) next.delete(riskRowId);
      else next.add(riskRowId);
      return next;
    });
  }, []);

  const setExpanded = useCallback((ids: string[], expanded: boolean) => {
    setExpandedIds((previous) => {
      const next = new Set(previous);
      ids.forEach((id) => (expanded ? next.add(id) : next.delete(id)));
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    setExpandedIds(new Set(knownRowIds));
  }, [knownRowIds]);

  const collapseAll = useCallback(() => {
    setExpandedIds(new Set());
  }, []);

  const allExpanded =
    knownRowIds.length > 0 && knownRowIds.every((id) => expandedIds.has(id));

  const allCollapsed =
    knownRowIds.length === 0 || knownRowIds.every((id) => !expandedIds.has(id));

  const value = useMemo(
    () => ({
      isExpanded,
      toggle,
      setExpanded,
      setKnownRowIds,
      expandAll,
      collapseAll,
      allExpanded,
      allCollapsed,
      hasRows: knownRowIds.length > 0,
    }),
    [
      allCollapsed,
      allExpanded,
      collapseAll,
      expandAll,
      isExpanded,
      knownRowIds.length,
      setKnownRowIds,
      setExpanded,
      toggle,
    ],
  );

  return (
    <GeneralInformationActionsProvider>
      <RiskRowsExpandContext.Provider value={value}>
        {children}
      </RiskRowsExpandContext.Provider>
    </GeneralInformationActionsProvider>
  );
}

export function useRiskRowsExpand() {
  const ctx = useContext(RiskRowsExpandContext);
  if (!ctx) {
    throw new Error(
      'useRiskRowsExpand must be used within RiskRowsExpandProvider',
    );
  }
  return ctx;
}

export function useRiskRowsExpandOptional() {
  return useContext(RiskRowsExpandContext);
}
