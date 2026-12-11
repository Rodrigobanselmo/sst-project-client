import {
  getHeaderWorkspaceId,
  selectHeaderWorkspace,
} from 'core/utils/header-scope-navigation';

import { useRouter } from 'next/router';
import { useCallback, useMemo } from 'react';

/** Estabelecimento opcional no header (`tabWorkspaceId`). Vazio = toda a empresa. */
export function useTabWorkspaceId() {
  const router = useRouter();
  const workspaceId = useMemo(
    () => getHeaderWorkspaceId(router.pathname, router.query),
    [router.pathname, router.query],
  );

  const setWorkspaceId = useCallback(
    (id: string | undefined) => {
      if (router.pathname.includes('[workspaceId]') && !id) return;
      const nextQuery = selectHeaderWorkspace(router.query, id);
      if (router.pathname.includes('[workspaceId]')) {
        nextQuery.workspaceId = id;
        delete nextQuery.tabWorkspaceId;
      }

      void router.replace(
        { pathname: router.pathname, query: nextQuery },
        undefined,
        { shallow: true },
      );
    },
    [router],
  );

  return { workspaceId, setWorkspaceId, hasWorkspaceSelected: !!workspaceId };
}
