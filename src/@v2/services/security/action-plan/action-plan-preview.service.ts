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
    columnPreference: ActionPlanColumnsPreference | null;
  }>(
    `/v2/companies/${companyId}/workspaces/${workspaceId}/risk-inventory/action-plan-preview`,
    { signal },
  );
  return response.data;
}

export const ACTION_PLAN_COLUMN_KEYS = [
  'item',
  'origin',
  'riskName',
  'generateSources',
  'severity',
  'probability',
  'occupationalRisk',
  'interventionCode',
  'recommendation',
  'responsible',
  'due',
  'status',
] as const;
export type ActionPlanColumnKey = (typeof ACTION_PLAN_COLUMN_KEYS)[number];
export type ActionPlanColumnSetting = {
  key: ActionPlanColumnKey;
  alignment?: 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFY';
  verticalAlignment?: 'TOP' | 'CENTER' | 'BOTTOM';
  headerAlignment?: 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFY';
  headerVerticalAlignment?: 'TOP' | 'CENTER' | 'BOTTOM';
};
export type ActionPlanColumnsPreference = {
  version: 1;
  columns: ActionPlanColumnSetting[];
};
export async function saveActionPlanColumns(
  companyId: string,
  workspaceId: string,
  preference: ActionPlanColumnsPreference | null,
) {
  const response = await api.patch(
    `/v2/companies/${companyId}/workspaces/${workspaceId}/risk-inventory/action-plan-columns`,
    preference ?? { reset: true },
  );
  return response.data;
}
