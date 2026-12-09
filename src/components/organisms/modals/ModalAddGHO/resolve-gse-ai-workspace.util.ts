/** A persisted review belongs to one linked establishment, never a joined ID list. */
export function resolveGseAiWorkspaceId(
  linkedWorkspaceIds: string[],
  selectedWorkspaceId?: string,
): string | undefined {
  const linked = [...new Set(linkedWorkspaceIds.filter(Boolean))];
  if (selectedWorkspaceId) {
    return linked.includes(selectedWorkspaceId)
      ? selectedWorkspaceId
      : undefined;
  }
  return linked.length === 1 ? linked[0] : undefined;
}
