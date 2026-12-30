import { useQuery } from 'react-query';
import { api } from 'core/services/apiClient';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
export function useNr15ActivityPreview(
  companyId: string | undefined,
  workspaceId: string | undefined,
  row: any,
  value: any,
  enabled = true,
) {
  const draft = {
    realActivity: value?.realActivity || '',
    activities: value?.activities || [],
    ...(value?.annex7Assessment !== undefined && {annex7Assessment:value.annex7Assessment}),
    ...(value?.annex8Assessment !== undefined && {annex8Assessment:value.annex8Assessment}),
    ...(value?.annex9Assessment !== undefined && {annex9Assessment:value.annex9Assessment}),
    ...(value?.annex10Assessment !== undefined && {annex10Assessment:value.annex10Assessment}),
  };
  return useQuery<{
    presentation?: any;
    text: string;
    context: string;
    hasInsalubridade: boolean;
    annex?: string;
    pending?: boolean;
  }>(
    [
      'nr15-activity-preview',
      companyId,
      workspaceId,
      row?.id,
      JSON.stringify(draft),
      JSON.stringify(row?.json),
      row?.exposure,
      row?.matrixEvaluatedAt,
    ],
    async ({ signal }) =>
      (
        await api.post(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/nr15-preview`,
          { activities: draft },
          { params: { workspaceId }, signal },
        )
      ).data,
    {
      enabled:
        enabled &&
        !!companyId &&
        !!workspaceId &&
        !!row?.id &&
        !!row?.riskFactorGroupDataId,
      retry: false,
      keepPreviousData: false,
    },
  );
}
