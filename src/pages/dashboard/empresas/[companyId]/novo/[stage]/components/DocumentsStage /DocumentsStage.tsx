import dynamic from 'next/dynamic';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Tooltip } from '@mui/material';
import type { MouseEventHandler } from 'react';

import { Box, BoxProps } from '@mui/material';
import STableTitle from 'components/atoms/STable/components/STableTitle';
import SWizardBox from 'components/atoms/SWizardBox';
import { ModalAddDocPCMSOVersion } from 'components/organisms/modals/ModalAddDocVersion/main/ModalAddDocPCMSOVersion';
import { ModalAddDocPGRVersion } from 'components/organisms/modals/ModalAddDocVersion/main/ModalAddDocPGRVersion';
import { ModalAddDocPERICULOSIDADEVersion } from 'components/organisms/modals/ModalAddDocVersion/main/ModalAddDocPERICULOSIDADEVersion';
import { ModalAddDocLTCATVersion } from 'components/organisms/modals/ModalAddDocVersion/main/ModalAddDocLTCATVersion';
import { ModalAddDocINSALUBRIDADEVersion } from 'components/organisms/modals/ModalAddDocVersion/main/ModalAddDocINSALUBRIDADEVersion';
import { ModalAddDocFRPSVersion } from 'components/organisms/modals/ModalAddDocVersion/main/ModalAddDocFRPSVersion';
import { DocTable } from 'components/organisms/tables/DocTable';
import { WorkspaceTable } from 'components/organisms/tables/WorkspaceTable';
import { SSkeleton } from '@v2/components/atoms/SSkeleton/SDivider';
import { useFetchBrowseAllWorkspaces } from '@v2/services/enterprise/workspace/browse-all-workspaces/hooks/useFetchBrowseAllWorkspaces';
import { useRouter } from 'next/router';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { useEffect, useMemo } from 'react';

import SDocumentVersionIcon from 'assets/icons/SDocumentVersionIcon';

import { IUseCompanyStep } from 'core/hooks/action-steps/useCompanyStep';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';
import {
  enrichPickableWorkspaces,
  pickDefaultWorkspace,
} from 'core/utils/helpers/pick-default-workspace.util';

const OsDocumentPreview = dynamic(
  () =>
    import('components/organisms/osDocument/OsDocumentPreview').then(
      (m) => m.OsDocumentPreview,
    ),
  { ssr: false },
);

export interface ICompanyStage extends Partial<BoxProps>, IUseCompanyStep {}

export const DocumentsStage = ({
  company,
  isLoading,
  documentsModelsStepMemo,
  query,
  ...props
}: ICompanyStage) => {
  const router = useRouter();
  const requestedPage = Number(router.query.active ?? 0);
  const activePage =
    Number.isInteger(requestedPage) && requestedPage >= 0 && requestedPage <= 6
      ? requestedPage
      : 0;
  const companyId = router.query.companyId as string;
  const { workspaceId: tabWorkspaceId, setWorkspaceId } = useTabWorkspaceId();

  const { workspaces, isLoadingAllWorkspaces } = useFetchBrowseAllWorkspaces({
    companyId: companyId || '',
  });

  const defaultWorkspaceId = useMemo(() => {
    const pickable = enrichPickableWorkspaces(
      workspaces?.results,
      company?.workspace,
    );
    return pickDefaultWorkspace(pickable);
  }, [company?.workspace, workspaces?.results]);

  useEffect(() => {
    if (
      isLoadingAllWorkspaces ||
      isLoading ||
      !defaultWorkspaceId ||
      tabWorkspaceId
    ) {
      return;
    }

    setWorkspaceId(defaultWorkspaceId);
  }, [
    defaultWorkspaceId,
    isLoading,
    isLoadingAllWorkspaces,
    setWorkspaceId,
    tabWorkspaceId,
  ]);

  const selectedWorkspaceName = useMemo(() => {
    if (!tabWorkspaceId) return undefined;
    return workspaces?.results?.find(
      (workspace) => workspace.id === tabWorkspaceId,
    )?.name;
  }, [tabWorkspaceId, workspaces?.results]);

  const editModelsToolbarAction =
    documentsModelsStepMemo.length > 0
      ? documentsModelsStepMemo.map((actionProps) => {
          const ActionIcon = actionProps.icon;
          return (
            <Tooltip
              key={actionProps.text}
              title={actionProps.tooltipText || ''}
            >
              <span>
                <SActionButton
                  appearance="command"
                  startIcon={<ActionIcon />}
                  disabled={actionProps.disabled}
                  loading={actionProps.loading}
                  onClick={
                    actionProps.onClick as unknown as MouseEventHandler<HTMLButtonElement>
                  }
                >
                  {actionProps.text}
                </SActionButton>
              </span>
            </Tooltip>
          );
        })
      : undefined;

  if (activePage === 6)
    return (
      <Box {...props} sx={{ pt: 8 }}>
        <OsDocumentPreview key={companyId} companyId={companyId} />
      </Box>
    );

  return (
    <Box
      {...props}
      sx={[
        { mt: 0, pt: 8 },
        ...(props.sx ? (Array.isArray(props.sx) ? props.sx : [props.sx]) : []),
      ]}
    >
      {isLoadingAllWorkspaces && <SSkeleton height={280} />}
      {!isLoadingAllWorkspaces && !workspaces?.results?.length && (
        <Box mb={2} mt={1} color="text.secondary" fontSize={13}>
          Cadastre um estabelecimento antes.
        </Box>
      )}
      {!isLoadingAllWorkspaces &&
        !!workspaces?.results?.length &&
        !tabWorkspaceId && (
          <Box mb={2} mt={1} color="text.secondary" fontSize={13}>
            Selecione um estabelecimento no header para carregar os documentos.
          </Box>
        )}

      {!isLoadingAllWorkspaces && !!tabWorkspaceId && (
        <Box>
          {activePage === 0 && (
            <>
              {' '}
              <DocTable
                workspaceId={tabWorkspaceId}
                workspaceName={selectedWorkspaceName}
                type={DocumentTypeEnum.PGR}
                query={{
                  type: DocumentTypeEnum.PGR,
                  workspaceId: tabWorkspaceId,
                }}
                companyFlowSticky
                toolbarBeforeReload={editModelsToolbarAction}
              />
              <ModalAddDocPGRVersion />{' '}
            </>
          )}
          {activePage === 1 && (
            <>
              {' '}
              <DocTable
                workspaceId={tabWorkspaceId}
                workspaceName={selectedWorkspaceName}
                type={DocumentTypeEnum.PCSMO}
                query={{
                  type: DocumentTypeEnum.PCSMO,
                  workspaceId: tabWorkspaceId,
                }}
                companyFlowSticky
                toolbarBeforeReload={editModelsToolbarAction}
              />
              <ModalAddDocPCMSOVersion />{' '}
            </>
          )}
          {activePage === 2 && (
            <>
              {' '}
              <DocTable
                workspaceId={tabWorkspaceId}
                workspaceName={selectedWorkspaceName}
                type={DocumentTypeEnum.PERICULOSIDADE}
                query={{
                  type: DocumentTypeEnum.PERICULOSIDADE,
                  workspaceId: tabWorkspaceId,
                }}
                companyFlowSticky
                toolbarBeforeReload={editModelsToolbarAction}
              />
              <ModalAddDocPERICULOSIDADEVersion />{' '}
            </>
          )}
          {activePage === 3 && (
            <>
              {' '}
              <DocTable
                workspaceId={tabWorkspaceId}
                workspaceName={selectedWorkspaceName}
                type={DocumentTypeEnum.INSALUBRIDADE}
                query={{
                  type: DocumentTypeEnum.INSALUBRIDADE,
                  workspaceId: tabWorkspaceId,
                }}
                companyFlowSticky
                toolbarBeforeReload={editModelsToolbarAction}
              />
              <ModalAddDocINSALUBRIDADEVersion />{' '}
            </>
          )}
          {activePage === 4 && (
            <>
              {' '}
              <DocTable
                workspaceId={tabWorkspaceId}
                workspaceName={selectedWorkspaceName}
                type={DocumentTypeEnum.LTCAT}
                query={{
                  type: DocumentTypeEnum.LTCAT,
                  workspaceId: tabWorkspaceId,
                }}
                companyFlowSticky
                toolbarBeforeReload={editModelsToolbarAction}
              />
              <ModalAddDocLTCATVersion />{' '}
            </>
          )}
          {activePage === 5 && (
            <>
              {' '}
              <DocTable
                workspaceId={tabWorkspaceId}
                workspaceName={selectedWorkspaceName}
                type={DocumentTypeEnum.FRPS}
                query={{
                  type: DocumentTypeEnum.FRPS,
                  workspaceId: tabWorkspaceId,
                }}
                companyFlowSticky
                toolbarBeforeReload={editModelsToolbarAction}
              />
              <ModalAddDocFRPSVersion />{' '}
            </>
          )}
        </Box>
      )}
    </Box>
  );
};
