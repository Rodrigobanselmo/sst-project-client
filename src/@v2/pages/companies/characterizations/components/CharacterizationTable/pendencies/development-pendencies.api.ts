import { CharacterizationRoutes } from '@v2/constants/routes/characterization.routes';
import { bindUrlParams } from '@v2/utils/bind-ul-params';
import { api } from 'core/services/apiClient';

export type DevelopmentPendency = {
  target: string;
  riskFactorDataId: string | null;
  conditionKind: string;
  fingerprint: string;
  label: string;
  justificationRequired: boolean;
  resolver: 'description' | 'processes' | 'considerations' | 'offices' | 'risk';
};

export type DevelopmentWaiverRow = {
  id: string;
  target: string;
  riskFactorDataId: string | null;
  label: string;
  justification: string | null;
  grantedByName: string;
  grantedAt: string | null;
};

export type DevelopmentWaiverHistoryRow = DevelopmentWaiverRow & {
  status: 'INVALIDATED' | 'REVOKED';
  revokedByName: string | null;
  revokedAt: string | null;
  invalidationReason: string | null;
  invalidatedAt: string | null;
};

export type DevelopmentPendenciesView = {
  characterizationId: string;
  stageSource: 'MANUAL' | 'AUTOMATIC';
  manualStageName: string | null;
  manualStagePrevails: boolean;
  automaticStage: { key: string; label: string; tone: string };
  waiverCaveat: boolean;
  openPendencies: DevelopmentPendency[];
  activeWaivers: DevelopmentWaiverRow[];
  history: DevelopmentWaiverHistoryRow[];
};

const pendenciesPath = (
  companyId: string,
  workspaceId: string,
  characterizationId: string,
) =>
  bindUrlParams({
    path: CharacterizationRoutes.CHARACTERIZATION.DEVELOPMENT_PENDENCIES,
    pathParams: { companyId, workspaceId, characterizationId },
  });

export async function fetchDevelopmentPendencies(
  companyId: string,
  workspaceId: string,
  characterizationId: string,
) {
  const response = await api.get<DevelopmentPendenciesView>(
    pendenciesPath(companyId, workspaceId, characterizationId),
  );
  return response.data;
}

export async function grantDevelopmentWaiver(
  companyId: string,
  workspaceId: string,
  characterizationId: string,
  body: { target: string; riskFactorDataId?: string | null; justification?: string },
) {
  const response = await api.post<DevelopmentPendenciesView>(
    `${pendenciesPath(companyId, workspaceId, characterizationId)}/waivers`,
    body,
  );
  return response.data;
}

export async function revokeDevelopmentWaiver(
  companyId: string,
  workspaceId: string,
  characterizationId: string,
  waiverId: string,
) {
  const response = await api.post<DevelopmentPendenciesView>(
    bindUrlParams({
      path: CharacterizationRoutes.CHARACTERIZATION.DEVELOPMENT_WAIVER_REVOKE,
      pathParams: { companyId, workspaceId, characterizationId, waiverId },
    }),
  );
  return response.data;
}

export async function reanalyzeDevelopmentWaivers(
  companyId: string,
  workspaceId: string,
  characterizationId: string,
) {
  const response = await api.post<DevelopmentPendenciesView>(
    `${pendenciesPath(companyId, workspaceId, characterizationId)}/reanalyze`,
  );
  return response.data;
}
