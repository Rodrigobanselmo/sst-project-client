import React from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { bindingEvents } from './heat-binding-events';
import type { HeatSource } from './ho-heat-records';

export function applicationSelection(n: number) {
  return n === 0
    ? 'Nenhuma nova aplicação selecionada'
    : n === 1
      ? '1 nova aplicação selecionada'
      : n + ' novas aplicações selecionadas';
}

type Props = {
  rows: HeatSource[];
  sheetId?: string;
  original: string[];
  selected: string[];
  applications: number;
  withdrawals: number;
  edits: number;
  loading: boolean;
  failed: boolean;
  readOnly?: boolean;
};

export function HeatApplicationSummary({
  rows,
  sheetId,
  original,
  selected,
  applications,
  withdrawals,
  edits,
  loading,
  failed,
  readOnly,
}: Props) {
  const linked = rows.filter((row) => original.includes(row.id));
  const complete = !failed && !loading && linked.length === original.length;
  const jobs = new Set(
    linked.flatMap((row) => row.coverageJobs?.map((job) => job.id) ?? []),
  );
  const events = linked.map((row) =>
    bindingEvents(row).filter((e) => sheetId && e.origin?.id === sheetId),
  );
  const count = (status: string) =>
    events.filter((list) => list.some((e) => e.status === status)).length;
  const active = count('Vigente');
  const scheduled = count('Programada');
  const pending = count('Aplicação a conferir');
  const added = selected.filter((id) => !original.includes(id)).length;
  const removed = original.filter((id) => !selected.includes(id)).length;
  const unchanged =
    !applications && !withdrawals && !edits && !added && !removed;
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
        gap: 4,
        color: 'text.primary',
        '& .MuiTypography-root': { overflowWrap: 'anywhere' },
      }}
    >
      <Stack spacing={1}>
        <Typography fontWeight={700}>Situação atual da ficha</Typography>
        {!original.length ? (
          <Typography variant="body2">Sem vínculos salvos.</Typography>
        ) : !complete ? (
          <Typography variant="body2">
            {loading
              ? 'Conferindo vínculos…'
              : 'Não foi possível confirmar a situação de todos os vínculos.'}
          </Typography>
        ) : (
          <>
            <Typography variant="body2">
              {original.length === 1
                ? '1 vínculo salvo'
                : original.length + ' vínculos salvos'}
              {' · '}
              {linked.every((row) => row.coverageJobs)
                ? jobs.size === 1
                  ? '1 cargo vinculado'
                  : jobs.size + ' cargos vinculados'
                : 'Cargos a conferir'}
            </Typography>
            <Typography variant="body2">
              {active
                ? 'Resultado atualmente aplicado em ' +
                  (active === 1 ? '1 vínculo' : active + ' vínculos')
                : 'Sem aplicação vigente confirmada desta ficha'}
            </Typography>
            {!!scheduled && (
              <Typography variant="body2">
                Vínculos com aplicação programada · {scheduled}
              </Typography>
            )}
            {!!pending && (
              <Typography variant="body2">
                Vínculos com aplicação a conferir · {pending}
              </Typography>
            )}
          </>
        )}
      </Stack>
      {!readOnly && (
        <Stack spacing={1}>
          <Typography fontWeight={700}>Alterações propostas</Typography>
          <Typography variant="body2">
            {applicationSelection(applications)}
          </Typography>
          <Typography variant="body2">
            {!withdrawals
              ? 'Nenhuma retirada solicitada'
              : withdrawals === 1
                ? '1 retirada solicitada'
                : withdrawals + ' retiradas solicitadas'}
          </Typography>
          {!!edits && (
            <Typography variant="body2">
              Alterações de cargos · {edits}
            </Typography>
          )}
          {!!added && (
            <Typography variant="body2">Novos vínculos · {added}</Typography>
          )}
          {!!removed && (
            <Typography variant="body2">
              Vínculos a remover · {removed}
            </Typography>
          )}
          {unchanged && (
            <Typography variant="body2">
              {complete && active && !pending
                ? 'Sem alterações nos vínculos. Os resultados em uso serão mantidos.'
                : 'Sem alterações de aplicação ou abrangência.'}
            </Typography>
          )}
        </Stack>
      )}
    </Box>
  );
}
