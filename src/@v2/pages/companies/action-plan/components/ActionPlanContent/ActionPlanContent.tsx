import { ActionPlanPgrPreview } from '../ActionPlanPgrPreview/ActionPlanPgrPreview';
import { getActionPlanTabIndex } from './action-plan-tab-index';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SSkeleton } from '@v2/components/atoms/SSkeleton/SDivider';
import { SText } from '@v2/components/atoms/SText/SText';
import { useQueryParamsState } from '@v2/hooks/useQueryParamsState';
import { useFetchBrowseAllWorkspaces } from '@v2/services/enterprise/workspace/browse-all-workspaces/hooks/useFetchBrowseAllWorkspaces';
import { ActionPlanInfo } from '@v2/pages/companies/action-plan/components/ActionPlanInfo/ActionPlanInfo';
import { ActionPlanTable } from '@v2/pages/companies/action-plan/components/ActionPlanTable/ActionPlanTable';
import { useEffect, useMemo } from 'react';
import { CommentsTable } from '../CommentsTable/CommentsTable';
import { StackModalViewUsers } from 'components/organisms/modals/ModalPdfView/ModalPdfView';

export const ActionPlanContent = ({ companyId }: { companyId: string }) => {
  const { queryParams, setQueryParams } = useQueryParamsState<{
    tabWorkspaceId?: string;
    tabTableIndex?: number | string;
  }>();

  const workspaceId = queryParams.tabWorkspaceId;
  const tabTableIndex = getActionPlanTabIndex(queryParams.tabTableIndex);
  const { workspaces, isLoadingAllWorkspaces } = useFetchBrowseAllWorkspaces({
    companyId,
  });

  const sortedFirstId = useMemo(() => {
    if (!workspaces?.results?.length) return undefined;
    return [...workspaces.results].sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }),
    )[0]?.id;
  }, [workspaces?.results]);

  useEffect(() => {
    if (!workspaces?.results?.length) return;

    const validWorkspaceIds = new Set(
      workspaces.results.map((workspace) => workspace.id),
    );

    if (workspaceId && !validWorkspaceIds.has(workspaceId) && sortedFirstId) {
      setQueryParams({ tabWorkspaceId: sortedFirstId }, { reset: false });
      return;
    }

    if (!workspaceId && sortedFirstId) {
      setQueryParams({ tabWorkspaceId: sortedFirstId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortedFirstId, workspaceId, workspaces?.results]);

  if (isLoadingAllWorkspaces) return <SSkeleton height={500} />;

  if (!workspaces?.results?.length) {
    return (
      <SFlex
        flex={1}
        center
        py={8}
        bgcolor="background.paper"
        borderRadius="24px"
      >
        <SText>Cadastre um estabelecimento antes</SText>
      </SFlex>
    );
  }

  return (
    <>
      {/* -//! remove need to change to new format, refactor users table */}
      <StackModalViewUsers />
      {/* -//! remove */}
      {workspaceId && tabTableIndex !== 3 && (
        <ActionPlanInfo
          mb={[14]}
          companyId={companyId}
          workspaceId={workspaceId}
        />
      )}
      {workspaceId &&
        (tabTableIndex === 3 ? (
          <ActionPlanPgrPreview
            companyId={companyId}
            workspaceId={workspaceId}
          />
        ) : tabTableIndex === 2 ? (
          <CommentsTable companyId={companyId} workspaceId={workspaceId} />
        ) : (
          <ActionPlanTable
            companyId={companyId}
            workspaceId={workspaceId}
            showViewToggle={false}
          />
        ))}
    </>
  );
};
