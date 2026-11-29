import { RiskAreaSelector } from './RiskAreaSelector';
import { useRouter } from 'next/router';
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import DomainOutlined from '@mui/icons-material/DomainOutlined';
import MedicalServicesOutlined from '@mui/icons-material/MedicalServicesOutlined';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import ScienceOutlined from '@mui/icons-material/ScienceOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import PsychologyOutlined from '@mui/icons-material/PsychologyOutlined';
import { GridNavigationSelector } from './GridNavigationSelector';
import { useAccess } from 'core/hooks/useAccess';
import {
  CharacterizationSubTabEnum as Tab,
  getCharacterizationSubareaNavItems,
  getChemicalProductsHref,
  getAssistenteGseHref,
  getCharacterizationAiProfilesHref,
  parseCharacterizationActiveTab,
} from 'core/constants/characterization-navigation.constants';

export function CharacterizationAreaSelector({
  companyId,
}: {
  companyId: string;
}) {
  const router = useRouter();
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
  const activeId = external ?? String(riskTabs.includes(tab) ? Tab.RISKS : tab);
  const icons = [
    WarningAmberRounded,
    GroupsOutlined,
    DomainOutlined,
    MedicalServicesOutlined,
    AssignmentOutlined,
    ScienceOutlined,
    AutoAwesomeOutlined,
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
    };
  });
  return (
    <>
      <GridNavigationSelector
        id="characterization-area"
        title="Seções de Caracterização"
        activeId={activeId}
        items={items}
      />
      {!external && riskTabs.includes(tab) && (
        <RiskAreaSelector companyId={companyId} />
      )}
    </>
  );
}
