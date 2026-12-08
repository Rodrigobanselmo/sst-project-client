import { api } from 'core/services/apiClient';
import type {
  AiRiskAnalysisSessionKeyParams,
  AiRiskAnalysisSessionSnapshot,
} from '../../utils/ai-risk-analysis-session-storage.util';
export type DurableSnapshot = Omit<
  AiRiskAnalysisSessionSnapshot,
  'temporaryDocumentSource'
>;
export type RiskAiStateRead = {
  revision: number;
  snapshot: DurableSnapshot | null;
  updatedAt: string | null;
};
export function riskAiStatePath(
  params: AiRiskAnalysisSessionKeyParams,
): string | null {
  if (
    params.sessionNamespace ||
    params.hierarchyId ||
    !params.companyId ||
    !params.workspaceId ||
    !params.riskGroupId
  )
    return null;
  const entityId = params.gseId || params.characterizationId;
  if (!entityId) return null;
  const parts = [
    'v2',
    'companies',
    params.companyId,
    'workspaces',
    params.workspaceId,
    params.gseId ? 'homogeneous-groups' : 'characterizations',
    entityId,
    'ai-risk-state',
    params.riskGroupId,
  ];
  return '/' + parts.map(encodeURIComponent).join('/');
}
export function durableSnapshot(
  snapshot: AiRiskAnalysisSessionSnapshot,
): DurableSnapshot {
  const { temporaryDocumentSource: _temporary, ...state } = snapshot;
  return { ...state, expandedSuggestionIds: [] };
}
const pendingWrites = new Map<
  string,
  Promise<{ revision: number; updatedAt: string }>
>();
export async function readRiskAiState(path: string): Promise<RiskAiStateRead> {
  // A view opened during a save must not hydrate an older server revision.
  while (pendingWrites.has(path)) {
    const pending = pendingWrites.get(path)!;
    try {
      await pending;
    } catch {
      break;
    }
  }
  return (await api.get(path)).data;
}
export async function writeRiskAiState(
  path: string,
  expectedRevision: number,
  snapshot: DurableSnapshot,
): Promise<{ revision: number; updatedAt: string }> {
  const request = api
    .put(path, { expectedRevision, snapshot })
    .then((response) => response.data);
  const tracked: Promise<{ revision: number; updatedAt: string }> =
    request.finally(() => {
      if (pendingWrites.get(path) === tracked) pendingWrites.delete(path);
    });
  pendingWrites.set(path, tracked);
  return tracked;
}
