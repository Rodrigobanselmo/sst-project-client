import { useContext } from 'react';
import { Box } from '@mui/material';
import SummarizeOutlined from '@mui/icons-material/SummarizeOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import SpeedOutlined from '@mui/icons-material/SpeedOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import { CompanyWorkspaceContextualNav } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNav';
import { CompactNavigationPreviewContext } from 'components/organisms/main/CompanyFlow/CompactNavigationPreviewContext';
import { GridNavigationSelector } from 'components/organisms/main/CompanyFlow/GridNavigationSelector';
import { NavigationGroupTitle } from 'components/organisms/main/CompanyFlow/NavigationGroupTitle';
import { NavigationLevelLabel } from 'components/organisms/main/CompanyFlow/NavigationLevelLabel';
import { RecordNavigationBranch } from 'components/organisms/main/CompanyFlow/RecordNavigationBranch';
import { ConsolidatedViewTab } from '../consolidated-view-tab.types';

const pages: {
  id: ConsolidatedViewTab;
  label: string;
  icon: typeof SummarizeOutlined;
}[] = [
  { id: 'summary', label: 'Resumo', icon: SummarizeOutlined },
  { id: 'participants', label: 'Participantes', icon: GroupsOutlined },
  { id: 'charts', label: 'Gráficos', icon: BarChartOutlined },
  { id: 'indicators', label: 'Indicadores', icon: SpeedOutlined },
  { id: 'risk-analysis', label: 'Análise de Riscos', icon: FactCheckOutlined },
];

function ConsolidatedPages({
  activeTab,
  onChange,
}: {
  activeTab: ConsolidatedViewTab;
  onChange: (tab: ConsolidatedViewTab) => void;
}) {
  const roulette = useContext(CompactNavigationPreviewContext);
  return (
    <RecordNavigationBranch columns={1} compact>
      <NavigationLevelLabel
        label="Visão consolidada do grupo"
        selected={!roulette}
      />
      <RecordNavigationBranch columns={1} compact>
        <NavigationGroupTitle mb={1}>
          Páginas do consolidado
        </NavigationGroupTitle>
        <GridNavigationSelector
          id="form-consolidated-pages"
          title="Páginas do consolidado"
          presentation={roulette ? 'node' : 'cards'}
          activeId={activeTab}
          items={pages.map((page) => ({
            ...page,
            href: '#',
            onClick: () => onChange(page.id),
          }))}
        />
      </RecordNavigationBranch>
    </RecordNavigationBranch>
  );
}

export function FormConsolidatedNavigation({
  companyId,
  activeTab,
  onChange,
}: {
  companyId: string;
  activeTab: ConsolidatedViewTab;
  onChange: (tab: ConsolidatedViewTab) => void;
}) {
  return (
    <Box
      sx={{
        width: '100%',
        minWidth: 0,
        mb: 4,
        '& [data-navigation-prototype="original"] [data-navigation-level-wrapper="true"]':
          {
            py: 1,
          },
        '& nav[aria-label="Páginas do consolidado"] > div': {
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            md: 'repeat(5, minmax(0, 1fr))',
          },
        },
      }}
    >
      <CompanyWorkspaceContextualNav
        companyId={companyId}
        moduleChildren={
          <ConsolidatedPages activeTab={activeTab} onChange={onChange} />
        }
      />
    </Box>
  );
}
