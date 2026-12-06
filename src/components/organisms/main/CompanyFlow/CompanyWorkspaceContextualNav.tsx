import { useAccess } from 'core/hooks/useAccess';
import { PermissionEnum } from 'project/enum/permission.enum';
import {
  ESOCIAL_PORTFOLIO_PATHNAME,
  getEsocialPageNavItems,
  getEsocialEventNavItems,
} from 'core/constants/esocial-navigation.constants';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import {
  getDocumentsSubareaNavItems,
  getDocumentsStagePath,
} from 'core/constants/company-breadcrumb.constants';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import { GridNavigationSelector } from './GridNavigationSelector';
import { CharacterizationAreaSelector } from './CharacterizationAreaSelector';
import { useRouter } from 'next/router';
import { Box } from '@mui/material';
import AppsRounded from '@mui/icons-material/AppsRounded';
import BusinessRounded from '@mui/icons-material/BusinessRounded';
import PeopleOutlineRounded from '@mui/icons-material/PeopleOutlineRounded';
import LayersOutlined from '@mui/icons-material/LayersOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined';
import EventBusyOutlined from '@mui/icons-material/EventBusyOutlined';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import {
  getCompanySettingsNavItems,
  getCompanyWorkspaceContextualNavItems,
  resolveCompanyWorkspaceContextualActiveId,
  type CompanyWorkspaceContextualNavId,
} from 'core/constants/company-primary-navigation.constants';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';

const areaIcons: Record<CompanyWorkspaceContextualNavId, typeof AppsRounded> = {
  'company-home': AppsRounded,
  'company-data': BusinessRounded,
  employees: PeopleOutlineRounded,
  characterization: LayersOutlined,
  programs: DescriptionOutlined,
  'ho-monitoring': MonitorHeartOutlined,
  'document-archive': FolderOutlined,
  'action-plan': AssignmentTurnedInOutlined,
  absenteeism: EventBusyOutlined,
  forms: AssignmentOutlined,
  'communication-channels': ForumOutlined,
  cat: AssignmentOutlined,
  esocial: FactCheckOutlined,
};
export function CompanyWorkspaceContextualNav({
  companyId,
}: {
  companyId?: string;
}) {
  const router = useRouter();
  const { isValidPermissions } = useAccess();
  const { workspaceId: tabWorkspaceId } = useTabWorkspaceId();
  const effectiveCompanyId =
    companyId || (router.query.companyId as string | undefined) || '';
  if (!effectiveCompanyId) return null;
  const items = getCompanyWorkspaceContextualNavItems({
    companyId: effectiveCompanyId,
    tabWorkspaceId: tabWorkspaceId || undefined,
  });
  const activeId = resolveCompanyWorkspaceContextualActiveId({
    pathname: router.pathname,
    asPath: router.asPath,
    companyId: effectiveCompanyId,
    stage: typeof router.query.stage === 'string' ? router.query.stage : null,
  });
  const areaSelector = (
    <GridNavigationSelector
      id="company-area"
      title="Recursos do sistema"
      activeId={activeId}
      presentation={
        activeId === 'characterization' ||
        activeId === 'programs' ||
        activeId === 'ho-monitoring' ||
        activeId === 'action-plan' ||
        activeId === 'absenteeism' ||
        activeId === 'forms' ||
        activeId === 'esocial'
          ? 'node'
          : 'popover'
      }
      items={items.map((item) => ({ ...item, icon: areaIcons[item.id] }))}
    />
  );
  if (activeId === 'company-data') {
    return (
      <Box
        component="nav"
        aria-label="Níveis de navegação da empresa"
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 6,
          width: '100%',
          py: 3,
        }}
      >
        {areaSelector}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            pl: 8,
            borderLeft: '1px solid',
            borderColor: 'primary.main',
          }}
        >
          <Box sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}>
            Páginas de Cadastro e configurações
          </Box>
          <GridNavigationSelector
            id="company-settings-page"
            title="Páginas de Cadastro e configurações"
            presentation="cards"
            activeId={
              router.pathname.endsWith('/alertas') ? 'alerts' : 'settings'
            }
            items={getCompanySettingsNavItems(effectiveCompanyId)
              .filter(
                (item) =>
                  item.id !== 'alerts' ||
                  isValidPermissions([PermissionEnum.ALERT]),
              )
              .map((item) => ({ ...item, icon: BusinessRounded }))}
          />
        </Box>
      </Box>
    );
  }
  if (activeId === 'esocial') {
    const portfolio = router.pathname === ESOCIAL_PORTFOLIO_PATHNAME;
    const connector = (
      <Box
        aria-hidden
        sx={{
          width: { xs: 12, sm: 28 },
          height: '1px',
          bgcolor: 'primary.main',
          flexShrink: 0,
        }}
      />
    );
    return (
      <Box
        component="nav"
        aria-label="Níveis de navegação da empresa"
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: { xs: 'wrap', lg: 'nowrap' },
          gap: { xs: 1, sm: 2 },
          width: '100%',
          minWidth: 0,
          py: 3,
        }}
      >
        {areaSelector}
        {connector}
        <GridNavigationSelector
          id="esocial-page"
          title="Seções de eSocial"
          presentation="node"
          activeId={portfolio ? 'portfolio' : 'company'}
          items={getEsocialPageNavItems(effectiveCompanyId).map((item) => ({
            ...item,
            icon: FactCheckOutlined,
          }))}
        />
        {!portfolio && (
          <Box
            sx={{
              flex: { xs: '1 1 100%', lg: '1 1 0' },
              minWidth: 0,
              ml: { xs: 0, lg: 8 },
              pl: 8,
              borderLeft: '1px solid',
              borderColor: 'primary.main',
            }}
          >
            <Box sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}>
              Páginas de Acompanhamento da empresa
            </Box>
            <GridNavigationSelector
              id="esocial-event"
              title="Páginas de Acompanhamento da empresa"
              presentation="cards"
              activeId={String(router.query.event || '')}
              items={getEsocialEventNavItems(effectiveCompanyId).map(
                (item) => ({ ...item, icon: FactCheckOutlined }),
              )}
            />
          </Box>
        )}
      </Box>
    );
  }
  if (activeId === 'ho-monitoring') {
    const href = `/dashboard/empresas/${effectiveCompanyId}/monitoramento-ho${tabWorkspaceId ? `?tabWorkspaceId=${encodeURIComponent(tabWorkspaceId)}` : ''}`;
    return (
      <Box
        component="nav"
        aria-label="Níveis de navegação da empresa"
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 6,
          width: '100%',
          py: 3,
        }}
      >
        {areaSelector}
        <Box
          sx={{
            minWidth: 0,
            pl: 8,
            borderLeft: '1px solid',
            borderColor: 'primary.main',
          }}
        >
          <Box sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}>
            Páginas de Monitoramento de HO
          </Box>
          <GridNavigationSelector
            id="ho-monitoring-page"
            title="Páginas de Monitoramento de HO"
            presentation="cards"
            activeId="campaigns"
            items={[
              {
                id: 'campaigns',
                label: 'Campanhas',
                icon: MonitorHeartOutlined,
                href,
                shallow: true,
              },
            ]}
          />
        </Box>
      </Box>
    );
  }
  if (activeId === 'programs') {
    const pages = getDocumentsSubareaNavItems();
    const requested = Number(router.query.active ?? 0);
    const active = pages.some((page) => page.active === requested)
      ? requested
      : 0;
    return (
      <Box
        component="nav"
        aria-label="Níveis de navegação da empresa"
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: { xs: 'wrap', lg: 'nowrap' },
          gap: 6,
          width: '100%',
          minWidth: 0,
          py: 3,
        }}
      >
        {areaSelector}
        <Box
          sx={{
            flex: { xs: '1 1 100%', lg: '1 1 0' },
            minWidth: 0,
            pl: 8,
            borderLeft: '1px solid',
            borderColor: 'primary.main',
          }}
        >
          <Box sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}>
            Páginas de Programas e Laudos
          </Box>
          <GridNavigationSelector
            id="programs-page"
            title="Páginas de Programas e Laudos"
            presentation="cards"
            activeId={String(active)}
            items={pages.map((page) => ({
              id: String(page.active),
              label: page.label,
              icon: DescriptionOutlined,
              href: getDocumentsStagePath(
                effectiveCompanyId,
                page.active,
                tabWorkspaceId || undefined,
              ),
              shallow: true,
            }))}
          />
        </Box>
      </Box>
    );
  }
  return activeId === 'characterization' ? (
    <CharacterizationAreaSelector
      companyId={effectiveCompanyId}
      root={areaSelector}
    />
  ) : (
    <Box
      sx={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}
    >
      {areaSelector}
    </Box>
  );
}
