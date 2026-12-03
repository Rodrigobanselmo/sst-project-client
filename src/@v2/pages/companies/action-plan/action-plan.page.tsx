import { SPageHeader } from '@v2/components/molecules/SPageHeader/SPageHeader';
import { useRouter } from 'next/router';
import { ActionPlanContent } from './components/ActionPlanContent/ActionPlanContent';
import { SContainer } from '@v2/components/atoms/SContainer/SContainer';
import { SHeader } from '@v2/components/atoms/SHeader/SHeader';
import { Box } from '@mui/material';
import { CompanyWorkspaceContextualNav } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNav';
import { GridNavigationSelector } from 'components/organisms/main/CompanyFlow/GridNavigationSelector';
import ViewListOutlined from '@mui/icons-material/ViewListOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import { getActionPlanTabIndex } from './components/ActionPlanContent/action-plan-tab-index';

export const ActionPlanPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;

  const activeTab = getActionPlanTabIndex(router.query.tabTableIndex);
  const workspaceId =
    typeof router.query.tabWorkspaceId === 'string'
      ? router.query.tabWorkspaceId
      : undefined;
  const sectionHref = (tab: number) => {
    const query = new URLSearchParams({
      tabTableIndex: String(tab),
      ...(workspaceId ? { tabWorkspaceId: workspaceId } : {}),
    });
    return `/dashboard/empresas/${companyId}/plano-de-acao?${query.toString()}`;
  };

  return (
    <>
      <SHeader title={'Plano de Ação'} />
      <SContainer>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 6,
            mb: 1.5,
          }}
        >
          <CompanyWorkspaceContextualNav companyId={companyId} />
          <GridNavigationSelector
            id="action-plan-section"
            title="Seções do Plano de Ação"
            activeId={String(activeTab)}
            items={[
              {
                id: '1',
                label: 'Visão geral',
                href: sectionHref(1),
                icon: ViewListOutlined,
                shallow: true,
              },
              {
                id: '2',
                label: 'Revisão e aprovação',
                href: sectionHref(2),
                icon: FactCheckOutlined,
                shallow: true,
              },
            ]}
          />
        </Box>
        <SPageHeader mb={8} title="Plano de Ação" />
        <ActionPlanContent companyId={companyId} />
      </SContainer>
    </>
  );
};
