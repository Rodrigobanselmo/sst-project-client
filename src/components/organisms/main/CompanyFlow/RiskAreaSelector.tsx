import { useContext } from 'react';
import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';
import { navigationBranchLineSx } from 'components/organisms/main/CompanyFlow/navigation-connectors';
import {
  RISK_LINKAGE_VIEWS,
  parseRiskLinkageView,
} from 'core/constants/risk-linkage-navigation.constants';
import { Box } from '@mui/material';
import ViewListOutlined from '@mui/icons-material/ViewListOutlined';
import GridOnOutlined from '@mui/icons-material/GridOnOutlined';
import TableChartOutlined from '@mui/icons-material/TableChartOutlined';
import { getCompanyNavigationColor } from './navigation-colors';
import { useRouter } from 'next/router';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import LowPriorityRounded from '@mui/icons-material/LowPriorityRounded';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import FileUploadOutlined from '@mui/icons-material/FileUploadOutlined';
import { RISK_AREA_NAV_ITEMS } from 'core/constants/risk-area-navigation.constants';
import { parseCharacterizationActiveTab } from 'core/constants/characterization-navigation.constants';
import { GridNavigationSelector } from './GridNavigationSelector';

const icons = [
  DashboardOutlined,
  AccountTreeOutlined,
  LowPriorityRounded,
  FactCheckOutlined,
  FileUploadOutlined,
];

export function RiskAreaSelector({
  companyId,
  inline = false,
  favoriteUserId,
}: {
  companyId: string;
  inline?: boolean;
  favoriteUserId?: number;
}) {
  const compactPreview = useContext(CompactNavigationPreviewContext);
  const router = useRouter();
  const active = parseCharacterizationActiveTab(router.query.active);
  const items = RISK_AREA_NAV_ITEMS.map((item, index) => {
    const query = new URLSearchParams();
    // Retain the current workspace and any page filters when switching risk pages.
    Object.entries(router.query).forEach(([key, value]) => {
      if (key === 'companyId' || key === 'stage' || value == null) return;
      (Array.isArray(value) ? value : [value]).forEach((part) =>
        query.append(key, part),
      );
    });
    query.set('active', String(item.value));
    return {
      id: String(item.value),
      label: item.label,
      href: `/dashboard/empresas/${companyId}/novo/sst?${query}`,
      icon: icons[index],
      shallow: true,
    };
  });
  const views = [
    { id: 'list', label: 'Lista', icon: ViewListOutlined },
    { id: 'presence', label: 'Mapa de Presença', icon: GridOnOutlined },
    { id: 'technical', label: 'Dados Técnicos', icon: TableChartOutlined },
  ];
  const activeView = views.some((v) => v.id === router.query.riskView)
    ? String(router.query.riskView)
    : 'list';
  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      <GridNavigationSelector
        favoriteUserId={favoriteUserId}
        presentation={compactPreview ? 'node' : inline ? 'cards' : 'popover'}
        id="risk-area"
        title="Páginas de Riscos"
        activeId={String(active)}
        items={items}
      />
      {inline && active === 5 && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            ml: compactPreview
              ? '12px'
              : { xs: '12px', md: 'calc(20% + 12px)' },
            minWidth: 0,
          }}
        >
          <Box
            data-navigation-branch-line="true"
            aria-hidden
            sx={{
              ...navigationBranchLineSx,
            }}
          />
          <Box
            data-navigation-branch-content="true"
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
              Visualizações de Vínculo de riscos
            </Box>
            <GridNavigationSelector
              favoriteUserId={favoriteUserId}
              presentation={compactPreview ? 'node' : 'cards'}
              id="risk-linkage-view"
              title="Visualizações de Vínculo de riscos"
              activeId={parseRiskLinkageView(router.query.linkageView)}
              items={RISK_LINKAGE_VIEWS.map((view, index) => {
                const query = new URLSearchParams();
                Object.entries(router.query).forEach(([key, value]) => {
                  if (key === 'companyId' || key === 'stage' || value == null)
                    return;
                  (Array.isArray(value) ? value : [value]).forEach((part) =>
                    query.append(key, part),
                  );
                });
                query.set('active', '5');
                query.set('linkageView', view.id);
                return {
                  ...view,
                  icon: [
                    AccountTreeOutlined,
                    ViewListOutlined,
                    TableChartOutlined,
                  ][index],
                  href: `/dashboard/empresas/${companyId}/novo/sst?${query}`,
                  shallow: true,
                };
              })}
            />
          </Box>
        </Box>
      )}
      {inline && active === 6 && (
        <Box
          sx={{
            display: 'flex',
            minWidth: 0,
            ml: compactPreview
              ? '12px'
              : { xs: '12px', md: 'calc(40% + 12px)' },
          }}
        >
          <Box
            data-navigation-branch-line="true"
            aria-hidden
            sx={{
              width: 20,
              height: 28,
              borderLeft: '1px solid',
              borderBottom: '1px solid',
              borderColor: getCompanyNavigationColor,
              flexShrink: 0,
            }}
          />
          <Box
            data-navigation-branch-content="true"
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
              Visualizações de Priorização
            </Box>
            <GridNavigationSelector
              favoriteUserId={favoriteUserId}
              presentation={compactPreview ? 'node' : 'cards'}
              id="risk-prioritization-view"
              title="Visualizações de Priorização"
              activeId={
                router.query.prioritizationView === 'residual'
                  ? 'residual'
                  : 'real'
              }
              items={[
                { id: 'real', label: 'Risco real' },
                { id: 'residual', label: 'Risco residual' },
              ].map((view) => {
                const query = new URLSearchParams();
                Object.entries(router.query).forEach(([key, value]) => {
                  if (key === 'companyId' || key === 'stage' || value == null)
                    return;
                  (Array.isArray(value) ? value : [value]).forEach((part) =>
                    query.append(key, part),
                  );
                });
                query.set('active', '6');
                query.set('prioritizationView', view.id);
                return {
                  ...view,
                  icon: TableChartOutlined,
                  href: `/dashboard/empresas/${companyId}/novo/sst?${query}`,
                  shallow: true,
                };
              })}
            />
          </Box>
        </Box>
      )}
      {inline && active === 8 && (
        <Box
          sx={{
            display: 'flex',
            minWidth: 0,
            '& nav > div': {
              minWidth: 0,
              gridTemplateColumns: 'minmax(0, 1fr) max-content',
            },
            '& [data-nav-id="frps"]': {
              width: 'max-content',
              whiteSpace: 'nowrap',
              '& span': { whiteSpace: 'nowrap' },
            },
            ml: compactPreview
              ? '12px'
              : { xs: '12px', md: 'calc(80% + 12px)' },
          }}
        >
          <Box
            data-navigation-branch-line="true"
            aria-hidden
            sx={{
              width: 20,
              height: 28,
              borderLeft: '1px solid',
              borderBottom: '1px solid',
              borderColor: getCompanyNavigationColor,
              flexShrink: 0,
            }}
          />
          <Box
            data-navigation-branch-content="true"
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
              Tipos de importação
            </Box>
            <GridNavigationSelector
              favoriteUserId={favoriteUserId}
              presentation={compactPreview ? 'node' : 'cards'}
              id="risk-import-view"
              title="Tipos de importação"
              activeId={router.query.importView === 'frps' ? 'frps' : 'general'}
              items={[
                {
                  id: 'general',
                  label: 'Riscos gerais',
                  description:
                    'Importar estrutura ocupacional e fatores de risco pelo modelo Excel do sistema.',
                },
                {
                  id: 'frps',
                  label: 'FRPS',
                  description:
                    'Importar fatores de risco psicossociais de avaliações externas.',
                },
              ].map((view) => {
                const query = new URLSearchParams();
                Object.entries(router.query).forEach(([key, value]) => {
                  if (key === 'companyId' || key === 'stage' || value == null)
                    return;
                  (Array.isArray(value) ? value : [value]).forEach((part) =>
                    query.append(key, part),
                  );
                });
                query.set('active', '8');
                query.set('importView', view.id);
                return {
                  ...view,
                  href: `/dashboard/empresas/${companyId}/novo/sst?${query}`,
                  shallow: true,
                };
              })}
            />
          </Box>
        </Box>
      )}
      {inline && active === 0 && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            ml: { xs: 4, sm: 8 },
            mt: 0,
            minWidth: 0,
          }}
        >
          <Box
            data-navigation-branch-line="true"
            aria-hidden
            sx={{
              ...navigationBranchLineSx,
            }}
          />
          <Box
            data-navigation-branch-content="true"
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
              Visualizações de Visão geral
            </Box>
            <GridNavigationSelector
              favoriteUserId={favoriteUserId}
              presentation={compactPreview ? 'node' : 'cards'}
              id="risk-overview-view"
              title="Visualizações de Visão geral"
              activeId={activeView}
              items={views.map((view) => {
                const query = new URLSearchParams();
                Object.entries(router.query).forEach(([key, value]) => {
                  if (key === 'companyId' || key === 'stage' || value == null)
                    return;
                  (Array.isArray(value) ? value : [value]).forEach((part) =>
                    query.append(key, part),
                  );
                });
                query.set('active', '0');
                query.set('riskView', view.id);
                return {
                  ...view,
                  href: `/dashboard/empresas/${companyId}/novo/sst?${query}`,
                  shallow: true,
                };
              })}
            />
            {activeView === 'technical' && (
              <Box
                sx={{
                  display: 'flex',
                  minWidth: 0,
                  ml: compactPreview
                    ? '12px'
                    : { xs: '12px', md: 'calc(66.6667% + 12px)' },
                  alignItems: 'center',
                  '& nav > div': {
                    minWidth: 0,
                    gridTemplateColumns: {
                      xs: 'minmax(0, 1fr)',
                      xl: 'repeat(2, minmax(0, 1fr))',
                    },
                  },
                  '& nav a': { minHeight: '30px', py: 2, px: 4 },
                  '& nav svg': { fontSize: 14 },
                }}
              >
                <Box
                  data-navigation-branch-line="true"
                  aria-hidden
                  sx={{
                    ...navigationBranchLineSx,
                  }}
                />
                <Box
                  data-navigation-branch-content="true"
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
                    Famílias de Dados Técnicos
                  </Box>
                  <GridNavigationSelector
                    favoriteUserId={favoriteUserId}
                    presentation={compactPreview ? 'node' : 'cards'}
                    id="risk-technical-family"
                    title="Famílias de Dados Técnicos"
                    activeId={
                      router.query.riskFamily === 'other'
                        ? 'other'
                        : 'physical-chemical'
                    }
                    items={[
                      { id: 'physical-chemical', label: 'Físicos e Químicos' },
                      { id: 'other', label: 'Demais Fatores' },
                    ].map((family) => {
                      const query = new URLSearchParams();
                      Object.entries(router.query).forEach(([key, value]) => {
                        if (
                          key === 'companyId' ||
                          key === 'stage' ||
                          value == null
                        )
                          return;
                        (Array.isArray(value) ? value : [value]).forEach(
                          (part) => query.append(key, part),
                        );
                      });
                      query.set('active', '0');
                      query.set('riskView', 'technical');
                      query.set('riskFamily', family.id);
                      return {
                        ...family,
                        icon: TableChartOutlined,
                        href: `/dashboard/empresas/${companyId}/novo/sst?${query}`,
                        shallow: true,
                      };
                    })}
                  />
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
}
