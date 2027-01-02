import React from 'react';
import { Box, Stack, Typography, Alert, LinearProgress } from '@mui/material';
import {
  CheckCircleOutline,
  WarningAmber,
  ErrorOutline,
  ArrowForward,
} from '@mui/icons-material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { checklist, reviewNotices } from './heat-review';
import type { calculateHeat, HeatAssessment } from 'core/utils/heat-assessment';
import type { heatWizardSections } from './heat-wizard-flow';
import { Explain } from './HeatResultComparison';
import { HeatResultTable, unit } from './HeatResultTable';
import { marginText } from './HeatCriteriaPanel';

export const reviewParts = [
  '4.1.1 Pendências de preenchimento',
  '4.1.2 Alertas técnicos',
  '4.1.3 Pontos de atenção dos resultados',
  '4.1.4 Conferência por etapa',
  '4.1.5 Preparação para a revisão profissional',
];
export function HeatReview({
  a,
  result: r,
  sections,
  readOnly,
  select,
  locate,
  collectorMissing,
  timingError,
  needsDate,
  measuredOn,
  applicationPanel,
  route = 0,
}: {
  a: HeatAssessment;
  result: ReturnType<typeof calculateHeat>;
  sections: ReturnType<typeof heatWizardSections>;
  readOnly: boolean;
  select: (step: number, id: string) => void;
  locate: (field: string) => void;
  collectorMissing?: boolean;
  timingError?: string;
  needsDate: boolean;
  measuredOn?: string;
  applicationPanel?: React.ReactNode;
  route?: number;
}) {
  const rows = checklist(sections, r, a, timingError, collectorMissing);
  const missing = rows.filter((x) => x.problems.length);
  const count = missing.reduce((sum, x) => sum + x.problems.length, 0);
  const complete = rows.length - missing.length;
  const progress = rows.length ? (100 * complete) / rows.length : 0;
  const notices = reviewNotices(a, r, measuredOn);
  const { calibration, alerts, attention, calibrationInfo } = notices;
  const findings = notices.findings.filter(
    (x, i, all) =>
      !alerts.some((y) => y.id === x.id && y.message === x.message) &&
      all.findIndex((y) => y.id === x.id && y.message === x.message) === i,
  );

  const pending =
    count === 0
      ? (applicationPanel ? 'Preenchimento completo · aplicação pendente' : 'Sem pendências de preenchimento')
      : (missing.every((x) => x.id === 'procedure')
          ? count === 1
            ? '1 confirmação pendente'
            : count + ' confirmações pendentes'
          : count === 1
            ? '1 pendência'
            : count + ' pendências') +
        ' em ' +
        missing.length +
        (missing.length === 1 ? ' item' : ' itens');
  const items = sections.slice(0, 3).flatMap((group, step) =>
    group.map((item, i) => ({
      id: item.id,
      step,
      label: step + 1 + '.' + (i + 1) + ' ' + item.title,
    })),
  );
  const n = r.nho06;
  const preliminary = !r.valid || !!timingError;
  const preview =
    !timingError &&
    (r.valid ||
      (r.missing.length > 0 &&
        r.missing.every((x) =>
          ['representative', 'stabilized'].includes(x.field),
        )));
  const outcomes = [
    {
      id: 'nr15',
      label: 'NR-15',
      data: r.nr15,
      reason: r.nr15.outOfScope
        ? 'Fora do escopo'
        : r.nr15.scopeMissing.length
          ? 'Verificar aplicabilidade'
          : '',
    },
    {
      id: 'nr9',
      label: 'NR-9',
      data: r.nr9,
      reason: r.nr9.clothingPending ? 'Ajuste pendente' : '',
    },
    { id: 'nho06', label: 'NHO 06', data: n, reason: '' },
  ];
  function block(i: number, content: React.ReactNode) {
    if (route && route !== i) return null;
    return (
      <Stack spacing={2} data-heat-target={i}>
        <Typography component="h3" fontWeight={700}>
          {reviewParts[i - 1]}
        </Typography>
        {content}
      </Stack>
    );
  }
  function line(
    label: string,
    status: string,
    action: () => void,
    warn = false,
    ok = false,
  ) {
    return (
      <SActionButton
        appearance="command"
        onClick={action}
        sx={{
          display: 'flex',
          width: '100%',
          gap: 2,
          py: 2,
          borderBottom: 1,
          borderColor: 'divider',
          whiteSpace: 'normal',
          textAlign: 'left',
          height: 'auto',
        }}
      >
        <Box component="span" sx={{ flex: 1 }}>
          {label}
        </Box>
        {warn ? (
          <ErrorOutline color="warning" fontSize="small" />
        ) : ok ? (
          <CheckCircleOutline color="success" fontSize="small" />
        ) : null}
        {status}
        <ArrowForward fontSize="small" />
      </SActionButton>
    );
  }
  return (
    <Stack
      spacing={6}
      sx={{
        minWidth: 0,
        overflowWrap: 'anywhere',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {!route && (
        <Stack data-heat-target={0} spacing={2} role="status">
          <Typography fontWeight={700}>
            {complete} de {rows.length} itens preenchidos ·{' '}
            {progress.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
          </Typography>
          <LinearProgress
            aria-label="Preenchimento da coleta e do contexto técnico"
            variant="determinate"
            value={progress}
            sx={{ height: 6, borderRadius: 2 }}
          />
          <Stack direction="row" gap={3} flexWrap="wrap">
            <Typography variant="body2">
              {count ? (
                <ErrorOutline
                  color="error"
                  sx={{ verticalAlign: 'middle', mr: 1, fontSize: 18 }}
                />
              ) : (
                <CheckCircleOutline
                  color="success"
                  sx={{ verticalAlign: 'middle', mr: 1, fontSize: 18 }}
                />
              )}
              <strong>{pending}</strong>
            </Typography>
            {!!alerts.length && (
              <Typography variant="body2">
                <WarningAmber
                  color="warning"
                  sx={{ verticalAlign: 'middle', mr: 1, fontSize: 18 }}
                />
                {attention}
              </Typography>
            )}
          </Stack>
        </Stack>
      )}
      {block(
        1,
        <>
          {applicationPanel}
          {!count && !!route && <Typography>{pending}</Typography>}
          {missing.map((x) => (
            <Stack
              key={x.id}
              spacing={2}
              sx={{ borderLeft: 3, borderColor: 'error.main', pl: 3 }}
            >
              <Typography fontWeight={700}>Pendência · {x.label}</Typography>
              {x.problems.map(({ field, message }, i) => {
                const label = readOnly
                  ? 'Consultar'
                  : x.id === 'procedure'
                    ? 'Conferir'
                    : 'Corrigir';
                return (
                  <Stack
                    key={i}
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={2}
                    flexWrap="wrap"
                  >
                    <Typography sx={{ flex: '1 1 260px' }}>
                      {message}
                    </Typography>
                    <SActionButton
                      appearance="glass"
                      aria-label={label + ' ' + x.label + ' — ' + message}
                      onClick={() =>
                        field && !readOnly
                          ? locate(field)
                          : select(x.step, x.id)
                      }
                    >
                      {label} <ArrowForward fontSize="small" />
                    </SActionButton>
                  </Stack>
                );
              })}
            </Stack>
          ))}
          <Explain title="Por que conferir a coleta antes de concluir?">
            <Typography>
              A estabilização permite avaliar se as leituras representam a
              condição térmica examinada. A composição dos 60 minutos críticos
              determina o peso de cada situação na média. Confira as evidências
              de campo antes de confirmar esses dois pontos em 2.4.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        2,
        <>
          {!alerts.length && (
            <Typography>{attention}</Typography>
          )}
          {items.map((item) => {
            const group = alerts.filter((x) => x.id === item.id);
            return group.length ? (
              <Alert
                key={item.id}
                severity="warning"
                sx={{ '& .MuiAlert-message': { width: '100%' } }}
              >
                <Typography fontWeight={700}>
                  Alerta técnico · {item.label}
                </Typography>
                {item.id === 'equipment' && (
                  <HeatResultTable
                    rows={[
                      ['Coleta', calibration.collection || 'A conferir'],
                      ['Calibração', calibration.calibration || 'A conferir'],
                    ]}
                  />
                )}
                {group.map((x) => (
                  <Typography key={x.message}>{x.message}</Typography>
                ))}
                <SActionButton
                  appearance="glass"
                  sx={{ mt: 2 }}
                  aria-label={'Conferir ' + item.label}
                  onClick={() => select(item.step, item.id)}
                >
                  {readOnly ? 'Consultar' : 'Conferir'}{' '}
                  <ArrowForward fontSize="small" />
                </SActionButton>
              </Alert>
            ) : null;
          })}
          {calibrationInfo && (
            <Typography variant="body2">
              {calibrationInfo}
            </Typography>
          )}
        </>,
      )}
      {block(
        3,
        <>
          <Typography fontWeight={700}>
            {preliminary
              ? 'Prévia para conferência'
              : 'Resultados · Comparação das médias com os limites de exposição'}
          </Typography>
          {outcomes.map(({ id, label, data, reason }) => {
            const margin =
              preview && !reason && data.value != null && data.limit != null
                ? data.limit - data.value
                : null;
            return (
              <Box key={id}>
                {line(
                  label,
                  margin == null
                    ? reason || 'Comparação pendente'
                    : marginText(margin),
                  () => select(2, id),
                  margin != null && margin < -1e-9,
                )}
                {findings
                  .filter((x) => x.id === id)
                  .map((x) => (
                    <Typography variant="body2" key={x.message}>
                      {x.message}
                    </Typography>
                  ))}
              </Box>
            );
          })}
          {line(
            'Valor teto · NHO 06',
            n.ceilingExceeded
              ? 'Teto ultrapassado'
              : n.ceilingPending || !n.ceiling.length
                ? 'Verificação pendente'
                : 'Nenhuma ultrapassagem',
            () => select(2, 'nho06'),
            n.ceilingExceeded,
            !n.ceilingExceeded && !n.ceilingPending && !!n.ceiling.length,
          )}
          <Explain
            title="Qual é a diferença entre pendência, alerta e ultrapassagem?"
            context={`${pending} · ${alerts.length ? attention : 'Sem alertas técnicos'}`}
          >
            <Typography>
              Uma pendência indica um dado ou uma confirmação que falta. Um
              alerta pede conferência técnica. Uma ultrapassagem descreve a
              exposição e pode ocorrer mesmo com a ficha completa. Confira as
              medidas indicadas no resultado correspondente.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        4,
        <>
          {['Coleta', 'Contexto técnico'].map((label, step) => {
            const group = rows.filter((x) => x.step === step);
            return (
              <Box key={label}>
                <Typography fontWeight={700}>
                  {step + 1}. {label} ·{' '}
                  {group.filter((x) => !x.problems.length).length} de{' '}
                  {group.length} preenchidos
                </Typography>
                {group.map((x) => {
                  const warning = alerts.some((y) => y.id === x.id);
                  return (
                    <Box key={x.id}>
                      {line(
                        x.label,
                        x.problems.length
                          ? x.id === 'procedure' && x.problems.length > 1
                            ? x.problems.length + ' confirmações pendentes'
                            : 'Pendente'
                          : warning
                            ? 'Preenchido com alerta'
                            : 'Preenchido',
                        () => select(x.step, x.id),
                        warning || !!x.problems.length,
                        true,
                      )}
                    </Box>
                  );
                })}
              </Box>
            );
          })}
        </>,
      )}
      {block(
        5,
        <>
          <Typography fontWeight={700}>
            {readOnly
              ? 'Consulta da revisão'
              : missing.length || needsDate
                ? 'Revisão profissional aguardando conferência'
                : 'Revisão profissional · 4.2'}
          </Typography>
          {missing.map((x) => (
            <Typography key={x.id}>
              {x.label} ·{' '}
              {x.problems.length === 1
                ? '1 pendência'
                : x.problems.length + ' pendências'}
            </Typography>
          ))}
          {needsDate && (
            <Typography>
              A data é opcional para salvar a ficha e necessária para adotar a
              revisão. Confira o item 1.1.
            </Typography>
          )}
          {alerts.length > 0 && (
            <Typography>
              Confira{' '}
              {alerts.length === 1 ? 'o alerta técnico' : 'os alertas técnicos'}{' '}
              em{' '}
              {items
                .filter((item) => alerts.some((x) => x.id === item.id))
                .map((x) => x.label)
                .join(' · ')}
              .
            </Typography>
          )}
          {!readOnly && !missing.length && !needsDate && (
            <Typography>
              Confira os resultados e as declarações no item 4.2.
            </Typography>
          )}
          <Explain title="O que significa concluir a revisão profissional?">
            <Typography>
              O preenchimento indica quais dados estão disponíveis. Cabe ao
              responsável avaliar a representatividade da coleta, interpretar os
              resultados e verificar as declarações do item 4.2. Se os dados
              mudarem, confira novamente as confirmações afetadas antes de
              adotar a revisão.
            </Typography>
          </Explain>
        </>,
      )}
    </Stack>
  );
}
