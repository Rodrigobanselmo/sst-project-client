import { Alert, Stack, Typography } from '@mui/material';
import { useQuery } from 'react-query';
import { api } from 'core/services/apiClient';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { InsalubridadeDiagnosticHeader } from './InsalubridadeDiagnosticHeader';

export {PhysicalInsalubridadeConclusion as Annex9Conclusion} from './PhysicalInsalubridadeConclusion';
import {PhysicalInsalubridadeConclusion as Annex9Conclusion} from './PhysicalInsalubridadeConclusion';
export function Annex9Diagnostic({
  risk,
  row,
  companyId,
  workspaceId,
  onReview,
  disabled,
}: any) {
  const query = useQuery(
    ['annex9-conclusion', companyId, workspaceId, row.id, row],
    async ({ signal }) =>
      (
        await api.get(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/annex9-conclusion`,
          { params: { workspaceId }, signal },
        )
      ).data,
    {
      enabled:
        !!companyId && !!workspaceId && !!row.id && !!row.riskFactorGroupDataId,
      retry: false,
    },
  );
  return (
    <Stack spacing={6}>
      <InsalubridadeDiagnosticHeader
        annex={9}
        title={query.data?.title || `Insalubridade — NR-15, Anexo 9 — ${risk.name}`}
        onEdit={onReview}
        disabled={disabled}
      />
      {query.isFetching ? (
        <Typography>Conferindo avaliação…</Typography>
      ) : query.isError ? (
        <Alert severity="error">
          Não foi possível conferir a avaliação do Anexo 9.
        </Alert>
      ) : (
        <Annex9Conclusion result={query.data} advisory risk={risk} row={row} />
      )}
    </Stack>
  );
}
