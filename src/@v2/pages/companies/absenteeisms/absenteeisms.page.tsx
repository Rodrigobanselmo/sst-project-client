import { navigationLineSx } from 'components/organisms/main/CompanyFlow/navigation-connectors';
import { SHeader } from '@v2/components/atoms/SHeader/SHeader';
import { useRouter } from 'next/router';
import { AbsenteeismContent } from './components/AbsenteeismContent/AbsenteeismContent';
import { SContainer } from '@v2/components/atoms/SContainer/SContainer';
import { Box } from '@mui/material';
import { CompanyWorkspaceContextualNav } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNav';
import { GridNavigationSelector } from 'components/organisms/main/CompanyFlow/GridNavigationSelector';
import ViewListOutlined from '@mui/icons-material/ViewListOutlined';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { PermissionEnum } from 'project/enum/permission.enum';

export const AbsenteeismsPage = () => {
  const router = useRouter();
  const companyId = router.query.companyId as string;

  const { isAuthSuccess, isMasterAdmin } = useAuthShow();
  const canViewMetrics =
    isMasterAdmin ||
    isAuthSuccess({ permissions: [PermissionEnum.ABSENTEEISM_METRICS] });
  const metrics = router.query.absenteeismsTab === 'metricas';
  const pageHref = (tab: string) => {
    const query = new URLSearchParams();
    Object.entries(router.query).forEach(([key, value]) => {
      if (key === 'companyId' || key === 'absenteeismsTab' || value == null)
        return;
      (Array.isArray(value) ? value : [value]).forEach((part) =>
        query.append(key, part),
      );
    });
    return `/dashboard/empresas/${companyId}/absenteismo/${tab}${query.size ? `?${query}` : ''}`;
  };
  return (
    <>
      <SHeader title={'Absenteísmo'} />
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
                  Páginas de Absenteísmo
                </Box>
                <GridNavigationSelector
                  presentation="cards"
                  id="absenteeism-pages"
                  title="Páginas de Absenteísmo"
                  activeId={metrics && canViewMetrics ? 'metricas' : 'lista'}
                  items={[
                    {
                      id: 'lista',
                      label: 'Visão geral',
                      href: pageHref('lista'),
                      icon: ViewListOutlined,
                      shallow: false,
                    },
                    ...(canViewMetrics
                      ? [
                          {
                            id: 'metricas',
                            label: 'Métricas',
                            href: pageHref('metricas'),
                            icon: BarChartOutlined,
                            shallow: false,
                          },
                        ]
                      : []),
                  ]}
                />
              </Box>
            </Box>
          </CompanyWorkspaceContextualNav>
        </Box>
        <Box
          sx={{
            '&&&& .MuiPagination-root .MuiPaginationItem-root.MuiButtonBase-root':
              {
                borderRadius: '50%',
                width: 32,
                height: 32,
                minWidth: '32px',
                maxWidth: '32px',
                minHeight: '32px',
                maxHeight: '32px',
                padding: 0,
              },
            '& [data-absenteeism-pagination] button': {
              borderRadius: '50%',
              width: 32,
              height: 32,
              minWidth: 32,
              p: 0,
            },
          }}
        >
          <AbsenteeismContent companyId={companyId} />
        </Box>
      </SContainer>
    </>
  );
};
