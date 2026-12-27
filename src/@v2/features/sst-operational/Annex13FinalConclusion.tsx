import { useQuery } from 'react-query';
import { Alert, Stack, Typography } from '@mui/material';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { api } from 'core/services/apiClient';

type FinalConclusion = { finalIntroduction: string | null; jobs: { id: string; name: string; sector?: string }[] };

export function Annex13FinalConclusion({ row, workspaceId, annex = 13 }: any) {
  const { companyId } = useGetCompanyId();
  const unitId = workspaceId || row.workspaceId;
  const enabled = !!companyId && !!unitId && !!row.id && !!row.riskFactorGroupDataId;
  const query = useQuery<FinalConclusion>(['insalubridade-report-final', annex, companyId, unitId, row.riskFactorGroupDataId, row.id,
    JSON.stringify([row.activities, row.exposure, row.epis, row.json])], async ({ signal }) =>
    (await api.get(`${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/annex${annex}-final-conclusion`,
      { params: { workspaceId: unitId }, signal })).data, { enabled, staleTime: 0 });
  if (query.isError) return <Alert severity="error">Não foi possível consultar a conclusão final e os cargos abrangidos. Atualize a página para conferir.</Alert>;
  if (!enabled || query.isLoading) return <Typography variant="body2" color="text.primary">Conferindo conclusão final e cargos abrangidos…</Typography>;
  const data = query.data;
  return <Stack spacing={6}>
    {data?.finalIntroduction ? <>
      <Typography component="strong" sx={theme => ({ fontWeight: 700, color: theme.palette.mode === 'dark' ? theme.palette.primary.main : theme.palette.text.primary })}>Conclusão Final</Typography>
      <Typography variant="body2" color="text.primary">{data.finalIntroduction}</Typography>
    </> : <Typography variant="body2" color="text.primary">{data?.jobs.length
      ? 'Esta conclusão aplica-se às condições da atividade descrita para os seguintes cargos abrangidos:'
      : 'Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.'}</Typography>}
    {!!data?.jobs.length && <Typography component="ul" variant="body2" color="text.primary" sx={{ m: 0, pl: 10, listStyleType: 'disc', '& li': { display: 'list-item' } }}>
      {data.jobs.map(job => <li key={job.id}>{job.name}{job.sector ? ` (${job.sector})` : ''}</li>)}
    </Typography>}
  </Stack>;
}
