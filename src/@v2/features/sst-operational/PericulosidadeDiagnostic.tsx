import RefreshRounded from '@mui/icons-material/RefreshRounded';
import { useState } from 'react';
import { useQuery } from 'react-query';
import { Alert, Box, CircularProgress, Stack, Typography } from '@mui/material';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { api } from 'core/services/apiClient';
import { IRiskData } from 'core/interfaces/api/IRiskData';
import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { ExposureTypeMap } from 'core/enums/exposure.enum';
import { EsocialFormSection } from './EsocialFormSection';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

type Diagnostic = {
  status:
    | 'ACTIVITY_NOT_CHARACTERIZED'
    | 'ACTIVITY_CHARACTERIZED'
    | 'REQUIRES_REVIEW'
    | 'OUT_OF_SCOPE'
    | 'MISSING_ACTIVITY'
    | 'NO_JOBS'
    | 'FAVORABLE_REPORT';
  exposure: IRiskData['exposure'];
  exposurePreview?: boolean;
  hypotheses?: {
    hypothesis: string;
    status: string;
    pending: string[];
    reasons: string[];
  }[];
  conditions?: { basis?: string };
  technicalBasis?: string;
  pending?: string[];
  sources?: string[];
  appendix: string | null;
  includedInReport: boolean;
  conclusion: string | null;
  activityConclusion?: string;
  limitation: string;
  jobs: { id: string; name: string }[];
  realActivity: string | null;
  normativeActivities: { description?: string; subActivity?: string }[];
  workspace: { id: string; name: string };
  origin: { id: string; name: string };
};
export function PericulosidadeDiagnostic({
  row,
  risk,
  companyId,
  workspaceId,
}: {
  row: Partial<IRiskData>;
  risk: IRiskFactors;
  companyId: string;
  workspaceId?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [conclusionExpanded, setConclusionExpanded] = useState(true);
  const [basisExpanded, setBasisExpanded] = useState(false);
  const query = useQuery<Diagnostic>(
    [
      'periculosidade-report-diagnostic',
      companyId,
      workspaceId,
      row.id,
      row.riskFactorGroupDataId,
      row.exposure ?? 'UNSPECIFIED',
      JSON.stringify(row.activities),
      JSON.stringify(row.applicableJobs),
    ],
    async ({ signal }) =>
      (
        await api.get(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/periculosidade`,
          {
            params: { workspaceId, exposure: row.exposure ?? 'UNSPECIFIED' },
            signal,
          },
        )
      ).data,
    {
      enabled:
        expanded &&
        !!companyId &&
        !!workspaceId &&
        !!row.id &&
        !!row.riskFactorGroupDataId,
      staleTime: 0,
      refetchOnWindowFocus: true,
    },
  );
  const data = query.data;
  const jobs =
    data?.jobs.filter(
      (job) =>
        !row.applicableJobs ||
        row.applicableJobs.some((item) => item.id === job.id),
    ) || [];
  const scopedConclusion = data?.activityConclusion
    ? `${data.activityConclusion}\n\n${
        jobs.length
          ? `Esta conclusão aplica-se às condições da atividade descrita para os seguintes cargos abrangidos:\n${jobs.map((job) => `• ${job.name}`).join('\n')}`
          : 'Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.'
      }`
    : data?.conclusion;
  const favorable =
    data?.status === 'ACTIVITY_CHARACTERIZED' ||
    data?.status === 'FAVORABLE_REPORT';
  const value = (label: string, text: string) => (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="body2"
        color="text.primary"
        sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
      >
        {text}
      </Typography>
    </Box>
  );
  return (
    <EsocialFormSection
      title="Diagnóstico de periculosidade"
      expanded={expanded}
      onChange={setExpanded}
    >
      <Stack spacing={6}>
        {!workspaceId && (
          <Alert severity="info">
            Selecione o estabelecimento para consultar o diagnóstico.
          </Alert>
        )}
        {query.isLoading && workspaceId && <CircularProgress size={20} />}
        {query.isError && (
          <Alert severity="error">
            Não foi possível consultar o diagnóstico neste contexto.{' '}
            <SActionButton onClick={() => query.refetch()}>
              Tentar novamente
            </SActionButton>
          </Alert>
        )}
        {data && !query.isError && (
          <>
            <EsocialFormSection
              title="Conclusão"
              headerAction={
                <SActionButton
                  appearance="command"
                  aria-label="Atualizar conclusão"
                  title="Atualizar conclusão"
                  aria-busy={query.isFetching}
                  disabled={!workspaceId || query.isFetching}
                  onClick={() => query.refetch()}
                  sx={{
                    minWidth: 24,
                    minHeight: 24,
                    width: 24,
                    height: 24,
                    p: 0,
                    '&&, &&:hover, &&:active, &&.Mui-disabled': {
                      background: 'transparent',
                      border: 0,
                      boxShadow: 'none',
                      backdropFilter: 'none',
                    },
                  }}
                >
                  {query.isFetching ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <RefreshRounded sx={{ fontSize: 16 }} />
                  )}
                </SActionButton>
              }
              expanded={conclusionExpanded}
              onChange={setConclusionExpanded}
            >
              {data.exposurePreview && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mb: 4 }}
                >
                  Prévia com a exposição selecionada. Salve a avaliação para
                  confirmar essa alteração.
                </Typography>
              )}
              <Typography
                variant="body2"
                color="text.primary"
                sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
              >
                {scopedConclusion ||
                  'Ainda não há conclusão disponível para este cadastro.'}
              </Typography>
            </EsocialFormSection>
            <EsocialFormSection
              title="Base técnica e legal"
              expanded={basisExpanded}
              onChange={setBasisExpanded}
            >
              <Stack spacing={6}>
                <Typography variant="body2" color="text.secondary">
                  Diagnóstico com a exposição selecionada na tela e as
                  atividades e fontes do cadastro salvo. Alterações nas
                  atividades ou fontes precisam ser salvas para entrar nesta
                  consulta.
                </Typography>
                <Alert severity={favorable ? 'warning' : 'info'}>
                  {favorable
                    ? 'A atividade apresenta enquadramento de periculosidade nas condições cadastradas.'
                    : data.status === 'ACTIVITY_NOT_CHARACTERIZED'
                      ? 'As condições declaradas não caracterizam as hipóteses selecionadas.'
                      : data.status === 'REQUIRES_REVIEW'
                        ? 'A conclusão da atividade depende do esclarecimento das condições abaixo.'
                        : data.status === 'MISSING_ACTIVITY'
                          ? 'O fator possui enquadramento NR-16, mas não entra na seleção atual do laudo porque não há dados de atividade salvos.'
                          : data.status === 'OUT_OF_SCOPE'
                            ? 'O fator não foi reconhecido pela seleção atual de anexos do laudo de periculosidade.'
                            : 'Não há cargos abrangidos identificados neste contexto para emitir a conclusão.'}
                </Alert>
                {value('Fator de risco', risk.name)}
                {value(
                  'Origem da avaliação / estabelecimento',
                  `${data.origin.name} / ${data.workspace.name}`,
                )}
                {value(
                  'Referência usada pelo gerador',
                  data.appendix || 'Não informada',
                )}
                {data.hypotheses?.map((h) =>
                  value(
                    (
                      {
                        HIGH_VOLTAGE: 'Alta tensão — 1a',
                        PROXIMITY: 'Proximidade — 1b',
                        LOW_VOLTAGE: 'Baixa tensão no SEC — 1c',
                        SEP: 'Atividades e áreas do SEP — 1d / Quadro I',
                      } as Record<string, string>
                    )[h.hypothesis] || h.hypothesis,
                    [
                      (
                        {
                          CHARACTERIZED:
                            'Caracterizada nas condições declaradas',
                          NOT_CHARACTERIZED:
                            'Não caracterizada nas condições declaradas',
                          PENDING: 'Pendente de esclarecimento',
                        } as Record<string, string>
                      )[h.status],
                      ...h.reasons,
                      ...h.pending,
                    ].join('\n'),
                  ),
                )}
                {data.technicalBasis &&
                  value(
                    'Fundamentação técnica composta pelo sistema',
                    data.technicalBasis,
                  )}
                {data.conditions?.basis &&
                  value(
                    'Observações complementares informadas',
                    data.conditions.basis,
                  )}
                {data.pending?.length
                  ? value('Condições a esclarecer', data.pending.join('\n'))
                  : null}
                {data.sources &&
                  value(
                    'Fontes geradoras consideradas',
                    data.sources.join('\n') || 'Não informadas',
                  )}
                {value(
                  'Atividade real salva',
                  data.realActivity || 'Não informada',
                )}
                {value(
                  'Atividades normativas vinculadas',
                  data.normativeActivities.length
                    ? data.normativeActivities
                        .map((a) =>
                          [a.subActivity, a.description]
                            .filter(Boolean)
                            .join(' — '),
                        )
                        .join('\n')
                    : 'Nenhuma atividade normativa vinculada',
                )}
                {value(
                  'Exposição informada na avaliação',
                  data.exposure
                    ? ExposureTypeMap[data.exposure]?.name || data.exposure
                    : 'Não informada',
                )}
                {value(
                  'Probabilidade atual / residual exibida',
                  `${row.probability ?? 'Não informada'} / ${row.probabilityAfter ?? 'Não informada'}`,
                )}
                {value(
                  'Controles vinculados',
                  `EPI: ${row.epis?.length || 0} · EPC / engenharia: ${row.engs?.length || 0} · Medidas administrativas: ${row.adms?.length || 0}`,
                )}
                <Alert severity="warning">{data.limitation}</Alert>
              </Stack>
            </EsocialFormSection>
          </>
        )}
      </Stack>
    </EsocialFormSection>
  );
}
