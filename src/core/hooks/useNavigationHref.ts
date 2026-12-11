import { useCallback } from 'react';
import { useGetCompanyId } from './useGetCompanyId';
import { useTabWorkspaceId } from './useTabWorkspaceId';
import { preserveNavigationContext } from 'core/utils/navigation-context';

export function useNavigationHref(companyOverride?: string) {
  const { companyId } = useGetCompanyId();
  const { workspaceId } = useTabWorkspaceId();
  const effectiveCompanyId = companyOverride || companyId;
  return useCallback(
    (href: string) =>
      preserveNavigationContext(href, {
        companyId: effectiveCompanyId,
        workspaceId,
      }),
    [effectiveCompanyId, workspaceId],
  );
}
