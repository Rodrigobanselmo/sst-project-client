import { RiskAreaTabs } from '@v2/pages/companies/risk-import/RiskAreaTabs';
import { Box, BoxProps } from '@mui/material';
import { CharacterizationEnvironmentsTabContent } from '@v2/pages/companies/characterizations/components/CharacterizationEnvironmentsTabContent/CharacterizationEnvironmentsTabContent';
import { ExamsRiskTable } from 'components/organisms/tables/ExamsRiskTable/ExamsRiskTable';
import { ExamsRiskTableList } from 'components/organisms/tables/ExamsRiskTable/ExamsRiskTableList';
import { GhoGseTabContent } from 'components/organisms/modals/ModalAddGHO';
import { ProtocolsRiskTable } from 'components/organisms/tables/ProtocolsRiskTable/ProtocolsRiskTable';
import { useMemo } from 'react';

import {
  CharacterizationSubTabEnum,
  parseCharacterizationActiveTab,
} from 'core/constants/characterization-navigation.constants';
import { IUseCompanyStep } from 'core/hooks/action-steps/useCompanyStep';
import { useEnsureCharacterizationTabWorkspace } from 'core/hooks/useEnsureCharacterizationTabWorkspace';
import { useCharacterizationInlineEditorOptional } from 'pages/dashboard/empresas/[companyId]/novo/[stage]/context/CharacterizationInlineEditorContext';

const formatEstablishmentLabel = (
  workspace?: {
    name?: string | null;
    abbreviation?: string | null;
  } | null,
) => {
  if (!workspace?.name?.trim()) return null;
  const name = workspace.name.trim();
  const abbreviation = workspace.abbreviation?.trim();
  return abbreviation ? `${name} — ${abbreviation}` : name;
};

function CharacterizationSubTabPanel(props: {
  tab: CharacterizationSubTabEnum;
  workspaceId?: string;
  isWorkspaceFilterReady: boolean;
  workspaceLabel: string | null;
  isAllEstablishments: boolean;
}) {
  switch (props.tab) {
    case CharacterizationSubTabEnum.ENTITY_RISKS:
    case CharacterizationSubTabEnum.RISK_IMPORT:
    case CharacterizationSubTabEnum.PRIORITIZATION:
    case CharacterizationSubTabEnum.RISK_INVENTORY:
    case CharacterizationSubTabEnum.RISKS:
      return (
        <RiskAreaTabs
          workspaceId={props.workspaceId}
          queryEnabled={props.isWorkspaceFilterReady}
          isAllEstablishments={props.isAllEstablishments}
        />
      );
    case CharacterizationSubTabEnum.GSE:
      return (
        <GhoGseTabContent
          workspaceId={props.workspaceId}
          companyFlowSticky
          companyFlowBelowTabs
        />
      );
    case CharacterizationSubTabEnum.ENVIRONMENTS:
      return (
        <CharacterizationEnvironmentsTabContent
          key={props.workspaceId || 'no-workspace'}
          companyFlowSticky
          companyFlowBelowTabs
        />
      );
    case CharacterizationSubTabEnum.EXAMS:
      return (
        <>
          <ExamsRiskTable
            companyFlowSticky
            companyFlowBelowTabs
            enableBulkActions
            showPcmsoStatus
            workspaceId={props.workspaceId}
            workspaceLabel={props.workspaceLabel}
            isAllEstablishments={props.isAllEstablishments}
          />
          <ExamsRiskTableList companyFlowSticky companyFlowBelowTabs />
        </>
      );
    case CharacterizationSubTabEnum.PROTOCOLS:
      return <ProtocolsRiskTable companyFlowSticky companyFlowBelowTabs />;
    default: {
      const _exhaustive: never = props.tab;
      return _exhaustive;
    }
  }
}

export interface ICompanyStage extends Partial<BoxProps>, IUseCompanyStep {}

export const CharacterizationStage = ({
  query,
  sx,
  company,
  ...props
}: ICompanyStage) => {
  // Hierarchy + GHO/all are loaded on demand by RiskTool (Vínculo, GSE editor,
  // Elementos > Fatores). Prefetching here blocked the default Riscos tab.
  const companyId = (query?.companyId as string | undefined) || company?.id;
  const { workspaceId, isWorkspaceFilterReady, isAllEstablishments } =
    useEnsureCharacterizationTabWorkspace({
      companyId,
      companyWorkspaces: company?.workspace,
      enabled: true,
    });

  const workspaceLabel = useMemo(() => {
    if (!workspaceId) return null;
    const fromCompany = company?.workspace?.find(
      (workspace) => workspace.id === workspaceId,
    );
    return formatEstablishmentLabel(fromCompany);
  }, [company?.workspace, workspaceId]);

  const activeTab = parseCharacterizationActiveTab(query?.active);
  const inlineEditor = useCharacterizationInlineEditorOptional();
  const isInlineCharacterizationEdit = inlineEditor?.isInlineEditOpen ?? false;

  return (
    <Box
      {...props}
      data-navigation-page-content="true"
      sx={{
        ...(isInlineCharacterizationEdit && {
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
          mt: 0,
        }),
        ...(Array.isArray(sx) ? Object.assign({}, ...sx) : sx),
      }}
    >
      <CharacterizationSubTabPanel
        key={`${companyId}:${activeTab}`}
        tab={activeTab}
        workspaceId={workspaceId}
        isWorkspaceFilterReady={isWorkspaceFilterReady}
        workspaceLabel={workspaceLabel}
        isAllEstablishments={isAllEstablishments}
      />
    </Box>
  );
};
