import { navigationBranchLineSx } from 'components/organisms/main/CompanyFlow/navigation-connectors';
import { navigationLineSx } from 'components/organisms/main/CompanyFlow/navigation-connectors';
import { useRouter } from 'next/router';
import { ActionPlanContent } from './components/ActionPlanContent/ActionPlanContent';
import { SContainer } from '@v2/components/atoms/SContainer/SContainer';
import { SHeader } from '@v2/components/atoms/SHeader/SHeader';
import { Box } from '@mui/material';
import { CompanyWorkspaceContextualNav } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNav';
import { GridNavigationSelector } from 'components/organisms/main/CompanyFlow/GridNavigationSelector';
import TableChartOutlined from '@mui/icons-material/TableChartOutlined';
import ViewListOutlined from '@mui/icons-material/ViewListOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import { getCompanyNavigationColor } from 'components/organisms/main/CompanyFlow/navigation-colors';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import { getActionPlanTabIndex } from './components/ActionPlanContent/action-plan-tab-index';

export const ActionPlanPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;

  const activeTab = getActionPlanTabIndex(router.query.tabTableIndex);
  const sectionHref = (tab: number) => {
    const query = new URLSearchParams();
    Object.entries(router.query).forEach(([key, value]) => {
      if (key === 'companyId' || value == null) return;
      (Array.isArray(value) ? value : [value]).forEach((part) =>
        query.append(key, part),
      );
    });
    query.set('tabTableIndex', String(tab));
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
            mb: 12,
          }}
        >
          <CompanyWorkspaceContextualNav companyId={companyId}>
            <Box
              data-navigation-legacy-continuation="true"
              sx={{
                flex: { xs: '1 1 100%', md: '1 1 0' },
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                '&::before': {
                  content: '""',
                  ...navigationLineSx,
                },
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Box
                  data-navigation-redundant-title="true"
                  sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}
                >
                  Páginas de Plano de Ação
                </Box>
                <GridNavigationSelector
                  presentation="cards"
                  id="action-plan-section"
                  title="Páginas de Plano de Ação"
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
                      id: '3',
                      label: 'Visualização PGR',
                      href: sectionHref(3),
                      icon: TableChartOutlined,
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
                {activeTab === 1 && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      ml: '12px',
                      minWidth: 0,
                    }}
                  >
                    <Box
                      aria-hidden
                      sx={{
                        ...navigationBranchLineSx,
                      }}
                    />
                    <Box
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        mt: 6,
                        pl: 6,
                        borderLeft: '1px solid',
                        borderColor: getCompanyNavigationColor,
                      }}
                    >
                      <Box
                        data-navigation-redundant-title="true"
                        sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}
                      >
                        Páginas de Visão geral
                      </Box>
                      <GridNavigationSelector
                        presentation="cards"
                        id="action-plan-overview"
                        title="Páginas de Visão geral"
                        activeId={
                          router.query.view === 'grouped' ? 'grouped' : 'links'
                        }
                        items={[
                          {
                            id: 'links',
                            label: 'Vínculos',
                            icon: AccountTreeOutlined,
                          },
                          {
                            id: 'grouped',
                            label: 'Ações',
                            icon: ViewListOutlined,
                          },
                        ].map((item) => {
                          const url = new URL(
                            sectionHref(1),
                            'http://localhost',
                          );
                          url.searchParams.set('view', item.id);
                          url.searchParams.set('page', '1');
                          url.searchParams.delete('operationalGrouping');
                          return {
                            ...item,
                            href: url.pathname + url.search,
                            shallow: true,
                          };
                        })}
                      />
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          </CompanyWorkspaceContextualNav>
        </Box>
        <ActionPlanContent companyId={companyId} />
      </SContainer>
    </>
  );
};
