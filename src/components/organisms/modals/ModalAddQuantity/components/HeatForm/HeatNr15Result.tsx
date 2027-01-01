import React from 'react';
import { Box, Link, Stack, Typography } from '@mui/material';
import {
  calculateHeat,
  HeatAssessment,
  HEAT_CLOTHING,
} from 'core/utils/heat-assessment';
import { HEAT_TABLES } from 'core/utils/heat-tables';

import { fmt, unit, HeatResultTable } from './HeatResultTable';
export const nr15Titles = {
  CHARACTERIZED:
    'Insalubridade caracterizada em grau médio (20%) por exposição ao calor',
  NOT_CHARACTERIZED:
    'Insalubridade não caracterizada pelo critério quantitativo avaliado',
  PENDING: 'Conclusão de insalubridade pendente de avaliação profissional',
  INCONCLUSIVE:
    'Conclusão de insalubridade inconclusiva por insuficiência de informações',
  OUT_OF_SCOPE: 'Exposição fora do campo de aplicação do Anexo 3',
};
const nr = '/biblioteca/nr15-texto-oficial-2025.pdf#page=';
export function HeatNr15Result({
  a,
  result,
}: {
  a: HeatAssessment;
  result: ReturnType<typeof calculateHeat>;
}) {
  const { metabolism, minutes, raw, missing } = result;
  const {
    adjustment,
    status,
    limit,
    limitMetabolism: ref,
    value,
    relation,
    outOfScope,
    scopeMissing,
  } = result.nr15;
  const index = HEAT_TABLES.limit.findIndex((row) => row[0] === ref);
  const previous = HEAT_TABLES.limit[index - 1];
  const clothing = HEAT_CLOTHING.find((c) => c.id === a.clothing);
  const preliminary = status === 'PENDING' || status === 'INCONCLUSIVE';
  const applicable = !outOfScope && !scopeMissing.length;
  const above = relation === 'ABOVE';
  const equal = relation === 'EQUAL';
  const diff = value != null && limit != null ? Math.abs(value - limit) : null;
  const difference =
    diff == null
      ? 'Pendente'
      : equal
        ? 'Igual ao limite'
        : (diff < 0.00005 ? 'Menos de 0,0001' : fmt(diff)) +
          ' °C ' +
          (above ? 'acima' : 'abaixo') +
          ' do limite';
  const scope =
    a.environment === 'CLOSED'
      ? 'em ambiente fechado' +
        (a.artificialSource === 'YES' ? ', com fonte artificial de calor' : '')
      : 'a céu aberto, com fonte artificial de calor';
  const rows = [
    ['Tempo total', unit(minutes, 'min')],
    ['Taxa metabólica média', unit(metabolism, 'W')],
    [
      'Taxa de referência do Quadro 1',
      ref == null && metabolism != null ? 'Fora da tabela' : unit(ref, 'W'),
    ],
    ['IBUTG médio sem ajuste', unit(raw, '°C')],
    [
      'Ajuste por vestimenta · NHO 06 (2017)',
      (adjustment != null && adjustment > 0 ? '+' : '') +
        unit(adjustment, '°C'),
    ],
    ['IBUTG considerado', unit(value, '°C')],
    ['Limite de exposição', unit(limit, '°C')],
  ];
  return (
    <Stack spacing={5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}>
        <Typography variant="body2">
          NR-15 · Anexo 3 · Exposição ao calor
          {preliminary ? ' · Resultado preliminar' : ''}
        </Typography>
        <Typography variant="h6">
          {nr15Titles[status as keyof typeof nr15Titles]}
        </Typography>
        {applicable && diff != null && (
          <Typography
            fontWeight={700}
            color={
              preliminary
                ? 'text.primary'
                : above
                  ? 'error.main'
                  : equal
                    ? 'text.primary'
                    : 'success.main'
            }
          >
            {difference}
          </Typography>
        )}
      </Box>
      {applicable && (
        <>
          <HeatResultTable rows={rows} />
          <Box>
            <Typography fontWeight={700}>
              Determinação do limite de exposição
            </Typography>
            <Typography>
              {metabolism == null
                ? 'A determinação do limite depende da taxa metabólica média dos 60 minutos críticos.'
                : ref == null || limit == null
                  ? 'A taxa metabólica média está fora do intervalo do Quadro 1. É necessária avaliação técnica específica, sem extrapolação.'
                  : ref === metabolism
                    ? 'A taxa metabólica média de ' +
                      fmt(metabolism) +
                      ' W corresponde diretamente ao limite de ' +
                      fmt(limit) +
                      ' °C no Quadro 1 do Anexo 3 da NR-15.'
                    : 'A taxa metabólica média de ' +
                      fmt(metabolism) +
                      ' W está entre ' +
                      fmt(previous[0]) +
                      ' W (' +
                      fmt(previous[1]) +
                      ' °C) e ' +
                      fmt(ref) +
                      ' W (' +
                      fmt(limit) +
                      ' °C) do Quadro 1. Conforme o item 9 da NHO 06 (2017), a taxa imediatamente superior, de ' +
                      fmt(ref) +
                      ' W, define o limite de ' +
                      fmt(limit) +
                      ' °C, sem interpolação.'}
            </Typography>
          </Box>
        </>
      )}
      <Box>
        <Typography fontWeight={700}>Fundamentação técnica</Typography>
        {outOfScope ? (
          <Typography>
            {a.routine === 'NON_ROUTINE'
              ? 'A exposição eventual ou não rotineira, sem ocorrência diária, fica excluída da avaliação pelo item 2.4.1 do Anexo 3.'
              : 'O trabalho a céu aberto sem fonte artificial de calor está fora do campo de aplicação do Anexo 3, conforme o item 1.1.1.'}
          </Typography>
        ) : (
          <>
            {scopeMissing.map((m) => (
              <Typography key={m}>{m}</Typography>
            ))}
            {applicable && (
              <Typography>
                A exposição ao calor integra a rotina diária {scope}.
              </Typography>
            )}
            {a.situations.map(
              (s, i) =>
                s.task.trim() && (
                  <Typography key={i}>
                    {[
                      s.location,
                      unit(result.situations[i].minutes, 'min'),
                      s.task,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Typography>
                ),
            )}
            {applicable && result.valid && clothing && (
              <Typography>
                Nos 60 minutos críticos, o IBUTG médio foi de {unit(raw, '°C')}.
                Para a vestimenta considerada ({clothing.label.toLowerCase()}
                {a.hood ? ', com capuz' : ''}),{' '}
                {adjustment === 0
                  ? 'o valor permaneceu inalterado'
                  : 'o ajuste de ' +
                    unit(adjustment, '°C') +
                    ' resultou em ' +
                    unit(value, '°C')}
                .
              </Typography>
            )}
            {missing.map((m, i) => (
              <Typography key={i}>{m.message}</Typography>
            ))}
          </>
        )}
      </Box>
      <Box>
        <Typography
          variant="h6"
          component="h3"
          sx={{
            fontWeight: 800,
            '&&': {
              color: (theme) => theme.palette.primary.main + ' !important',
            },
          }}
        >
          {preliminary ? 'O que falta para concluir' : 'Conclusão'}
        </Typography>
        <Typography>
          {status === 'INCONCLUSIVE'
            ? 'Os elementos disponíveis são insuficientes para concluir a avaliação. Consulte as pendências no item 4.1.'
            : status === 'PENDING'
              ? 'A revisão profissional do item 4.2 está pendente.'
              : outOfScope
                ? 'O critério quantitativo do Anexo 3 não se aplica às condições examinadas.'
                : 'O IBUTG de ' +
                  unit(value, '°C') +
                  (above
                    ? ' ultrapassou o limite de '
                    : equal
                      ? ' igualou, sem ultrapassar, o limite de '
                      : ' permaneceu abaixo do limite de ') +
                  unit(limit, '°C') +
                  (above
                    ? ', caracterizando insalubridade em grau médio pelo Anexo 3.'
                    : '. Nas condições examinadas, não se caracteriza insalubridade por calor pelo critério quantitativo do Anexo 3.')}
        </Typography>
      </Box>
      <Box component="details">
        <Box component="summary" sx={{ cursor: 'pointer', fontWeight: 700 }}>
          Base técnica e legal
        </Box>
        <Stack spacing={2} sx={{ mt: 3 }}>
          <Link target="_blank" rel="noopener noreferrer" href={nr + '5'}>
            NR-15 · Anexo 3 · Campo de aplicação e critérios de avaliação (itens
            1 e 2)
          </Link>
          <Link
            target="_blank"
            rel="noopener noreferrer"
            href={
              nr +
              ([175, 178, 182, 325, 332, 339, 606].includes(ref ?? -1)
                ? '7'
                : '6')
            }
          >
            NR-15 · Anexo 3 · Quadro 1 · Limites de exposição
          </Link>
          <Typography variant="body2">
            O item 2.1 do Anexo 3 remete à NHO 06 da Fundacentro, 2ª edição
            (2017). O Quadro 2 fundamenta o ajuste por vestimenta. O item 9 orienta a escolha da taxa tabelada para valores
            intermediários.
          </Typography>

        </Stack>
      </Box>
    </Stack>
  );
}
