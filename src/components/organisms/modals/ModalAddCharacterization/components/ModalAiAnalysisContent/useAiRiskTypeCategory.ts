import { useCallback, useMemo } from 'react';
import { useQueryAllRisk } from 'core/services/hooks/queries/useQueryRiskAll';
import { riskGroupCategory } from './risk-group-category.util';

/** Resolve subtypes from the catalog, rather than inferring them from AI prose. */
export function useAiRiskTypeCategory() {
  const { data: catalog } = useQueryAllRisk();
  const byId = useMemo(
    () => new Map((catalog || []).map((risk) => [risk.id, risk])),
    [catalog],
  );
  return useCallback(
    (suggestion: { id: string; type: string }) => {
      const risk = byId.get(suggestion.id);
      return riskGroupCategory(risk?.type || suggestion.type, risk?.subTypes);
    },
    [byId],
  );
}
