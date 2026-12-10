import { api } from 'core/services/apiClient';
import {
  DevelopmentPendenciesView,
  DevelopmentPendency,
} from '@v2/pages/companies/characterizations/components/CharacterizationTable/pendencies/development-pendencies.api';

const pendenciesPath = (companyId: string, workspaceId: string, groupId: string) =>
  `/company/${companyId}/workspaces/${workspaceId}/homogeneous-groups/${groupId}/development-pendencies`;

export async function fetchGseDevelopmentPendencies(
  companyId: string,
  workspaceId: string,
  groupId: string,
) {
  const response = await api.get<DevelopmentPendenciesView>(
    pendenciesPath(companyId, workspaceId, groupId),
  );
  return response.data;
}

export async function grantGseDevelopmentWaiver(
  companyId: string,
  workspaceId: string,
  groupId: string,
  body: { target: string; riskFactorDataId?: string | null; justification?: string },
) {
  const response = await api.post<DevelopmentPendenciesView>(
    `${pendenciesPath(companyId, workspaceId, groupId)}/waivers`,
    body,
  );
  return response.data;
}

export async function revokeGseDevelopmentWaiver(
  companyId: string,
  workspaceId: string,
  groupId: string,
  waiverId: string,
) {
  const response = await api.post<DevelopmentPendenciesView>(
    `/company/${companyId}/workspaces/${workspaceId}/homogeneous-groups/${groupId}/development-waivers/${waiverId}/revoke`,
  );
  return response.data;
}

export async function reanalyzeGseDevelopmentWaivers(
  companyId: string,
  workspaceId: string,
  groupId: string,
) {
  const response = await api.post<DevelopmentPendenciesView>(
    `${pendenciesPath(companyId, workspaceId, groupId)}/reanalyze`,
  );
  return response.data;
}

export async function setGseDevelopmentStage(
  companyId: string,
  groupId: string,
  stageId: number | null,
) {
  const response = await api.patch<{ id: string; stageId: number | null }>(
    `/company/${companyId}/homogeneous-groups/${groupId}/development-stage`,
    { stageId },
  );
  return response.data;
}

export type { DevelopmentPendency };
