import { Box } from '@mui/material';
import { RISK_AREA_NAV_ITEMS as tabs } from 'core/constants/risk-area-navigation.constants';
import { useRouter } from 'next/router';
import {
  CharacterizationSubTabEnum,
  parseCharacterizationActiveTab,
} from 'core/constants/characterization-navigation.constants';
import { RiskCompanyTable } from 'components/organisms/tables/RiskCompanyTable/RiskCompanyTable';
import { RiskPrioritizationTabContent } from '@v2/pages/companies/risk-prioritization/RiskPrioritizationTabContent';
import { RiskInventoryTabContent } from '@v2/pages/companies/risk-inventory/RiskInventoryTabContent';
import { RiskToolByEntityTabContent } from 'pages/dashboard/empresas/[companyId]/novo/[stage]/components/CharacterizationStage/RiskToolByEntityTabContent';
import { RiskImportTabs } from './RiskImportTabs';

export function RiskAreaTabs({
  workspaceId,
  queryEnabled,
  isAllEstablishments,
}: {
  workspaceId?: string;
  queryEnabled: boolean;
  isAllEstablishments: boolean;
}) {
  const router = useRouter();
  const active = parseCharacterizationActiveTab(router.query.active);
  const value = tabs.some((tab) => tab.value === active)
    ? active
    : CharacterizationSubTabEnum.RISKS;
  return (
    <Box>
      {tabs.map((tab) => (
        <Box
          key={tab.value}
          role="region"
          id={`risk-area-panel-${tab.value}`}
          aria-label={tab.label}
          hidden={value !== tab.value}
        >
          {tab.value === CharacterizationSubTabEnum.RISKS &&
            value === tab.value && (
              <RiskCompanyTable
                riskTypeAppearance="glass"
                workspaceId={workspaceId}
                queryEnabled={queryEnabled}
                companyFlowSticky
                enableSectorRiskPresenceMap
                openRiskToolByRiskV2
                isAllEstablishments={isAllEstablishments}
              />
            )}
          {tab.value === CharacterizationSubTabEnum.RISK_IMPORT && (
            <RiskImportTabs
              workspaceId={workspaceId}
              queryEnabled={queryEnabled}
            />
          )}
          {tab.value === CharacterizationSubTabEnum.ENTITY_RISKS &&
            value === tab.value && <RiskToolByEntityTabContent />}
          {tab.value === CharacterizationSubTabEnum.PRIORITIZATION &&
            value === tab.value && (
              <RiskPrioritizationTabContent
                workspaceId={workspaceId}
                queryEnabled={queryEnabled}
              />
            )}
          {tab.value === CharacterizationSubTabEnum.RISK_INVENTORY &&
            value === tab.value && (
              <RiskInventoryTabContent
                workspaceId={workspaceId}
                queryEnabled={queryEnabled}
              />
            )}
        </Box>
      ))}
    </Box>
  );
}
