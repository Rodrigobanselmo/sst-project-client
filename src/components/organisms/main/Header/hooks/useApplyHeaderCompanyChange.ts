import { initialDocPgrSelectState } from 'components/organisms/modals/ModalSelectDocPgr';
import { useRouter } from 'next/router';
import { useCallback, useRef } from 'react';
import { buildHeaderScopeRoute } from 'core/utils/header-scope-navigation';

import { ModalEnum } from 'core/enums/modal.enums';
import { useAuth } from 'core/contexts/AuthContext';
import { useModal } from 'core/hooks/useModal';
import { ICompany, IWorkspace } from 'core/interfaces/api/ICompany';
import { IRiskGroupData } from 'core/interfaces/api/IRiskData';

import { RoutesParamsEnum } from '../Location/hooks/useLocation';

/**
 * Navegação ao trocar empresa pelo header (substitui o fluxo do modal de empresa).
 * Mantém o modal de PGR quando a rota exige escolha de documento.
 */
export function useApplyHeaderCompanyChange() {
  const { query, pathname, push, asPath } = useRouter();
  const { onStackOpenModal } = useModal();
  const { refreshUser } = useAuth();
  const selectionVersion = useRef(0);
  const refreshQueue = useRef<Promise<void>>(Promise.resolve());

  const applyCompanyChange = useCallback(
    async (
      selectedCompany: ICompany,
      options?: {
        queryOverrides?: Record<string, string | string[] | undefined>;
      },
    ) => {
      const selection = ++selectionVersion.current;
      const includeCompany = pathname.includes(RoutesParamsEnum.COMPANY);
      if (!includeCompany) return;

      const includeWorkspace = pathname.includes(RoutesParamsEnum.WORKSPACE);
      const includeDoc =
        pathname.includes(RoutesParamsEnum.DOCUMENTS) || query.riskGroupId;

      const previousCompanyId = query.companyId as string | undefined;
      const isChangingCompany =
        !!previousCompanyId && selectedCompany.id !== previousCompanyId;

      if (isChangingCompany) {
        const pending = refreshQueue.current
          .catch(() => undefined)
          .then(async () => {
            if (selection !== selectionVersion.current) return;
            await refreshUser(selectedCompany.id);
          });
        refreshQueue.current = pending;
        await pending;
        if (selection !== selectionVersion.current) return;
      }

      const onChangeRoute = ({
        company,
        workspace,
        doc,
      }: {
        company: ICompany;
        workspace?: IWorkspace;
        doc?: IRiskGroupData;
      }) => {
        if (selection !== selectionVersion.current) return;
        void push(
          buildHeaderScopeRoute({
            pathname,
            asPath,
            query,
            companyId: company.id,
            workspaceId: workspace?.id,
            documentId: doc?.id,
            queryOverrides: options?.queryOverrides,
          }),
        );
      };

      if (includeWorkspace) {
        const sortedWs = [...(selectedCompany.workspace ?? [])].sort((a, b) =>
          a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }),
        );
        const firstWs = sortedWs[0];

        if (firstWs) {
          if (includeDoc) {
            onStackOpenModal(ModalEnum.DOC_PGR_SELECT, {
              multiple: false,
              companyId: selectedCompany.id,
              onSelect: (rgd: IRiskGroupData | IRiskGroupData[]) => {
                const doc = Array.isArray(rgd) ? rgd[0] : rgd;
                onChangeRoute({
                  company: selectedCompany,
                  workspace: firstWs,
                  doc,
                });
              },
            } as Partial<typeof initialDocPgrSelectState>);
          } else {
            onChangeRoute({ company: selectedCompany, workspace: firstWs });
          }
        } else {
          onChangeRoute({ company: selectedCompany, workspace: undefined });
        }
      } else if (includeDoc) {
        onStackOpenModal(ModalEnum.DOC_PGR_SELECT, {
          multiple: false,
          companyId: selectedCompany.id,
          onSelect: (rgd: IRiskGroupData | IRiskGroupData[]) => {
            const doc = Array.isArray(rgd) ? rgd[0] : rgd;
            onChangeRoute({ company: selectedCompany, doc });
          },
        } as Partial<typeof initialDocPgrSelectState>);
      } else {
        onChangeRoute({ company: selectedCompany });
      }
    },
    [asPath, onStackOpenModal, pathname, push, query, refreshUser],
  );

  return { applyCompanyChange };
}
