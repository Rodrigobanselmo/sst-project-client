import { SummaryDisclosure } from './SummaryDisclosure';
import { CompanyRegistrationSummary } from './CompanyRegistrationSummary';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Box, BoxProps } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { SCompanyPermissions } from 'components/molecules/SCompanyPermissions/SCompanyPermissions';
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
      <CompanyRegistrationSummary company={props.company} />
      <Box sx={{ mt: 16, mb: 16 }}>
        <SummaryDisclosure title="Gestão da Empresa">
          <SFlex
            mt={0.75}
            gap={COMPANY_FLOW_COMPACT_SHORTCUTS_FLEX_GAP}
            flexWrap="wrap"
          >
            {companyStepMemo
              .filter((action) => action.text !== 'Cargos e Setores')
              .map((actionProps) => {
                const ActionIcon = actionProps.icon;
                return (
                  <SActionButton
                    appearance="command"
                    key={actionProps.text}
                    disabled={actionProps.disabled}
                    loading={actionProps.loading}
                    onClick={
                      actionProps.onClick as unknown as React.MouseEventHandler<HTMLButtonElement>
                    }
                    startIcon={<ActionIcon />}
                    size="small"
                    sx={{
                      whiteSpace: 'nowrap',
                      fontSize: 12,
                      px: 4,
                      '& .MuiButton-startIcon': { mr: 2 },
                      '& .MuiButton-startIcon > *': { fontSize: 18 },
                    }}
                  >
                    {actionProps.text}
                  </SActionButton>
                );
              })}
          </SFlex>
        </SummaryDisclosure>
        {isMaster && (
          <Box component="section" sx={{ mt: 16 }}>
            <SummaryDisclosure title="Permissões de uso">
              <SCompanyPermissions mt={1} ml={0} mb={1} />
            </SummaryDisclosure>
          </Box>
        )}
      </Box>

      <WorkspaceTable hideModal stickyHeader />
    </Box>
  );
};
