import { CompanyRegistrationSummary } from './CompanyRegistrationSummary';
import { useState } from 'react';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Box, BoxProps } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import { SCompanyPermissions } from 'components/molecules/SCompanyPermissions/SCompanyPermissions';
import { COMPANY_FLOW_COMPACT_SHORTCUTS_FLEX_GAP } from 'components/organisms/main/CompanyFlow/company-flow-compact-shortcuts.styles';
import { WorkspaceTable } from 'components/organisms/tables/WorkspaceTable';

import { IUseCompanyStep } from 'core/hooks/action-steps/useCompanyStep';
import { useAccess } from 'core/hooks/useAccess';

export interface ICompanyStage extends Partial<BoxProps>, IUseCompanyStep {}

export const CompanyStage = ({ companyStepMemo, ...props }: ICompanyStage) => {
  const { isMaster } = useAccess();
  const [managementExpanded, setManagementExpanded] = useState(false);

  return (
    <Box
      {...props}
      sx={[
        { mt: -4 },
        ...(props.sx ? (Array.isArray(props.sx) ? props.sx : [props.sx]) : []),
      ]}
    >
      <CompanyRegistrationSummary company={props.company} />
      <Box sx={{ mt: 8, mb: 6 }}>
        <RiskEditorSection
          title="Gestão da Empresa"
          expanded={managementExpanded}
          onExpandedChange={setManagementExpanded}
          toolbar={
            <SFlex
              mt={0.75}
              gap={COMPANY_FLOW_COMPACT_SHORTCUTS_FLEX_GAP}
              flexWrap="wrap"
            >
              {companyStepMemo.map((actionProps) => {
                const isHierarchy = actionProps.text === 'Cargos e Setores';
                const ActionIcon = isHierarchy
                  ? AccountTreeOutlinedIcon
                  : actionProps.icon;
                return (
                  <SActionButton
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
                    {isHierarchy ? (
                      <>
                        Cargos e setores —{' '}
                        <Box component="strong" sx={{ ml: 2, fontWeight: 700 }}>
                          ORGANOGRAMA
                        </Box>
                      </>
                    ) : (
                      actionProps.text
                    )}
                  </SActionButton>
                );
              })}
              {isMaster && !managementExpanded && (
                <SActionButton
                  onClick={() => setManagementExpanded(true)}
                  size="small"
                  sx={{ ml: 'auto', fontSize: 12, px: 4 }}
                >
                  Permissões de uso
                </SActionButton>
              )}
            </SFlex>
          }
        >
          {isMaster && (
            <RiskEditorSection title="Permissões de uso" defaultExpanded>
              <SCompanyPermissions mt={1} ml={0} mb={1} />
            </RiskEditorSection>
          )}
        </RiskEditorSection>
      </Box>

      <WorkspaceTable hideModal stickyHeader />
    </Box>
  );
};
