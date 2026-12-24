import { Typography } from '@mui/material';
import { useQuery } from 'react-query';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { api } from 'core/services/apiClient';

/** Saved assessment coverage; never infer jobs from the activity description. */
export function AssessmentJobCoverage({
  row,
  workspaceId,
}: {
  row: {
    id?: string;
    riskFactorGroupDataId?: string;
    workspaceId?: string | null;
    applicableJobs?: { id: string; name: string }[];
  };
  workspaceId?: string;
}) {
  const { companyId } = useGetCompanyId();
  const unitId = workspaceId || row.workspaceId;
  const enabled =
    !!companyId && !!unitId && !!row.riskFactorGroupDataId && !!row.id;
  const coverage = useQuery<{ jobs: { id: string; name: string }[] }>(
    [
      'assessment-office-coverage',
      companyId,
      unitId,
      row.riskFactorGroupDataId,
      row.id,
    ],
    async ({ signal }) =>
      (
        await api.get(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/coverage`,
          { params: { workspaceId: unitId }, signal },
        )
      ).data,
    { enabled, staleTime: 0 },
  );
  const jobs =
    coverage.data?.jobs.filter(
      (job) =>
        !row.applicableJobs ||
        row.applicableJobs.some((item) => item.id === job.id),
    ) || [];
  return (
    <Typography
      variant="body2"
      color="text.primary"
      sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
    >
      {coverage.isError
        ? 'Não foi possível consultar os cargos abrangidos. Atualize a página para conferir a abrangência desta conclusão.'
        : !enabled || coverage.isLoading
          ? 'Abrangência dos cargos ainda não confirmada.'
          : jobs.length
            ? `Esta conclusão aplica-se às condições da atividade descrita para os seguintes cargos abrangidos:\n${jobs.map((job) => `• ${job.name}`).join('\n')}`
            : 'Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.'}
    </Typography>
  );
}
