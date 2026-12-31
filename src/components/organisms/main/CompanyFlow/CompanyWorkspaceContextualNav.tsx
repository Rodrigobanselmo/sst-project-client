import {
  HO_FIELD_GROUPS,
  HO_FIELD_PHYSICAL_AGENTS,
  readHoFieldPath,
} from 'core/constants/ho-field-navigation';
import { NAVIGATION_MODES_ENABLED } from 'core/constants/navigation-modes';
import { HorizontalNavigationRow } from './HorizontalNavigationRow';
import { getNavigationCategoryOptions } from './navigation-category-options';
import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';
import { navigationBracketPreviewSx } from './navigation-bracket-preview.styles';
import { ReactNode, useContext, useSyncExternalStore } from 'react';
import { NavigationGroupTitle } from './NavigationGroupTitle';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { DocumentModelsNavigation } from 'components/organisms/pgrModelBuilder/DocumentModelsNavigation';
import { isCompanyModelsPathname } from 'core/constants/company-models-navigation.constants';
import { NavigationLevelLabel } from './NavigationLevelLabel';
import {
  getAlertsNavItems,
  resolveAlertsGroup,
} from 'core/constants/alerts-navigation.constants';
import LocalHospitalOutlined from '@mui/icons-material/LocalHospitalOutlined';
import { AlertsGroupTypeEnum } from 'core/constants/maps/alert.map';
import { getCompanyNavigationColor } from './navigation-colors';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import { RoutesEnum } from 'core/enums/routes.enums';
import {
  navigationContinuationSx,
  navigationBranchLineSx,
  navigationLineSx,
} from './navigation-connectors';
import { useMainMenuNavigation } from './hooks/useMainMenuNavigation';
import { useAccess } from 'core/hooks/useAccess';
import { PermissionEnum } from 'project/enum/permission.enum';
import {
  ESOCIAL_PORTFOLIO_PATHNAME,
  getEsocialPageNavItems,
  getEsocialCompanyPath,
  getEsocialEventNavItems,
} from 'core/constants/esocial-navigation.constants';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import {
  getDocumentsSubareaNavItems,
  getDocumentsStagePath,
} from 'core/constants/company-breadcrumb.constants';
import { GridNavigationSelector } from './GridNavigationSelector';
import { CharacterizationAreaSelector } from './CharacterizationAreaSelector';
import { useRouter } from 'next/router';
import { Box, GlobalStyles, Tooltip, Portal } from '@mui/material';
import ViewCarouselOutlined from '@mui/icons-material/ViewCarouselOutlined';
import GridViewOutlined from '@mui/icons-material/GridViewOutlined';
import BusinessRounded from '@mui/icons-material/BusinessRounded';
import InventoryOutlined from '@mui/icons-material/Inventory2Outlined';
import MonitorHeartOutlined from '@mui/icons-material/MonitorHeartOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import {
  getCompanySettingsNavItems,
  getCompanyWorkspaceContextualNavItems,
  COMPANY_WORKSPACE_CONTEXTUAL_NAV_ITEMS,
  resolveCompanyWorkspaceContextualActiveId,
} from 'core/constants/company-primary-navigation.constants';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { useCommercialModuleAccess } from 'core/constants/useCommercialModuleAccess';
import { useAuth } from 'core/contexts/AuthContext';
import { NavigationCatalogueLevels } from './NavigationCatalogueLevels';

function LegacyCompanyWorkspaceContextualNav({
  companyId,
  revealNavigationCenter = false,
  moduleChildren,
}: {
  companyId?: string;
  revealNavigationCenter?: boolean;
  moduleChildren?: ReactNode;
}) {
  const compactPreview = useContext(CompactNavigationPreviewContext);
  const router = useRouter();
  const mainMenu = useMainMenuNavigation();
  const { user } = useAuth();
  const { isValidPermissions } = useAccess();
  const { workspaceId: tabWorkspaceId } = useTabWorkspaceId();
  const effectiveCompanyId =
    companyId || (router.query.companyId as string | undefined) || '';
  const { data: company } = useQueryCompany(effectiveCompanyId || null);
  const { data: moduleAccess } = useCommercialModuleAccess(
    effectiveCompanyId || null,
  );
  if (!effectiveCompanyId) return null;
  const items = getCompanyWorkspaceContextualNavItems({
    companyId: effectiveCompanyId,
    tabWorkspaceId: tabWorkspaceId || undefined,
    permissions: Array.isArray(company?.permissions)
      ? company.permissions
      : undefined,
    moduleAccess,
  });
  const activeId = resolveCompanyWorkspaceContextualActiveId({
    pathname: router.pathname,
    asPath: router.asPath,
    companyId: effectiveCompanyId,
    stage: typeof router.query.stage === 'string' ? router.query.stage : null,
  });
  const currentModuleLabel =
    items.find((item) => item.id === activeId)?.label ??
    (NAVIGATION_MODES_ENABLED
      ? COMPANY_WORKSPACE_CONTEXTUAL_NAV_ITEMS.find(
          (item) => item.id === activeId,
        )?.label
      : undefined);
  const isCompanyModule =
    mainMenu.menuActive?.section === 'companyManagement' ||
    (NAVIGATION_MODES_ENABLED && activeId !== null);
  const showNavigationCenter =
    revealNavigationCenter ||
    (!compactPreview &&
      mainMenu.menuActive?.section === 'technicalRegistrations' &&
      NAVIGATION_MODES_ENABLED);
  const legacyAreaSelector = (
    <Box
      sx={{
        alignSelf: 'flex-start',
        flexShrink: 0,
        mt: activeId === 'characterization' ? 0 : '20px',
        maxWidth: '100%',
      }}
    >
      <GridNavigationSelector
        id="company-area"
        navigationCenter
        favoriteUserId={user?.id}
        favoriteCatalog={mainMenu.favoriteCatalog}
        title="Central de navegação"
        groups={mainMenu.groups}
        captionTrigger={showNavigationCenter}
        triggerLabel={
          showNavigationCenter
            ? 'Central de navegação'
            : (mainMenu.rootLabel ??
              currentModuleLabel ??
              'Recursos da empresa')
        }
        activeId={mainMenu.menuActive?.id ?? null}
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
        items={mainMenu.items}
      />
      {showNavigationCenter && (
        <NavigationLevelLabel
          label={mainMenu.rootLabel ?? 'Cadastros Técnicos'}
        />
      )}
    </Box>
  );
  const compactCharacterization =
    compactPreview && activeId === 'characterization';
  const companyModulePicker = (
    <GridNavigationSelector
      id="company-modules"
      title="Módulos da empresa"
      triggerLabel={
        compactPreview
          ? (currentModuleLabel ?? mainMenu.rootLabel)
          : 'Módulos da empresa'
      }
      presentation="node"
      favoriteUserId={user?.id}
      activeId={
        mainMenu.items.find(
          (item) =>
            item.group === 'companyManagement' &&
            item.label ===
              ((NAVIGATION_MODES_ENABLED ? currentModuleLabel : undefined) ??
                mainMenu.rootLabel),
        )?.id ?? null
      }
      items={mainMenu.items.filter(
        (item) => item.group === 'companyManagement',
      )}
    />
  );
  const categorySelector = (
    <GridNavigationSelector
      id="navigation-category"
      title="Categorias da navegação"
      presentation="node"
      activeId={
        mainMenu.menuActive?.section ??
        (isCompanyModule ? 'companyManagement' : null)
      }
      items={getNavigationCategoryOptions(
        mainMenu.items,
        mainMenu.groups,
        mainMenu.menuActive?.section ??
          (isCompanyModule ? 'companyManagement' : undefined),
      )}
    />
  );
  const companyModuleRoot = (
    <Box
      data-navigation-horizontal-root-container="true"
      sx={{ position: 'relative', flexShrink: 0, maxWidth: '100%' }}
    >
      {!compactPreview && (
        <Box
          data-navigation-center-caption="true"
          sx={{ position: 'absolute', bottom: '100%', left: 0 }}
        >
          <GridNavigationSelector
            id="company-navigation-center"
            title="Central de navegação"
            triggerLabel="Central de navegação"
            captionTrigger
            navigationCenter
            favoriteUserId={user?.id}
            favoriteCatalog={mainMenu.favoriteCatalog}
            groups={mainMenu.groups}
            items={mainMenu.items}
            activeId={mainMenu.menuActive?.id ?? null}
            presentation="node"
          />
        </Box>
      )}
      {compactPreview ? categorySelector : companyModulePicker}
    </Box>
  );
  const areaSelector = isCompanyModule ? (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 2,
        flexShrink: 0,
        maxWidth: '100%',
        ...(moduleChildren ? { width: '100%' } : {}),
        flexWrap: { xs: 'wrap', sm: 'nowrap' },
        mt: activeId === 'characterization' ? 0 : '20px',
      }}
    >
      {companyModuleRoot}
      <Box
        aria-hidden
        sx={{
          ...navigationLineSx,
          mt: 'var(--company-navigation-node-center, 30px)',
        }}
      />
      {moduleChildren ? (
        <Box sx={{ flex: '1 1 auto', minWidth: 0 }}>
          {compactPreview ? (
            companyModulePicker
          ) : (
            <NavigationLevelLabel label={currentModuleLabel ?? 'Formulários'} />
          )}
          {moduleChildren}
        </Box>
      ) : compactPreview ? (
        companyModulePicker
      ) : (
        <NavigationLevelLabel
          label={
            (NAVIGATION_MODES_ENABLED ? currentModuleLabel : undefined) ??
            mainMenu.rootLabel ??
            currentModuleLabel ??
            'Módulos da empresa'
          }
        />
      )}
    </Box>
  ) : compactPreview ? (
    categorySelector
  ) : (
    legacyAreaSelector
  );
  if (activeId === 'forms' && moduleChildren) return areaSelector;
  if (isCompanyModelsPathname(router.pathname) || activeId === 'programs') {
    return (
      <Box
        component="nav"
        aria-label="Níveis de navegação da empresa"
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 4,
          py: 6,
        }}
      >
        {areaSelector}
        <DocumentModelsNavigation companyId={effectiveCompanyId} />
      </Box>
    );
  }

  if (
    activeId === 'company-data' ||
    router.pathname === '/dashboard/empresas/[companyId]/hierarquia'
  ) {
    return (
      <Box
        component="nav"
        aria-label="Níveis de navegação da empresa"
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 6,
          width: '100%',
          py: 3,
        }}
      >
        {areaSelector}
        <Box
          data-navigation-legacy-continuation="true"
          sx={{
            flex: { xs: '1 1 100%', md: '1 1 0' },
            maxWidth: 900,
            minWidth: 0,
            ...navigationContinuationSx,
            '&::before': {
              ...navigationContinuationSx['&::before'],
              top: {
                xs: '20px',
                md: 'var(--company-navigation-settings-center, 50px)',
              },
            },
            '&&&& nav[aria-label="Ações e Estabelecimentos"] > div': {
              gridTemplateColumns: 'minmax(0, 1fr)',
            },
            '& nav[aria-label="Páginas de Gestão da empresa"] > div': {
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                sm: 'repeat(2, minmax(0, 1fr))',
              },
            },
          }}
        >
          <NavigationGroupTitle>
            Páginas de Gestão da empresa
          </NavigationGroupTitle>
          <GridNavigationSelector
            id="company-settings-page"
            title="Páginas de Gestão da empresa"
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
          {router.pathname.endsWith('/alertas') && (
            <Box
              sx={{
                display: 'flex',
                // Alertas is the second card on wider layouts and the second row on mobile.
                ml: { xs: 8, sm: 'calc(33.33% + 12px)' },
                mt: 2,
                '& nav[aria-label="Tipos de alertas"] > div': {
                  minWidth: 0,
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                },
              }}
            >
              <Box aria-hidden sx={navigationBranchLineSx} />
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
                <NavigationGroupTitle>Alertas</NavigationGroupTitle>
                <GridNavigationSelector
                  id="alerts-group"
                  title="Tipos de alertas"
                  presentation="cards"
                  activeId={resolveAlertsGroup(
                    router.query.alertGroup,
                    company.isClinic,
                  )}
                  items={getAlertsNavItems(
                    effectiveCompanyId,
                    company.isClinic,
                    tabWorkspaceId || undefined,
                  ).map((item) => ({
                    ...item,
                    shallow: true,
                    icon:
                      item.id === AlertsGroupTypeEnum.CLINIC
                        ? LocalHospitalOutlined
                        : BusinessRounded,
                  }))}
                />
              </Box>
            </Box>
          )}
          {!router.pathname.endsWith('/alertas') && (
            <Box sx={{ display: 'flex', ml: 8, mt: 2 }}>
              <Box aria-hidden sx={navigationBranchLineSx} />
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
                <NavigationGroupTitle>
                  Ações e Estabelecimentos
                </NavigationGroupTitle>
                <GridNavigationSelector
                  id="company-organogram"
                  title="Ações e Estabelecimentos"
                  presentation="cards"
                  activeId={
                    router.pathname.endsWith('/hierarquia')
                      ? 'organogram'
                      : null
                  }
                  items={[
                    {
                      id: 'organogram',
                      label: 'Organograma',
                      icon: AccountTreeOutlined,
                      href: RoutesEnum.HIERARCHY.replace(
                        ':companyId',
                        effectiveCompanyId,
                      ),
                    },
                  ]}
                />
              </Box>
            </Box>
          )}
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
          ...navigationLineSx,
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
              ...navigationContinuationSx,
            }}
            data-navigation-legacy-continuation="true"
          >
            <NavigationGroupTitle>
              Páginas de Acompanhamento da empresa
            </NavigationGroupTitle>
            <GridNavigationSelector
              id="esocial-event"
              title="Páginas de Acompanhamento da empresa"
              presentation="cards"
              activeId={String(router.query.event || '')}
              items={[
                ...(compactPreview
                  ? [
                      {
                        id: '',
                        label: 'Visão geral',
                        href: getEsocialCompanyPath(effectiveCompanyId),
                      },
                    ]
                  : []),
                ...getEsocialEventNavItems(effectiveCompanyId),
              ].map((item) => ({ ...item, icon: FactCheckOutlined }))}
            />
          </Box>
        )}
      </Box>
    );
  }
  if (activeId === 'ho-monitoring') {
    const root = `/dashboard/empresas/${effectiveCompanyId}/monitoramento-ho`;
    const workspaceQuery = tabWorkspaceId
      ? `?tabWorkspaceId=${encodeURIComponent(tabWorkspaceId)}`
      : '';
    const href = `${root}${workspaceQuery}`;
    const equipment = router.pathname.includes('/equipamentos');
    const inventory = root + '/equipamentos/inventario' + workspaceQuery;
    const isFieldAssessments = router.pathname.includes('/avaliacoes-de-campo');
    const fieldPath = readHoFieldPath(router.query.fieldPath);
    const fieldRoot = `${root}/avaliacoes-de-campo`;
    return (
      <Box
        component="nav"
        aria-label="Níveis de navegação da empresa"
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 6,
          width: '100%',
          py: 3,
        }}
      >
        {areaSelector}
        <Box
          data-navigation-legacy-continuation="true"
          sx={{
            minWidth: 0,
            flex: '1 1 680px',
            mt: 10,
            maxWidth: '100%',
            ...navigationContinuationSx,
            '&::before': {
              ...navigationContinuationSx['&::before'],
              top: 'var(--company-navigation-node-center, 30px)',
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              pointerEvents: 'none',
              left: '26px',
              top: 'var(--company-navigation-node-center, 30px)',
              width: '12px',
              height: { xs: '14px', md: '9px' },
              borderLeft: '1px solid',
              borderBottom: '1px solid',
              borderColor: getCompanyNavigationColor,
            },
          }}
        >
          <NavigationGroupTitle sx={{ lineHeight: '16px' }}>
            Páginas de Monitoramento de HO
          </NavigationGroupTitle>
          <GridNavigationSelector
            id="ho-monitoring-page"
            title="Páginas de Monitoramento de HO"
            presentation="cards"
            activeId={
              equipment
                ? 'equipment'
                : isFieldAssessments
                  ? 'field-assessments'
                  : 'campaigns'
            }
            items={[
              {
                id: 'campaigns',
                label: 'Campanhas',
                icon: MonitorHeartOutlined,
                href,
              },
              {
                id: 'field-assessments',
                label: 'Avaliações de campo',
                icon: FactCheckOutlined,
                href: `${root}/avaliacoes-de-campo${workspaceQuery}`,
              },
              {
                id: 'equipment',
                label: 'Equipamentos',
                icon: InventoryOutlined,
                href: inventory,
              },
            ]}
          />
          {equipment && (
            <Box
              sx={{
                display: 'flex',
                ml: { xs: 8, sm: 'calc(66.67% + 12px)' },
                minWidth: 0,
              }}
            >
              <Box
                data-navigation-branch-line="true"
                aria-hidden
                sx={navigationBranchLineSx}
              />
              <Box
                data-navigation-branch-content="true"
                sx={{
                  flex: 1,
                  minWidth: 0,
                  pl: 6,
                  mt: 6,
                  borderLeft: '1px solid',
                  borderColor: getCompanyNavigationColor,
                }}
              >
                <NavigationGroupTitle>Equipamentos</NavigationGroupTitle>{' '}
                <GridNavigationSelector
                  id="ho-equipment"
                  title="Equipamentos"
                  presentation="cards"
                  activeId="inventory"
                  items={[
                    {
                      id: 'inventory',
                      label: 'Inventário',
                      icon: InventoryOutlined,
                      href: inventory,
                    },
                  ]}
                />
              </Box>
            </Box>
          )}
          {isFieldAssessments && (
            <Box
              sx={{
                display: 'flex',
                ml: { xs: 8, sm: 'calc(33.33% + 12px)' },
                minWidth: 0,
              }}
            >
              <Box
                data-navigation-branch-line="true"
                aria-hidden
                sx={navigationBranchLineSx}
              />
              <Box
                data-navigation-branch-content="true"
                sx={{
                  flex: 1,
                  minWidth: 0,
                  pl: 6,
                  mt: 6,
                  borderLeft: '1px solid',
                  borderColor: getCompanyNavigationColor,
                }}
              >
                <NavigationGroupTitle>Grupos de agentes</NavigationGroupTitle>
                <GridNavigationSelector
                  id="ho-field-groups"
                  title="Grupos de agentes"
                  presentation="cards"
                  activeId={fieldPath.group?.id || null}
                  items={HO_FIELD_GROUPS.map((item) => ({
                    ...item,
                    icon: FactCheckOutlined,
                    href: `${fieldRoot}/${item.id}${workspaceQuery}`,
                  }))}
                />
                {fieldPath.group?.id === 'fisicos' && (
                  <Box
                    sx={{
                      display: 'flex',
                      ml: { xs: 2, sm: 8 },
                      minWidth: 0,
                    }}
                  >
                    <Box
                      data-navigation-branch-line="true"
                      aria-hidden
                      sx={navigationBranchLineSx}
                    />
                    <Box
                      data-navigation-branch-content="true"
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        pl: 6,
                        mt: 6,
                        borderLeft: '1px solid',
                        borderColor: getCompanyNavigationColor,
                        '& [data-compact-navigation-layout="true"]': {
                          minWidth: 0,
                          gridTemplateColumns: {
                            xs: 'minmax(0, 1fr)',
                            sm: 'repeat(3, minmax(0, 1fr))',
                          },
                        },
                      }}
                    >
                      <NavigationGroupTitle>
                        Avaliações de agentes físicos
                      </NavigationGroupTitle>
                      <GridNavigationSelector
                        id="ho-field-physical-agents"
                        title="Avaliações de agentes físicos"
                        presentation="cards"
                        activeId={fieldPath.agent?.id || null}
                        items={HO_FIELD_PHYSICAL_AGENTS.map((item) => ({
                          ...item,
                          icon: MonitorHeartOutlined,
                          href: `${fieldRoot}/fisicos/${item.id}${workspaceQuery}`,
                        }))}
                      />
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    );
  }
  return activeId === 'characterization' ? (
    <CharacterizationAreaSelector
      favoriteUserId={user?.id}
      companyId={effectiveCompanyId}
      correctedHierarchy={isCompanyModule}
      moduleSelector={
        compactCharacterization && isCompanyModule
          ? companyModulePicker
          : undefined
      }
      root={isCompanyModule ? companyModuleRoot : legacyAreaSelector}
    />
  ) : (
    <Box
      sx={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}
    >
      {areaSelector}
      {mainMenu.menuActive?.section === 'technicalRegistrations' && (
        <NavigationCatalogueLevels levels={mainMenu.levels} />
      )}
    </Box>
  );
}

/** Keep the central catalogue outside the scrollable wheel strip. */
function WheelNavigationCenter() {
  const mainMenu = useMainMenuNavigation();
  const { user } = useAuth();
  return (
    <Box sx={{ flex: '0 0 auto' }}>
      <GridNavigationSelector
        id="wheel-navigation-center"
        title="Central de navegação"
        triggerLabel="Central de navegação"
        captionTrigger
        navigationCenter
        favoriteUserId={user?.id}
        favoriteCatalog={mainMenu.favoriteCatalog}
        groups={mainMenu.groups}
        items={mainMenu.items}
        activeId={mainMenu.menuActive?.id ?? null}
        presentation="node"
      />
    </Box>
  );
}

// Keep the explicit choice across route-owned navigation remounts and reloads
// in this tab. The server never reads or mutates a user's preference.
const navigationModeKey = 'simplesst.navigation-prototype.mode';
const navigationModeEvent = 'simplesst:navigation-prototype-mode';
let fallbackNavigationMode = true;

function getNavigationMode() {
  try {
    const stored = window.sessionStorage.getItem(navigationModeKey);
    return stored === null ? fallbackNavigationMode : stored !== 'classic';
  } catch {
    return fallbackNavigationMode;
  }
}

function subscribeNavigationMode(listener: () => void) {
  window.addEventListener(navigationModeEvent, listener);
  return () => window.removeEventListener(navigationModeEvent, listener);
}

function toggleNavigationMode() {
  fallbackNavigationMode = !getNavigationMode();
  try {
    window.sessionStorage.setItem(
      navigationModeKey,
      fallbackNavigationMode ? 'roulette' : 'classic',
    );
  } catch {
    // The in-memory choice still survives route remounts if storage is blocked.
  }
  window.dispatchEvent(new Event(navigationModeEvent));
}

/** Shared classic/roulette navigation with a tab-scoped explicit preference. */
export function CompanyWorkspaceContextualNav({
  children,
  ...props
}: {
  children?: ReactNode;
  companyId?: string;
  revealNavigationCenter?: boolean;
  catalogueOnly?: boolean;
  moduleChildren?: ReactNode;
}) {
  const brackets = useSyncExternalStore(
    subscribeNavigationMode,
    getNavigationMode,
    () => true,
  );
  if (!NAVIGATION_MODES_ENABLED) {
    return (
      <>
        <LegacyCompanyWorkspaceContextualNav {...props} />
        {children}
      </>
    );
  }
  return (
    <Box
      data-navigation-preview-host="true"
      sx={{ width: '100%', minWidth: 0 }}
    >
      <GlobalStyles
        styles={{
          '[data-navigation-preview-host="true"]': { width: '100%' },
          'body:has([data-navigation-preview-host="true"]) [data-header-tools="true"]':
            {
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '0 12px',
              margin: '0 12px',
              height: '32px',
              borderLeft: '1px solid rgba(128,128,128,0.5)',
              borderRight: '1px solid rgba(128,128,128,0.5)',
            },
          'body:has([data-navigation-preview-host="true"]) [data-header-notifications="true"]':
            { display: 'contents' },
          'body:has([data-navigation-preview-host="true"]) [data-header-tools="true"] button':
            {
              width: '36px',
              minWidth: '36px',
              height: '36px',
              margin: 0,
              padding: 0,
            },
          'body:has([data-navigation-prototype="original"]) [data-header-company-selectors="true"]':
            { order: -1 },
          '.MuiBox-root:has(> [data-navigation-preview-host="true"])': {
            width: '100%',
            minWidth: 0,
            flex: '1 1 auto',
          },
        }}
      />
      <GlobalStyles
        styles={
          brackets
            ? {
                'body:has([data-navigation-prototype="compact-brackets"]) [data-header-actions="true"]':
                  { width: '100%', marginLeft: 0 },
                'body:has([data-navigation-prototype="compact-brackets"]) [data-header-company-selectors="true"]':
                  { order: -1, marginLeft: 0, marginRight: 'auto' },
                'body:has([data-navigation-prototype="compact-brackets"]) [data-header-profile="true"]':
                  { order: 3 },
                'body:has([data-navigation-prototype="compact-brackets"]) [data-header-breadcrumb-container="true"], body:has([data-navigation-prototype="compact-brackets"]) nav[aria-label="breadcrumb"]':
                  {
                    display: 'none',
                  },
                'body:has([data-navigation-prototype="compact-brackets"]) [data-page-container]:has([data-navigation-horizontal-row="true"])':
                  { paddingTop: 0 },
                'body:has([data-navigation-prototype="compact-brackets"]) :has(> [data-navigation-preview-host="true"])':
                  { marginBottom: 0 },
                'body:has([data-navigation-prototype="compact-brackets"]) .MuiBox-root:has(> [data-navigation-shell-row="true"])':
                  { paddingTop: 0 },
                'body:has([data-navigation-prototype="compact-brackets"]) [data-navigation-shell-row="true"]':
                  { marginTop: 0, marginBottom: 0 },
                'body:has([data-navigation-prototype="compact-brackets"]) [data-navigation-page-content="true"]':
                  {
                    marginTop: 0,
                    paddingTop: 0,
                  },
                'body:has([data-navigation-prototype="compact-brackets"]) [data-navigation-content-toolbar="true"]':
                  {
                    marginTop: '4px',
                    paddingTop: '4px',
                  },
                'body:has([data-navigation-prototype="compact-brackets"]) [data-navigation-editor-content="true"] > *':
                  {
                    marginTop: 0,
                  },
              }
            : {}
        }
      />
      <Box
        data-navigation-prototype={brackets ? 'compact-brackets' : 'original'}
        sx={[
          {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            width: '100%',
            minWidth: 0,
          },
          ...(brackets ? [navigationBracketPreviewSx] : []),
        ]}
      >
        <CompactNavigationPreviewContext.Provider value={brackets}>
          <Box sx={{ flex: '1 1 auto', minWidth: 0 }}>
            <HorizontalNavigationRow enabled={brackets}>
              {!props.catalogueOnly && (
                <LegacyCompanyWorkspaceContextualNav {...props} />
              )}
              {children}
            </HorizontalNavigationRow>
          </Box>
          {brackets && (
            <Portal
              container={() =>
                document.getElementById('wheel-navigation-center-header')
              }
            >
              <WheelNavigationCenter />
            </Portal>
          )}
          <NavigationModeTogglePlacement>
            <NavigationModeToggle />
          </NavigationModeTogglePlacement>
        </CompactNavigationPreviewContext.Provider>
      </Box>
    </Box>
  );
}

/** Shared control, including pages such as Profile without contextual levels. */
export function NavigationModeToggle() {
  const brackets = useSyncExternalStore(
    subscribeNavigationMode,
    getNavigationMode,
    () => true,
  );
  if (!NAVIGATION_MODES_ENABLED) return null;
  return (
    <Tooltip
      title={
        brackets
          ? 'Navegação por roleta — clique para usar a navegação clássica'
          : 'Navegação clássica — clique para usar a navegação por roleta'
      }
    >
      <SActionButton
        appearance="command"
        aria-label={
          brackets
            ? 'Navegação por roleta. Alternar para navegação clássica'
            : 'Navegação clássica. Alternar para navegação por roleta'
        }
        aria-pressed={brackets}
        onClick={toggleNavigationMode}
        sx={{
          flex: '0 0 auto',
          minWidth: '36px',
          width: '36px',
          height: '36px',
          p: 0,
        }}
      >
        {brackets ? <ViewCarouselOutlined /> : <GridViewOutlined />}
      </SActionButton>
    </Tooltip>
  );
}

function NavigationModeTogglePlacement({ children }: { children: ReactNode }) {
  return (
    <Portal
      container={() =>
        document.getElementById('classic-navigation-mode-toggle')
      }
    >
      {children}
    </Portal>
  );
}
