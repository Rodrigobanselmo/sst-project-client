import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { useQuery } from 'react-query';
import { api } from 'core/services/apiClient';
import {
  type HeatPolicy,
  resolveHeatPolicy,
  heatPolicyModes,
} from 'core/utils/heat-pgr-policy';
import type { HeatAssessment, calculateHeat } from 'core/utils/heat-assessment';
import { heatDate } from 'core/utils/heat-validity';
import { bindingEvents } from './heat-binding-events';
import type { HeatSource, HeatJob } from './ho-heat-records';
export const bindingParts = [
  '4.3.1 Avaliações vinculadas',
  '4.3.2 Cargos abrangidos',
  '4.3.3 Aplicação dos resultados à empresa',
  '4.3.4 Vigência e histórico de aplicação',
  '4.3.5 Adicionar novos vínculos',
  '4.3.6 Impacto das alterações',
];
export type BindingReview = {
  applicationIssues?: { id: string; message: string }[];
  route: number;
  measuredOn: string;
  revision?: number;
  initialIds: string[];
  officialIds?: string[];
  navigate: (step: number, id: string) => void;
  assessment: HeatAssessment;
  result: ReturnType<typeof calculateHeat>;
};
export function PolicyPreview({
  companyId,
  context,
}: {
  companyId: string;
  context: BindingReview;
}) {
  const { data, isError } = useQuery(
    ['heat-binding-policy', companyId],
    async () =>
      (await api.get<HeatPolicy>('company/' + companyId + '/heat-policy')).data,
    { retry: 1, staleTime: 0 },
  );
  const valid =
    data &&
    heatPolicyModes.includes(data.mode) &&
    Number.isSafeInteger(data.revision) &&
    data.revision >= 0;
  const decision = valid
    ? resolveHeatPolicy(context.assessment, data, context.result)
    : null;
  return (
    <Typography variant="body2">
      Critério previsto para novo envio ao PGR ·{' '}
      <strong>
        {isError
          ? 'Indisponível'
          : !data
            ? 'Consultando…'
            : (decision?.selected?.source ??
              (decision?.interrupted ? 'Teto NHO 06' : 'Pendente'))}
      </strong>
    </Typography>
  );
}
export function JobList({ jobs }: { jobs?: HeatJob[] }) {
  return jobs?.length ? (
    <Stack spacing={1}>
      {jobs.map((job) => (
        <Typography variant="body2" key={job.id}>
          <strong>{job.name}</strong>
          {job.sector && ' · ' + job.sector}
        </Typography>
      ))}
    </Stack>
  ) : (
    <Typography variant="body2">
      {jobs
        ? 'Sem cargos identificados.'
        : 'Cargos indisponíveis para conferência.'}
    </Typography>
  );
}
export function BindingTimeline({
  row,
  sheetId,
  versions,
  compact = false,
}: {
  row: HeatSource;
  sheetId?: string;
  versions?: number[];
  compact?: boolean;
}) {
  const events = bindingEvents(row);
  if (!events.length)
    return (
      <Typography variant="body2">
        Sem histórico de aplicação disponível.
      </Typography>
    );
  return (
    <Stack spacing={2}>
      {events
        .filter((e) => !compact || e.status !== 'Encerrada')
        .map((e, i) => (
          <Box
            key={i}
            sx={{
              borderLeft: 2,
              borderColor: e.status === 'Vigente' ? 'primary.main' : 'divider',
              pl: 3,
            }}
          >
            <Typography variant="body2">
              <strong>{e.status}</strong> · Medição{' '}
              {heatDate(e.day) || 'sem data registrada'}
              {e.origin?.revision != null &&
                (e.origin.id === sheetId && versions?.includes(e.origin.revision)
                  ? ' · Revisão da medição ' + (versions.length - versions.indexOf(e.origin.revision))
                  : ' · Revisão da ficha ' + e.origin.revision)}
              {e.origin?.id &&
                sheetId &&
                e.origin.id !== sheetId &&
                ' · Outra ficha'}
            </Typography>
            <Typography variant="body2">
              Vigência · <strong>{e.period.replace('Início não registrado', 'Data inicial não registrada')}</strong>
              {!e.start && !compact && (
                <Box component="span" display="block">
                  {e.status === 'Vigente' && 'O resultado está aplicado a este vínculo. '}
                  A data de início da vigência não consta no histórico disponível.
                </Box>
              )}
            </Typography>
          </Box>
        ))}
    </Stack>
  );
}
