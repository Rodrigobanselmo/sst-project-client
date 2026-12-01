/** Only a loaded, unambiguous establishment can be selected automatically. */
export function singleWorkspaceIdToSelect(params: {
  workspaceIds: readonly string[];
  selectedWorkspaceId?: string;
  isLoading: boolean;
}): string | undefined {
  if (params.isLoading || params.selectedWorkspaceId) return undefined;
  return params.workspaceIds.length === 1 ? params.workspaceIds[0] : undefined;
}
