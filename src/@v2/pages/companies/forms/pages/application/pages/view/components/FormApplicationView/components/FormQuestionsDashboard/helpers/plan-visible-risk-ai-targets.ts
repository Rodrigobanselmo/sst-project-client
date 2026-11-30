export type VisibleRiskAiCandidate = {
  hierarchyId: string;
  level?: number;
  allowed: boolean;
  eligible: boolean;
  processing: boolean;
  groupId?: string;
};

/** Plans only the caller's already filtered sector list; never expands its scope. */
export function planVisibleRiskAiTargets(candidates: VisibleRiskAiCandidate[]) {
  const targets = new Map<string, string[]>();
  const deniedLevels = new Set<number>();
  let protectedCount = 0;
  let processingCount = 0;
  for (const candidate of candidates) {
    if (!candidate.allowed) {
      if (candidate.level) deniedLevels.add(candidate.level);
      continue;
    }
    if (!candidate.eligible) { protectedCount++; continue; }
    if (candidate.processing) { processingCount++; continue; }
    const key = candidate.groupId ? `group:${candidate.groupId}` : `sector:${candidate.hierarchyId}`;
    const ids = targets.get(key) ?? [];
    if (!ids.includes(candidate.hierarchyId)) ids.push(candidate.hierarchyId);
    targets.set(key, ids);
  }
  return { targets: [...targets.values()], deniedLevels: [...deniedLevels].sort(), protectedCount, processingCount };
}
