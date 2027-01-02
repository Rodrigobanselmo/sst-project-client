import { HeatResultShortcut } from './HeatResultShortcut';
import { HeatResultHeading } from './HeatResultHeading';
import { Explain, ComparisonPlot } from './HeatResultComparison';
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
export const nr15Parts = [
  '3.2.1 Aplicabilidade do Anexo 3',
  '3.2.2 Determinação do limite de exposição',
  '3.2.3 Comparação com o limite de exposição',
  '3.2.4 Fundamentação técnica',
  '3.2.5 Conclusão de insalubridade',
];

export function HeatNr15Result({
  a,
  result,
  route = 0,
  reviewPreview,
  navigate,
  readOnly = false,
}: {
  a: HeatAssessment;
  result: ReturnType<typeof calculateHeat>;
  route?: number;
  reviewPreview?: 'proposed' | 'adopted' | 'unavailable';
  navigate?: (step: number, id: string) => void;
  readOnly?: boolean;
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
  const previous = index > 0 ? HEAT_TABLES.limit[index - 1] : undefined;
  const clothing = HEAT_CLOTHING.find((c) => c.id === a.clothing);
  const scopeKnown =
    a.routine === 'DAILY' &&
    (a.environment === 'CLOSED' ||
      (a.environment === 'OPEN' && a.artificialSource === 'YES'));
  const applicable = !outOfScope && scopeKnown;
  const above = relation === 'ABOVE';
  const equal = relation === 'EQUAL';
  const comparable =
    applicable &&
    !scopeMissing.length &&
    relation != null &&
    value != null &&
    limit != null;
  const diff = comparable ? Math.abs(value - limit) : null;
  const amount =
    diff == null ? '' : diff < 0.00005 ? 'Menos de 0,0001' : fmt(diff);
  const difference =
    diff == null
      ? 'Comparação pendente'
      : equal
        ? 'Igual ao limite'
        : amount + ' °C ' + (above ? 'acima' : 'abaixo') + ' do limite';
  const decision =
    status === 'PENDING'
      ? 'Conclusão profissional pendente'
      : status === 'INCONCLUSIVE'
        ? 'Conclusão inconclusiva por insuficiência de informações'
        : nr15Titles[status as keyof typeof nr15Titles];
  const environment = {
    CLOSED: 'Fechado',
    OPEN: 'A céu aberto',
    UNKNOWN: 'A definir',
  }[a.environment];
  const source = { YES: 'Presente', NO: 'Ausente', UNKNOWN: 'A definir' }[
    a.artificialSource
  ];
  const routine = {
    DAILY: 'Integra a rotina diária',
    NON_ROUTINE: 'Eventual ou não rotineira, sem exposição diária',
    UNKNOWN: 'A definir',
  }[a.routine];
  const exclusions = [
    a.environment === 'OPEN' &&
      a.artificialSource === 'NO' &&
      'O trabalho a céu aberto sem fonte artificial de calor está fora do campo de aplicação do Anexo 3, conforme o item 1.1.1.',
    a.routine === 'NON_ROUTINE' &&
      'A exposição eventual ou não rotineira sem ocorrência diária é desconsiderada na avaliação quantitativa pelo item 2.4.1.',
  ]
    .filter(Boolean)
    .join(' ');
  const scopeText = outOfScope
    ? exclusions
    : !scopeKnown
      ? 'Confira as condições do ambiente e a frequência da exposição em 2.2 antes de determinar a aplicabilidade.'
      : 'A exposição ao calor integra a rotina diária ' +
        (a.environment === 'CLOSED' ? 'em ambiente fechado' : 'a céu aberto') +
        (a.artificialSource === 'YES'
          ? ', com fonte artificial de calor.'
          : '.');
  const comparison = comparable
    ? 'O IBUTG de ' +
      unit(value, '°C') +
      (above
        ? ' ultrapassou o limite de '
        : equal
          ? ' igualou, sem ultrapassar, o limite de '
          : ' permaneceu abaixo do limite de ') +
      unit(limit, '°C') +
      '.'
    : '';
  const reasoning = (
    <>
      <Typography variant="body2">{scopeText}</Typography>
      {a.situations.map(
        (s, i) =>
          s.task.trim() && (
            <Typography key={s.id} variant="body2">
              <strong>
                {s.location || 'Situação ' + (i + 1)} ·{' '}
                {unit(result.situations[i]?.minutes ?? null, 'min')}
              </strong>{' '}
              — {s.task}
            </Typography>
          ),
      )}
      {applicable && result.valid && clothing && (
        <Typography variant="body2">
          Nos 60 minutos críticos, o IBUTG médio foi de {unit(raw, '°C')}. Para
          a vestimenta considerada ({clothing.label.toLowerCase()}
          {a.hood ? ', com capuz' : ''}),{' '}
          {adjustment === 0
            ? 'o valor permaneceu inalterado'
            : adjustment == null
              ? 'o ajuste depende de análise específica'
              : 'o ajuste de ' +
                unit(adjustment, '°C') +
                ' resultou em ' +
                unit(value, '°C')}
          .
        </Typography>
      )}
      {comparable && (
        <Typography variant="body2">
          {!result.valid ? 'Na comparação preliminar, a' : 'A'} taxa metabólica
          média de {unit(metabolism, 'W')} corresponde à referência de{' '}
          {unit(ref, 'W')} do Quadro 1. {comparison}
        </Typography>
      )}
      {!outOfScope &&
        [...scopeMissing, ...missing.map((m) => m.message)].map((m, i) => (
          <Typography key={i} variant="body2">
            {m}
          </Typography>
        ))}
    </>
  );
  if (reviewPreview) {
    const proposed = reviewPreview === 'proposed' && status === 'PENDING';
    const outcome = !proposed
      ? status
      : outOfScope
        ? 'OUT_OF_SCOPE'
        : !result.valid || !comparable
          ? 'INCONCLUSIVE'
          : above
            ? 'CHARACTERIZED'
            : 'NOT_CHARACTERIZED';
    return (
      <Stack spacing={2} sx={{ borderLeft: 2, borderColor: 'divider', pl: 4 }}>
        <Typography variant="body2" fontWeight={700}>
          {reviewPreview === 'adopted'
            ? 'Conclusão adotada'
            : reviewPreview === 'unavailable' || outcome === 'INCONCLUSIVE'
              ? 'Avaliação para conferência'
              : 'Prévia da conclusão · Ainda não formalizada'}
        </Typography>
        <Typography fontWeight={700}>
          {nr15Titles[outcome as keyof typeof nr15Titles]}
        </Typography>
        {reasoning}
        {outOfScope && (
          <Typography>
            O critério quantitativo do Anexo 3 não se aplica às condições
            examinadas.
          </Typography>
        )}
        {outcome === 'INCONCLUSIVE' && (
          <Typography>
            Confira as limitações da avaliação e as pendências em 4.1 antes de
            concluir.
          </Typography>
        )}
      </Stack>
    );
  }
  const tablePage = [175, 178, 182, 325, 332, 339, 606].includes(ref ?? -1)
    ? 7
    : 6;
  function shortcut(step: number, id: string, label: string) {
    return (
      navigate && (
        <HeatResultShortcut label={label} onClick={() => navigate(step, id)} />
      )
    );
  }
  function block(i: number, content: React.ReactNode) {
    if (route && route !== i) return null;
    return (
      <Stack data-heat-target={i} spacing={2}>
        <Typography component="h3" variant="body1" fontWeight={700}>
          {nr15Parts[i - 1]}
        </Typography>
        {content}
      </Stack>
    );
  }
  return (
    <Stack
      spacing={6}
      sx={{
        minWidth: 0,
        overflowWrap: 'anywhere',
        fontVariantNumeric: 'tabular-nums',
        '& a': { color: 'inherit', textDecoration: 'underline' },
      }}
    >
      {!route && (
        <HeatResultHeading
          state={
            outOfScope
              ? 'Não aplicável'
              : !comparable
                ? 'Pendente'
                : result.valid
                  ? 'Disponível'
                  : 'Preliminar'
          }
          metrics={comparable ? { value, limit } : undefined}
        >
          {!comparable && (
            <Typography fontWeight={700}>
              {outOfScope
                ? 'Critério quantitativo não aplicável'
                : 'Resultado quantitativo pendente'}
            </Typography>
          )}
          {comparable && (
            <Typography variant="body1">
              <Box
                component="span"
                sx={{
                  color: above
                    ? 'error.main'
                    : equal
                      ? 'text.primary'
                      : 'success.main',
                }}
              >
                ●
              </Box>{' '}
              <strong>{difference}</strong> ·{' '}
              {result.valid
                ? 'Resultado quantitativo disponível'
                : 'Resultado quantitativo preliminar'}
            </Typography>
          )}
          <Typography variant="body2">
            <strong>{decision}</strong>
          </Typography>
        </HeatResultHeading>
      )}
      {block(
        1,
        <>
          <HeatResultTable
            rows={[
              ['Ambiente', environment],
              ['Fonte artificial de calor', source],
              ['Exposição', routine],
              [
                'Aplicabilidade',
                outOfScope
                  ? 'Não aplicável'
                  : applicable
                    ? 'Aplicável'
                    : 'A definir',
              ],
            ]}
          />
          <Explain
            title={
              outOfScope
                ? 'Por que o critério quantitativo não se aplica?'
                : applicable
                  ? 'Por que o Anexo 3 se aplica a esta situação?'
                  : 'O que determina a aplicabilidade?'
            }
          >
            <Typography variant="body2">{scopeText}</Typography>
            <Typography variant="body2">
              O Anexo 3 abrange ambientes fechados ou com fonte artificial de
              calor. A análise de aplicabilidade considera também a rotina de
              exposição. A exclusão deste critério não dispensa a avaliação
              preventiva.
            </Typography>
          </Explain>
          {shortcut(1, 'environment', 'Conferir condições do ambiente em 2.2')}
        </>,
      )}
      {block(
        2,
        !applicable ? (
          <Typography variant="body2">{scopeText}</Typography>
        ) : (
          <>
            <Typography variant="body2">
              Taxa metabólica média · <strong>{unit(metabolism, 'W')}</strong> ·{' '}
              {unit(minutes, 'min')}
            </Typography>
            {metabolism != null && ref != null && limit != null && (
              <HeatResultTable
                rows={[
                  ...(previous && metabolism !== ref
                    ? [[fmt(previous[0]) + ' W', unit(previous[1], '°C')]]
                    : []),
                  [
                    fmt(ref) + ' W · Referência do Quadro 1 ✓',
                    unit(limit, '°C'),
                  ],
                ]}
              />
            )}
            {metabolism == null ? (
              <Typography>
                A determinação do limite depende da taxa metabólica média dos 60
                minutos críticos.
              </Typography>
            ) : ref == null || limit == null ? (
              <Typography>
                A taxa metabólica média está fora do intervalo do Quadro 1. É
                necessária avaliação técnica específica, sem extrapolação.
              </Typography>
            ) : ref === metabolism ? (
              <Typography variant="body2">
                A taxa metabólica média de {fmt(metabolism)} W corresponde
                diretamente ao limite de {fmt(limit)} °C no Quadro 1.
              </Typography>
            ) : (
              <Explain
                title={
                  'Por que utilizar ' +
                  fmt(ref) +
                  ' W para uma média de ' +
                  fmt(metabolism) +
                  ' W?'
                }
              >
                <Typography variant="body2">
                  {previous
                    ? 'A taxa metabólica média de ' +
                      fmt(metabolism) +
                      ' W está entre ' +
                      fmt(previous[0]) +
                      ' W (' +
                      fmt(previous[1]) +
                      ' °C) e ' +
                      fmt(ref) +
                      ' W (' +
                      fmt(limit) +
                      ' °C) do Quadro 1. '
                    : ''}
                  Para valores intermediários, o item 9 da NHO 06 (2017) orienta
                  usar a taxa tabelada imediatamente superior, sem interpolação.
                  A média calculada permanece em {fmt(metabolism)} W.
                </Typography>
              </Explain>
            )}
            {shortcut(
              0,
              'activities',
              'Conferir atividade e taxa metabólica em 1.4',
            )}
          </>
        ),
      )}
      {block(
        3,
        !applicable ? (
          <Typography variant="body2">{scopeText}</Typography>
        ) : (
          <>
            <HeatResultTable
              rows={[
                ['IBUTG médio sem ajuste', unit(raw, '°C')],
                [
                  'Ajuste por vestimenta · NHO 06 (2017)',
                  (adjustment != null && adjustment > 0 ? '+' : '') +
                    unit(adjustment, '°C'),
                ],
                ['IBUTG considerado', unit(value, '°C')],
                ['Limite de exposição', unit(limit, '°C')],
                [
                  'Diferença',
                  diff == null
                    ? 'Pendente'
                    : equal
                      ? '0 °C'
                      : diff < 0.00005
                        ? difference
                        : (above ? '+' : '−') + amount + ' °C',
                ],
              ]}
            />
            {comparable ? (
              <>
                <ComparisonPlot
                  value={value}
                  limit={limit}
                  relation={relation}
                  difference={difference}
                />
                <Explain title="Como interpretar essa comparação?">
                  <Typography variant="body2">
                    {comparison} O traço central representa o limite e o ponto
                    indica o IBUTG considerado. A diferença é o IBUTG
                    considerado menos o limite. A escala se adapta à diferença e
                    a comparação usa a precisão original.
                  </Typography>
                </Explain>
              </>
            ) : (
              <Typography variant="body2">
                {scopeMissing.join(' ') ||
                  'Confira os dados necessários à comparação em 4.1.'}
              </Typography>
            )}
            {shortcut(2, 'calculation', 'Consultar memória de cálculo em 3.1')}
            {shortcut(1, 'clothing', 'Conferir vestimenta em 2.3')}
          </>
        ),
      )}
      {block(4, reasoning)}
      {block(
        5,
        <>
          <Typography variant="body1" fontWeight={700}>
            {nr15Titles[status as keyof typeof nr15Titles]}
          </Typography>
          <Typography variant="body2">
            {status === 'INCONCLUSIVE'
              ? 'Os elementos disponíveis são insuficientes para concluir a avaliação. Consulte as pendências no item 4.1.'
              : status === 'PENDING'
                ? result.nr15.reviewPending
                  ? 'O ajuste por vestimenta exige nova revisão profissional no item 4.2.'
                  : 'A revisão profissional do item 4.2 está pendente.'
                : outOfScope
                  ? 'O critério quantitativo do Anexo 3 não se aplica às condições examinadas.'
                  : comparison}
          </Typography>
          {status === 'INCONCLUSIVE'
            ? shortcut(3, 'pending', 'Consultar pendências em 4.1')
            : shortcut(
                3,
                'consent',
                readOnly || status !== 'PENDING'
                  ? 'Consultar revisão profissional em 4.2'
                  : 'Revisar avaliação profissional em 4.2',
              )}
        </>,
      )}
      <Explain title="Como interpretar o resultado da NR-15?">
        <Typography variant="body2">
          A vestimenta pode alterar o IBUTG usado na comparação. A taxa
          metabólica média determina a linha do Quadro 1. Se estiver entre duas
          linhas, usa-se a imediatamente superior, sem alterar a média.
        </Typography>
        <Typography variant="body2">
          O critério de ultrapassagem exige um valor acima do limite. A
          igualdade não configura ultrapassagem. O resultado numérico, por si
          só, não confirma a revisão profissional da coleta.
        </Typography>
        <Typography variant="body2">
          O item 3.2 examina a insalubridade pelo Anexo 3. Os itens 3.3 e 3.4
          orientam a prevenção. Permanecer dentro do limite deste anexo não
          significa ausência de risco.
        </Typography>
      </Explain>
      <Explain title="Consulte a fundamentação normativa da NR-15">
        <Link target="_blank" rel="noopener noreferrer" href={nr + '5'}>
          NR-15 · Anexo 3 · Aplicabilidade, metodologia e caracterização (itens
          1 e 2)
        </Link>
        <Link target="_blank" rel="noopener noreferrer" href={nr + tablePage}>
          NR-15 · Anexo 3 · Quadro 1 · Limites de exposição (p. {tablePage})
        </Link>
        <Typography variant="body2">
          O item 2.1 do Anexo 3 remete à NHO 06 da Fundacentro, 2ª edição
          (2017). O Quadro 2 fundamenta o ajuste por vestimenta. O item 9
          orienta a escolha da taxa tabelada para valores intermediários.
        </Typography>
      </Explain>
    </Stack>
  );
}
