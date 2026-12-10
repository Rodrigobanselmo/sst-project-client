import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Tooltip } from '@mui/material';
import type { MouseEventHandler } from 'react';

import { Box, BoxProps } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import STableTitle from 'components/atoms/STable/components/STableTitle';
import SText from 'components/atoms/SText';
import SWizardBox from 'components/atoms/SWizardBox';
import {
  COMPANY_FLOW_COMPACT_SHORTCUTS_FLEX_GAP,
  COMPANY_HOME_CARDS_GRID_GAP,
} from 'components/organisms/main/CompanyFlow/company-flow-compact-shortcuts.styles';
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

export interface ICompanyStage extends Partial<BoxProps>, IUseCompanyStep {}

export const DocumentsStage = ({
  company,
  isLoading,
  documentsStepMemo,
  documentsModelsStepMemo,
  query,
  ...props
}: ICompanyStage) => {
  const router = useRouter();
  const requestedPage = Number(router.query.active ?? 0);
  const activePage =
    Number.isInteger(requestedPage) && requestedPage >= 0 && requestedPage <= 5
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

  return (
    <Box
      {...props}
      sx={[
        { mt: 0, pt: 8 },
        ...(props.sx ? (Array.isArray(props.sx) ? props.sx : [props.sx]) : []),
      ]}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          alignItems: 'start',
          gap: COMPANY_HOME_CARDS_GRID_GAP,
          mt: 0,
          mb: 18,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box component="section">
          <SFlex
            align="center"
            gap={COMPANY_FLOW_COMPACT_SHORTCUTS_FLEX_GAP}
            flexWrap="wrap"
          >
            <SText fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
              Controle de Vencimento:
            </SText>
            {documentsStepMemo.map((actionProps) => {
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
            })}
          </SFlex>
        </Box>
        <Box component="section">
          <SFlex
            align="center"
            gap={COMPANY_FLOW_COMPACT_SHORTCUTS_FLEX_GAP}
            flexWrap="wrap"
          >
            <SText fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
              Modelos:
            </SText>
            {documentsModelsStepMemo.map((actionProps) => {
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
            })}
          </SFlex>
        </Box>
      </Box>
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
              />
              <ModalAddDocFRPSVersion />{' '}
            </>
          )}
        </Box>
      )}
    </Box>
  );
};
