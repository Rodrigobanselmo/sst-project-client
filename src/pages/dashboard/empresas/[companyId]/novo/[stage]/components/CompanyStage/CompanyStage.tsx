import { CompanyHomeOperationalHeader } from '../CompanyHomeOperationalHeader/CompanyHomeOperationalHeader';
import { Box, BoxProps } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import { SCompanyPermissions } from 'components/molecules/SCompanyPermissions/SCompanyPermissions';
import { CompanyWorkspaceActionButton } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceActionButton';
import { COMPANY_FLOW_COMPACT_SHORTCUTS_FLEX_GAP } from 'components/organisms/main/CompanyFlow/company-flow-compact-shortcuts.styles';
import { WorkspaceTable } from 'components/organisms/tables/WorkspaceTable';

import { IUseCompanyStep } from 'core/hooks/action-steps/useCompanyStep';
import { useAccess } from 'core/hooks/useAccess';

export interface ICompanyStage extends Partial<BoxProps>, IUseCompanyStep {}

export const CompanyStage = ({ companyStepMemo, ...props }: ICompanyStage) => {
  const { isMaster } = useAccess();

  return (
    <Box
      {...props}
      sx={[
        { mt: -4 },
        ...(props.sx ? (Array.isArray(props.sx) ? props.sx : [props.sx]) : []),
      ]}
    >
      <Box sx={{ mt: 8, mb: 6 }}>
        <RiskEditorSection title="Gestão da Empresa">
          <SFlex
            mt={0.75}
            gap={COMPANY_FLOW_COMPACT_SHORTCUTS_FLEX_GAP}
            flexWrap="wrap"
          >
            {companyStepMemo.map((actionProps) => (
              <CompanyWorkspaceActionButton
                key={actionProps.text}
                {...actionProps}
              />
            ))}
          </SFlex>
        </RiskEditorSection>
      </Box>

      <Box sx={{ mb: 6 }}>
        <CompanyHomeOperationalHeader
          stepsActionsList={props.stepsActionsList}
        />
      </Box>

      {isMaster && (
        <RiskEditorSection title="Permissões de uso">
          <SCompanyPermissions mt={1} ml={0} mb={1} />
        </RiskEditorSection>
      )}

      <WorkspaceTable hideModal />
    </Box>
  );
};
