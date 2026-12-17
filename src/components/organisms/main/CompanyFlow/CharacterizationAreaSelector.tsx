import { useContext, useRef } from 'react';
import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';
import { NavigationCircuit } from './NavigationCircuit';
import { NavigationLevelLabel } from './NavigationLevelLabel';
import {
  navigationContinuationSx,
  navigationLineSx,
} from './navigation-connectors';
import {
  useCharacterizationRecord,
  CharacterizationRecordOutlet,
  CharacterizationRecordPagesOutlet,
  CharacterizationHistoryOutlet,
} from './CharacterizationRecordContext';
import { RecordNavigationBranch } from './RecordNavigationBranch';
import HubOutlined from '@mui/icons-material/HubOutlined';
import { createSvgIcon } from '@mui/material/utils';
import { getCompanyNavigationColor } from './navigation-colors';
import { GridNavigationSelector } from './GridNavigationSelector';
import { GseAreaSelector } from './GseAreaSelector';
import { Box } from '@mui/material';
import { RiskAreaSelector } from './RiskAreaSelector';
import { useRouter } from 'next/router';
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import DomainOutlined from '@mui/icons-material/DomainOutlined';
import MedicalServicesOutlined from '@mui/icons-material/MedicalServicesOutlined';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import ScienceOutlined from '@mui/icons-material/ScienceOutlined';
import PsychologyOutlined from '@mui/icons-material/PsychologyOutlined';
import { useAccess } from 'core/hooks/useAccess';
import {
  CharacterizationSubTabEnum as Tab,
  getCharacterizationSubareaNavItems,
  getChemicalProductsHref,
  getAssistenteGseHref,
  getCharacterizationAiProfilesHref,
  parseCharacterizationActiveTab,
} from 'core/constants/characterization-navigation.constants';

const ChemicalPriorityIcon = createSvgIcon(
  <g
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 18V5m-2 2 2-2 2 2M21 6v13m-2-2 2 2 2-2" />
    <path d="m12 6 5 3v6l-5 3-5-3V9zM12 9v6M9.5 10.5l5 3m0-3-5 3" />
  </g>,
  'ChemicalPriority',
);

export function CharacterizationAreaSelector({
  companyId,
  root,
  moduleSelector,
  favoriteUserId,
  correctedHierarchy = false,
}: {
  companyId: string;
  root: React.ReactNode;
  moduleSelector?: React.ReactNode;
  favoriteUserId?: number;
  correctedHierarchy?: boolean;
}) {
  const circuitRoot = useRef<HTMLDivElement>(null);
  const compactPreview = useContext(CompactNavigationPreviewContext);
  const router = useRouter();
  const record = useCharacterizationRecord();
  const { isMaster } = useAccess();
  const tabWorkspaceId =
    typeof router.query.tabWorkspaceId === 'string'
      ? router.query.tabWorkspaceId
      : undefined;
  const external = router.pathname.includes('/produtos-quimicos')
    ? 'chemical-products'
    : router.pathname.includes('/assistente-gse')
      ? 'assistente-gse'
      : router.pathname.includes('/modelos-ia-caracterizacao')
        ? 'characterization-ai-profiles'
        : null;
  const tab = parseCharacterizationActiveTab(router.query.active);
  const riskTabs = [
    Tab.RISKS,
    Tab.ENTITY_RISKS,
    Tab.PRIORITIZATION,
    Tab.RISK_INVENTORY,
    Tab.RISK_IMPORT,
  ];
  const activeId =
    external === 'assistente-gse'
      ? String(Tab.GSE)
      : (external ?? String(riskTabs.includes(tab) ? Tab.RISKS : tab));
  const icons = [
    WarningAmberRounded,
    GroupsOutlined,
    DomainOutlined,
    MedicalServicesOutlined,
    AssignmentOutlined,
    ScienceOutlined,
    PsychologyOutlined,
  ];
  const items = getCharacterizationSubareaNavItems({
    showAiProfiles: isMaster,
  }).map((item, index) => {
    const params = { companyId, tabWorkspaceId };
    const query = new URLSearchParams({
      active: String(item.kind === 'tab' ? item.tab : 0),
      ...(tabWorkspaceId ? { tabWorkspaceId } : {}),
    });
    const href =
      item.kind === 'tab'
        ? `/dashboard/empresas/${companyId}/novo/sst?${query.toString()}`
        : item.id === 'chemical-products'
          ? getChemicalProductsHref(params)
          : item.id === 'assistente-gse'
            ? getAssistenteGseHref(params)
            : getCharacterizationAiProfilesHref(params);
    return {
      id: item.kind === 'tab' ? String(item.tab) : item.id,
      label: item.label,
      href,
      icon: icons[index],
      shallow: !external && item.kind === 'tab',
      ...(record?.kind === 'element' &&
      item.kind === 'tab' &&
      item.tab === Tab.ENVIRONMENTS
        ? { onClick: () => record.goBack() }
        : {}),
    };
  });
  const isRisk = !external && riskTabs.includes(tab);
  const isGse = external === 'assistente-gse' || (!external && tab === Tab.GSE);
  const connector = (
    <Box
      aria-hidden
      data-navigation-legacy-connector="true"
      sx={{
        ...navigationLineSx,
        // Match the selector's 8px top padding and 44px button center.
        mt: 'var(--company-navigation-node-center, 30px)',
      }}
    />
  );
  const sectionSelector = (
    <GridNavigationSelector
      triggerLabel={
        correctedHierarchy && !moduleSelector ? 'Caracterização' : undefined
      }
      favoriteUserId={favoriteUserId}
      id="characterization-area"
      title="Seções de Caracterização"
      activeId={activeId}
      items={items}
      presentation="node"
    />
  );
  return (
    <Box
      ref={circuitRoot}
      component="nav"
      data-navigation-circuit-root={compactPreview ? 'true' : undefined}
      aria-label="Níveis de navegação da empresa"
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-start',
        flexWrap: { xs: 'wrap', lg: 'nowrap' },
        width: '100%',
        minWidth: 0,
        gap: { xs: 1, sm: 2 },
        py: 3,
      }}
    >
      {compactPreview && <NavigationCircuit root={circuitRoot} />}
      {root}
      {connector}
      {correctedHierarchy && (
        <>
          {moduleSelector ?? sectionSelector}
          <Box data-navigation-raised-connector="true" sx={{ display: 'flex' }}>
            {connector}
          </Box>
        </>
      )}
      <Box
        data-navigation-raised-levels="true"
        data-navigation-gse-inline={
          isGse && correctedHierarchy ? 'true' : undefined
        }
        sx={{
          minWidth: 0,
          ...(isGse || (record?.kind === 'element' && tab === Tab.ENVIRONMENTS)
            ? { flex: { xs: '1 1 100%', lg: '1 1 0' } }
            : {}),
        }}
      >
        <Box
          data-navigation-section-header="true"
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 4,
            width: '100%',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            {!correctedHierarchy && sectionSelector}
            {correctedHierarchy && moduleSelector && sectionSelector}
            {correctedHierarchy && !moduleSelector && (
              <>
                <NavigationLevelLabel
                  label={
                    items.find((item) => item.id === activeId)?.label ??
                    'Riscos'
                  }
                />
              </>
            )}
          </Box>
          <CharacterizationHistoryOutlet />
        </Box>
        {isGse && (
          <RecordNavigationBranch columns={1} compact>
            <Box
              data-navigation-redundant-title="true"
              sx={{ color: 'text.secondary', fontSize: 11, mb: 1 }}
            >
              Páginas de GSE
            </Box>
            <GseAreaSelector
              companyId={companyId}
              favoriteUserId={favoriteUserId}
            />
            {record?.kind === 'gse' && !external && (
              <RecordNavigationBranch columns={2} compact>
                <CharacterizationRecordOutlet />
                <RecordNavigationBranch columns={1}>
                  <CharacterizationRecordPagesOutlet />
                </RecordNavigationBranch>
              </RecordNavigationBranch>
            )}
          </RecordNavigationBranch>
        )}
        {record?.kind === 'element' && tab === Tab.ENVIRONMENTS && (
          <RecordNavigationBranch columns={1}>
            <CharacterizationRecordOutlet />
            <RecordNavigationBranch columns={1}>
              <CharacterizationRecordPagesOutlet />
            </RecordNavigationBranch>
          </RecordNavigationBranch>
        )}
      </Box>
      {external === 'chemical-products' && (
        <Box
          data-navigation-legacy-continuation="true"
          sx={{
            flex: { xs: '1 1 100%', lg: '1 1 0' },
            minWidth: 0,
            ml: { xs: 0, lg: 8 },
            ...navigationContinuationSx,
          }}
        >
          <Box
            data-navigation-redundant-title="true"
            sx={{ color: 'text.secondary', fontSize: 11, mb: 3 }}
          >
            Páginas de Produtos Químicos
          </Box>
          <GridNavigationSelector
            favoriteUserId={favoriteUserId}
            id="chemical-products-view"
            title="Páginas de Produtos Químicos"
            presentation="cards"
            activeId={
              ['scenarios', 'prioritization'].includes(
                String(router.query.chemicalView),
              )
                ? String(router.query.chemicalView)
                : 'products'
            }
            items={[
              { id: 'products', label: 'Produtos', icon: ScienceOutlined },
              { id: 'scenarios', label: 'Cenários de uso', icon: HubOutlined },
              {
                id: 'prioritization',
                label: 'Priorização',
                icon: ChemicalPriorityIcon,
              },
            ].map((view) => ({
              ...view,
              shallow: true,
              href: `/dashboard/empresas/${companyId}/produtos-quimicos?${new URLSearchParams({ ...(tabWorkspaceId ? { tabWorkspaceId } : {}), chemicalView: view.id })}`,
            }))}
          />
        </Box>
      )}
      {isRisk && (
        <>
          <Box
            data-navigation-legacy-continuation="true"
            sx={{
              minWidth: 0,
              flex: { xs: '1 1 100%', lg: '1 1 0' },
              ml: { xs: 0, lg: 8 },
              ...navigationContinuationSx,
              // Anchor to the selector row, never to the height of its descendants.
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
                borderColor: navigationLineSx.bgcolor,
              },
            }}
          >
            <Box
              data-navigation-redundant-title="true"
              sx={{
                color: 'text.secondary',
                fontSize: 11,
                lineHeight: '16px',
                mb: 3,
              }}
            >
              Páginas de Riscos
            </Box>
            <RiskAreaSelector
              companyId={companyId}
              favoriteUserId={favoriteUserId}
              inline
            />
          </Box>
        </>
      )}
    </Box>
  );
}
