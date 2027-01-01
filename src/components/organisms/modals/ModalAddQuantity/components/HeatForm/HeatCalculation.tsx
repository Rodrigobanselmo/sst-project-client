import React from 'react';
import { Box, Stack, Typography, Divider } from '@mui/material';
import {
  calculateHeat,
  HeatAssessment,
  HEAT_CLOTHING,
  heatNumber,
  heatPoint,
  heatSensors,
  HeatSituation,
} from 'core/utils/heat-assessment';

const fmt = (x: number | null) =>
  x == null ? '—' : x.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
const sign = (x: number) => (x < 0 ? '− ' + fmt(-x) : '+ ' + fmt(x));
const highlight = { color: 'primary.main', fontWeight: 700 };
function readings(s: HeatSituation, mean: number | null) {
  if (mean == null) return 'IBUTG pendente · confira as leituras no item 1.3';
  if (s.mode === 'DIRECT') return 'IBUTG direto do medidor';
  const average = (values: (number | null)[]) =>
    '(' + values.map(fmt).join(' + ') + ') ÷ ' + values.length;
  const formula = (v: string[]) =>
    s.solar === 'YES'
      ? '0,7 × ' + v[0] + ' + 0,2 × ' + v[1] + ' + 0,1 × ' + v[2]
      : '0,7 × ' + v[0] + ' + 0,3 × ' + v[1];
  if (s.mode === 'DETAILED') {
    const { averages, count } = heatSensors(s);
    return (
      averages
        .map(
          ({ key, mean }) =>
            key.toUpperCase() +
            ' = ' +
            average(
              (s.sensors ?? []).slice(-count).map((r) => heatNumber(r[key])),
            ) +
            ' = ' +
            fmt(mean) +
            ' °C',
        )
        .join('\n') +
      '\nIBUTG = ' +
      formula(averages.map((x) => fmt(x.mean)))
    );
  }
  if (s.mode === 'VARIABLE') {
    const samples = s.samples ?? [];
    return (
      samples
        .map(
          (r, i) =>
            'Leitura ' +
            (i + 1) +
            ' = ' +
            formula([r.tbn, r.tg, r.tbs].map((v) => fmt(heatNumber(v)))) +
            ' = ' +
            fmt(heatPoint(s, r)) +
            ' °C',
        )
        .join('\n') +
      '\nMédia = ' +
      average(samples.map((r) => heatPoint(s, r)))
    );
  }
  return 'Média = ' + average(s.readings.map(heatNumber));
}
export function HeatCalculation({
  a,
  result,
}: {
  a: HeatAssessment;
  result: ReturnType<typeof calculateHeat>;
}) {
  const clothes = HEAT_CLOTHING.find((c) => c.id === a.clothing);
  const rows = result.situations;
  function weighted(key: 'mean' | 'metabolism', total: number | null) {
    if (total == null) return 'Aguardando dados';
    const sum = rows.reduce((n, r) => n + r[key]! * r.minutes!, 0);
    return (
      '(' +
      rows.map((r) => fmt(r[key]) + ' × ' + fmt(r.minutes)).join(' + ') +
      ') ÷ 60 = ' +
      fmt(sum) +
      ' ÷ 60 = '
    );
  }
  return (
    <Stack
      spacing={5}
      sx={{ overflowWrap: 'anywhere', fontVariantNumeric: 'tabular-nums' }}
    >
      <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}>
        <Typography variant="h6">
          IBUTG ajustado por vestimenta (NHO 06 de 2025){' '}
          <Box component="strong" sx={result.value == null ? {} : highlight}>
            {result.value == null ? 'Pendente' : fmt(result.value) + ' °C'}
          </Box>
        </Typography>
        <Typography>
          Tempo total · {fmt(result.minutes)} min · Metabolismo médio ·{' '}
          {result.metabolism == null
            ? 'Pendente'
            : fmt(result.metabolism) + ' W'}
        </Typography>
      </Box>
      {rows.map((r, i) => {
        const s = a.situations[i];
        const count =
          s.mode === 'VARIABLE'
            ? (s.samples?.length ?? 0)
            : !s.mode || s.mode === 'SIMPLE'
              ? s.readings.length
              : 0;
        const equation = (
          <Typography sx={{ whiteSpace: 'pre-line' }}>
            {readings(s, r.mean)}
            {r.mean != null && <strong> = {fmt(r.mean)} °C</strong>}
          </Typography>
        );
        return (
          <Box key={i}>
            <Typography fontWeight={700}>
              Situação {i + 1} · {s.location || 'Local pendente'} ·{' '}
              {fmt(r.minutes)} min
            </Typography>
            <Typography variant="body2">
              {s.task || 'Atividade pendente'} · {fmt(r.metabolism)} W
            </Typography>
            {count > 8 && r.mean != null ? (
              <details>
                <summary style={{ cursor: 'pointer' }}>
                  Média de {count} leituras · <strong>{fmt(r.mean)} °C</strong>{' '}
                  · Ver cálculo
                </summary>
                {equation}
              </details>
            ) : (
              equation
            )}
          </Box>
        );
      })}
      <Divider />
      <Box>
        <Typography fontWeight={700}>
          Ponderação pelo tempo de permanência
        </Typography>
        <Typography>
          Tempo ·{' '}
          {rows.some((r) => r.minutes == null)
            ? 'Duração pendente'
            : rows.map((r) => fmt(r.minutes)).join(' + ') +
              ' = ' +
              fmt(result.minutes) +
              ' min'}
        </Typography>
        <Typography>
          IBUTG ponderado sem ajuste por vestimenta ·{' '}
          {weighted('mean', result.raw)}
          {result.raw != null && (
            <Box component="strong" sx={highlight}>
              {fmt(result.raw)} °C
            </Box>
          )}
        </Typography>
        <Typography>
          Metabolismo médio · {weighted('metabolism', result.metabolism)}
          {result.metabolism != null && (
            <strong>{fmt(result.metabolism)} W</strong>
          )}
        </Typography>
      </Box>
      <Box>
        <Typography fontWeight={700}>Ajuste por vestimenta por critério</Typography>
        <Typography>
          {clothes
            ? clothes.label +
              ' (' +
              sign(clothes.nho) +
              ' °C)' +
              (a.hood ? ' e capuz (+ 1 °C)' : '')
            : 'Vestimenta pendente'}
        </Typography>
        {([['NR-15 · NHO 06 (2017)', result.nr15], ['NR-9 · Quadro 4', result.nr9]] as const).map(([label, criterion]) => (
          <Typography key={label}>
            {label} · {criterion.value == null || criterion.adjustment == null ? 'Ajuste pendente' :
              fmt(result.raw) + ' ' + sign(criterion.adjustment) + ' = ' + fmt(criterion.value) + ' °C'}
          </Typography>
        ))}
        {result.value != null && result.adjustment != null && (
          <Typography>
            NHO 06 (2025) · {fmt(result.raw)} {sign(result.adjustment)} ={' '}
            <Box component="strong" sx={highlight}>
              {fmt(result.value)} °C
            </Box>
          </Typography>
        )}
      </Box>
      <Typography variant="caption" color="text.secondary">
        Os cálculos usam a precisão original. Os valores exibidos são
        arredondados para até quatro casas decimais.
      </Typography>
    </Stack>
  );
}
