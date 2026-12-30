import { annex5RadiologicalAssessment } from 'core/utils/annex5-radiological-assessment';
import { Alert, Stack, Typography } from '@mui/material';
import { useQuery } from 'react-query';
import { api } from 'core/services/apiClient';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { InsalubridadeDiagnosticHeader } from './InsalubridadeDiagnosticHeader';
import { PhysicalInsalubridadeConclusion } from './PhysicalInsalubridadeConclusion';

/** Saved, scoped report presentation. NR-16 does not suppress the separate NR-15 assessment. */
export function PhysicalNr15Diagnostic({
  risk,
  row,
  companyId,
  workspaceId,
  onReview,
  disabled,
}: any) {
  const query = useQuery(
    ['nr15-physical-conclusion', companyId, workspaceId, row.id, row],
    async ({ signal }) =>
      (
        await api.get(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/nr15-physical-conclusion`,
          { params: { workspaceId }, signal },
        )
      ).data,
    {
      enabled:
        !!companyId && !!workspaceId && !!row.id && !!row.riskFactorGroupDataId,
      retry: false,
    },
  );
  const radiological = String(risk.appendix) === '5' ? annex5RadiologicalAssessment(row.json) : undefined;
  return (
    <Stack spacing={6}>
      <InsalubridadeDiagnosticHeader
        annex={Number(risk.appendix) as 1 | 2 | 3 | 4 | 5 | 6 | 7}
        title={
          query.data?.title ||
          `Insalubridade — NR-15, Anexo ${risk.appendix} — ${risk.name}`
        }
        onEdit={String(risk.appendix) === '4' ? undefined : onReview}
        disabled={disabled}
      />
      {!!radiological?.pending.length && <Alert severity="warning">
        <Typography>Informações indispensáveis à avaliação radiológica</Typography>
        <Typography variant="body2">Complete em Enquadramento → Insalubridade → Fundamentação → Completar avaliação quantitativa, ou diretamente em Quantitativo → Contexto e comparação de todas as doses.</Typography>
        <ul>{radiological.pending.map(p=><li key={p}>{p}</li>)}</ul>
      </Alert>}
      {query.isFetching ? (
        <Typography>Conferindo avaliação…</Typography>
      ) : query.isError ? (
        <Alert severity="error">
          Não foi possível conferir a avaliação de insalubridade.
        </Alert>
      ) : (
        <PhysicalInsalubridadeConclusion
          result={query.data}
          advisory={query.data?.status === 'CHARACTERIZED'}
          risk={risk}
          row={row}
        />
      )}
    </Stack>
  );
}
