export type NavigationContext = {
  companyId?: string;
  workspaceId?: string;
};

/** Keep navigation scope, without copying page filters or record identifiers. */
export function preserveNavigationContext(
  href: string,
  context: NavigationContext,
) {
  if (!/^\/dashboard(?:[/?#]|$)/.test(href)) return href;
  const [beforeHash, ...hashParts] = href.split('#');
  const [pathname, search = ''] = beforeHash.split('?');
  const query = new URLSearchParams(search);
  const pathCompany = pathname.match(
    /^\/dashboard\/(?:empresas|clinicas|equipe)\/([^/]+)/,
  )?.[1];
  const destinationCompany =
    pathCompany || query.get('companyId') || context.companyId;
  // A destination's company is authoritative. Never attach another company's workspace.
  const sameCompany =
    !!destinationCompany && destinationCompany === context.companyId;
  if (pathCompany) query.delete('companyId');
  else if (destinationCompany) query.set('companyId', destinationCompany);
  const pathWorkspace = pathname.match(
    /^\/dashboard\/empresas\/[^/]+\/([0-9a-f]{8}-[0-9a-f-]{27,})(?:\/|$)/i,
  )?.[1];
  if (pathWorkspace) {
    // Legacy record routes already identify their establishment in the path.
    query.delete('tabWorkspaceId');
  } else if (
    sameCompany &&
    context.workspaceId &&
    !query.has('tabWorkspaceId') &&
    !query.has('tabWorkspaceIds')
  ) {
    query.set('tabWorkspaceId', context.workspaceId);
  }
  const nextSearch = query.toString();
  return `${pathname}${nextSearch ? `?${nextSearch}` : ''}${hashParts.length ? `#${hashParts.join('#')}` : ''}`;
}
