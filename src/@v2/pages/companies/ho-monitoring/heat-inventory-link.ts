import { getCharacterizationEntityRisksHref } from 'core/constants/characterization-navigation.constants';
import { ViewsDataEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/utils/view-data-type.constant';
import type { HeatSource } from './ho-heat-records';

const hierarchyNames: Record<string, string> = {
  DIRECTORY: 'Diretoria', MANAGEMENT: 'Gerência', SECTOR: 'Setor',
  SUB_SECTOR: 'Subsetor', OFFICE: 'Cargo', SUB_OFFICE: 'Subcargo', HIERARCHY: 'Hierarquia',
};
const names: Record<string, string> = {
  GSE: 'GSE', GENERAL: 'Ambiente geral', SUPPORT: 'Apoio', ADMINISTRATIVE: 'Administrativo',
  OPERATION: 'Operação', EQUIPMENT: 'Equipamento', ACTIVITIES: 'Atividade',
  ENVIRONMENT: 'Ambiente', WORKSTATION: 'Posto de trabalho',
};

export function heatInventoryLink(row: HeatSource, companyId: string, workspaceId: string) {
  const type = row.originType || (row.hierarchyId ? 'HIERARCHY' : row.homogeneousGroup?.type || 'GSE');
  const label = hierarchyNames[type] || names[type] || 'Origem';
  const ghoId = row.hierarchyId || row.homogeneousGroupId;
  if (!companyId || !workspaceId || !ghoId || !row.id || !row.riskFactorGroupDataId) return { label };
  const viewData = hierarchyNames[type] ? ViewsDataEnum.HIERARCHY
    : type === 'GSE' ? ViewsDataEnum.GSE : ViewsDataEnum.CHARACTERIZATION;
  const query = new URLSearchParams({ viewData, ghoId, riskDataId: row.id, riskGroupId: row.riskFactorGroupDataId });
  const base = getCharacterizationEntityRisksHref({ companyId, tabWorkspaceId: workspaceId });
  return { label, href: base + '&' + query };
}
