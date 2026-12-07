import { api } from 'core/services/apiClient';

export type ActionPlanPgrRow = {
  item: number;
  recommendationId: string;
  recommendation: string;
  origin: string;
  riskName: string;
  generateSources: string;
  severity: string;
  probability: string;
  occupationalRisk: string;
  intervention: string;
  interventionCode: string;
  responsible: string;
  due: string;
  status: string;
  homogeneousGroupId: string;
};

export async function readActionPlanPgrPreview(
  companyId: string,
  workspaceId: string,
  signal?: AbortSignal,
) {
  const response = await api.get<{
    workspaceId: string;
    rows: ActionPlanPgrRow[];
  }>(
    `/v2/companies/${companyId}/workspaces/${workspaceId}/risk-inventory/action-plan-preview`,
    { signal },
  );
  return response.data;
}
