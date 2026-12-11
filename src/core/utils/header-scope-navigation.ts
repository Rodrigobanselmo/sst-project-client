import type { ParsedUrlQuery } from 'querystring';

const workspaceKeys = [
  'tabWorkspaceId',
  'tabWorkspaceIds',
  'tabWorkspaceGroupId',
  'workspaceId',
];
const recordKeys = [
  'riskGroupId',
  'docId',
  'matrixId',
  'versionId',
  'characterizationId',
  'id',
  'employeeId',
  'riskId',
];
const navigableParams = new Set([
  'stage',
  'formTab',
  'absenteeismsTab',
  'characterization',
  'event',
  'filter',
]);

export function selectHeaderWorkspace(
  query: ParsedUrlQuery,
  workspaceId?: string,
): ParsedUrlQuery {
  const next = { ...query };
  for (const key of workspaceKeys) delete next[key];
  for (const key of recordKeys) delete next[key];
  if (workspaceId) next.tabWorkspaceId = workspaceId;
  return next;
}

export function getHeaderWorkspaceId(pathname: string, query: ParsedUrlQuery) {
  const tab =
    typeof query.tabWorkspaceId === 'string' ? query.tabWorkspaceId : undefined;
  const route =
    typeof query.workspaceId === 'string' ? query.workspaceId : undefined;
  return (
    (pathname.includes('[workspaceId]') ? route || tab : tab || route) ||
    undefined
  );
}

/** Rebase a header selection without reusing records from the previous scope. */
export function buildHeaderScopeRoute({
  pathname,
  asPath,
  query,
  companyId,
  workspaceId,
  documentId,
  queryOverrides = {},
}: {
  pathname: string;
  asPath: string;
  query: ParsedUrlQuery;
  companyId: string;
  workspaceId?: string;
  documentId?: string;
  queryOverrides?: Record<string, string | string[] | undefined>;
}) {
  const changingCompany = companyId !== query.companyId;
  const currentWorkspace = query.workspaceId || query.tabWorkspaceId;
  const changingWorkspace =
    workspaceId !== undefined && workspaceId !== currentWorkspace;
  const scopeChanged = changingCompany || changingWorkspace;
  const search = new URLSearchParams(asPath.split('?')[1]?.split('#')[0] ?? '');
  if (scopeChanged) {
    for (const key of [
      ...workspaceKeys,
      ...recordKeys,
      'companyId',
      'homeScope',
      'businessGroupId',
    ])
      search.delete(key);
  }
  const prefix = `/dashboard/empresas/${encodeURIComponent(companyId)}`;
  let route = pathname;
  // An element belongs to its company and establishment. Open the corresponding list.
  if (
    scopeChanged &&
    pathname.includes('[workspaceId]') &&
    pathname.includes('[riskGroupId]') &&
    (!workspaceId || !documentId)
  ) {
    route = `${prefix}/plano-de-acao`;
  } else if (
    scopeChanged &&
    pathname.includes('[workspaceId]') &&
    (pathname.includes('[characterizationId]') || !workspaceId)
  ) {
    route = `${prefix}/novo/sst`;
    search.set('active', '1');
  } else if (
    scopeChanged &&
    pathname.includes('/seus_documentos/') &&
    !documentId
  ) {
    route = `${prefix}/documentos`;
  } else {
    const parts: string[] = [];
    for (const segment of pathname.split('/').filter(Boolean)) {
      const match = segment.match(/^\[\[?((?:\.\.\.)?\w+)\]\]?$/);
      if (!match) {
        parts.push(segment);
        continue;
      }
      const key = match[1].replace(/^\.\.\./, '');
      const value =
        key === 'companyId'
          ? companyId
          : key === 'workspaceId'
            ? workspaceId
            : (key === 'docId' || key === 'riskGroupId') && documentId
              ? documentId
              : !scopeChanged || navigableParams.has(key)
                ? query[key]
                : undefined;
      if (value == null || value === '') break;
      parts.push(
        ...(Array.isArray(value) ? value : [value]).map(encodeURIComponent),
      );
    }
    route = `/${parts.join('/')}`;
  }
  if (workspaceId && !route.includes(`/${encodeURIComponent(workspaceId)}/`))
    search.set('tabWorkspaceId', workspaceId);
  if (documentId && !route.includes(`/${encodeURIComponent(documentId)}`))
    search.set('riskGroupId', documentId);
  for (const [key, value] of Object.entries(queryOverrides)) {
    search.delete(key);
    for (const entry of Array.isArray(value) ? value : value ? [value] : [])
      search.append(key, entry);
  }
  return `${route}${search.size ? `?${search}` : ''}`;
}
