import { HeatResultShortcut } from './HeatResultShortcut';
import { HeatResultHeading } from './HeatResultHeading';
import { Explain, ComparisonPlot } from './HeatResultComparison';
import { heatFieldTarget } from './heat-wizard-flow';
import React from 'react';
import { Box, Link, Stack, Typography } from '@mui/material';
import {
  calculateHeat,
  heatLookup,
  heatPgrValues,
  historicalHeatRisk,
  heatNumber,
  HeatAssessment,
  HEAT_CLOTHING,
} from 'core/utils/heat-assessment';
import { HEAT_TABLES } from 'core/utils/heat-tables';
import { fmt, unit, HeatResultTable } from './HeatResultTable';

export const nr9Parts = [
  '3.3.1 Condições de aplicação do critério',
  '3.3.2 Determinação das referências de exposição',
  '3.3.3 Comparação com as referências',
  '3.3.4 Fundamentação técnica',
  '3.3.5 Classificação do risco ocupacional',
  '3.3.6 Conclusão e conduta preventiva',
];
function comparison(value: number, threshold: number, name: string) {
  const delta = value - threshold;
  if (Math.abs(delta) <= 1e-9) return 'Igual ao ' + name;
  return (
    (Math.abs(delta) < 0.0001 ? 'Menos de 0,0001' : fmt(Math.abs(delta))) +
    ' °C ' +
    (delta > 0 ? 'acima' : 'abaixo') +
    ' do ' +
    name
  );
}
function reference(
  table: readonly (readonly number[])[],
  m: number | null,
  number: number,
  role: string,
) {
  if (m == null)
    return (
      <Typography>
        Confira a taxa metabólica média para determinar a referência.
      </Typography>
    );
  const row = heatLookup(table, m);
  if (!row)
    return (
      <Typography>
        A média de {unit(m, 'W')} está fora da faixa do Quadro {number}. O{' '}
        {role} requer análise específica, sem extrapolação.
      </Typography>
    );
  const previous = table[table.indexOf(row) - 1];
  return (
    <Stack spacing={2}>
      <Typography>
        Quadro {number} · {role}
      </Typography>
      <HeatResultTable
        rows={[
          ...(previous && m !== row[0]
            ? [[unit(previous[0], 'W'), unit(previous[1], '°C')]]
            : []),
          [
            unit(row[0], 'W') + ' · Referência do Quadro ' + number + ' ✓',
            unit(row[1], '°C'),
          ],
        ]}
      />
      <Explain
        title={
          m === row[0]
            ? 'Como identificar a referência exata?'
            : 'Por que utilizar ' +
              unit(row[0], 'W') +
              ' para uma média de ' +
              unit(m, 'W') +
              '?'
        }
      >
        <Typography>
          O Quadro {number} define o {role}.{' '}
          {m === row[0]
            ? 'A média de ' +
              unit(m, 'W') +
              ' corresponde diretamente a ' +
              unit(row[1], '°C') +
              '.'
            : 'A média de ' +
              unit(m, 'W') +
              ' fica entre ' +
              unit(previous[0], 'W') +
              ' e ' +
              unit(row[0], 'W') +
              '. A taxa imediatamente superior, de ' +
              unit(row[0], 'W') +
              ', corresponde a ' +
              unit(row[1], '°C') +
              ', sem interpolação.'}
        </Typography>
      </Explain>
    </Stack>
  );
}
export function HeatNr9Result({
  a,
  result: r,
  route = 0,
  navigate,
  technicalReviewed = a.reviewed,
}: {
  route?: number;
  navigate?: (step: number, id: string) => void;
  technicalReviewed?: boolean;
  a: HeatAssessment;
  result: ReturnType<typeof calculateHeat>;
}) {
  const { value, adjustment, action, limit, band, clothingPending } = r.nr9;
  const pgr = heatPgrValues(r);
  const risk = historicalHeatRisk(a, r);
  const uncertainty = heatNumber(a.measurementUncertainty);
  const m = r.metabolism;
  const yes = a.acclimatization === 'YES';
  const unknown = a.acclimatization === 'UNKNOWN';
  const q1 = m == null ? null : heatLookup(HEAT_TABLES.action, m);
  const q2 = m == null ? null : heatLookup(HEAT_TABLES.limit, m);
  const pending =
    !r.valid ||
    unknown ||
    band === 'INCONCLUSIVE' ||
    value == null ||
    limit == null;
  const exceeded = band === 'LIMIT_EXCEEDED';
  const alert = band === 'ACTION_EXCEEDED';
  const corrective = value != null && q2 && value > q2[1] + 1e-9;
  const indoor = a.environment === 'CLOSED' || a.artificialSource === 'YES';
  const clothes = HEAT_CLOTHING.find((c) => c.id === a.clothing);
  const title = pending
    ? 'Avaliação preventiva pendente'
    : exceeded
      ? 'Limite de exposição ultrapassado'
      : alert
        ? 'Nível de ação ultrapassado'
        : 'Condição aceitável pelo critério preventivo avaliado';
  const conditionRows = [
    ['Tempo total', unit(r.minutes, 'min')],
    ['Taxa metabólica média', unit(m, 'W')],
    [
      'Aclimatização',
      unknown ? 'A confirmar' : yes ? 'Aclimatizado' : 'Não aclimatizado',
    ],
  ];
  const comparisonRows = [
    ['IBUTG médio sem ajuste', unit(r.raw, '°C')],
    [
      'Ajuste por vestimenta',
      (adjustment != null && adjustment > 0 ? '+' : '') +
        unit(adjustment, '°C'),
    ],
    ['IBUTG considerado', unit(value, '°C')],
    ...(yes ? [['Nível de ação', unit(action, '°C')]] : []),
    ['Limite de exposição', unit(limit, '°C')],
  ];
  const references: [number, string][] = [
    [16, 'Avaliação quantitativa · item 3.3'],
    [17, 'Medidas preventivas e corretivas · item 4'],
    [18, 'PCMSO, aclimatização e emergências · itens 4.2.3, 5 e 6'],
    [
      q1 &&
      ((q1[0] >= 121 && q1[0] < 183) ||
        (q1[0] >= 222 && q1[0] < 334) ||
        q1[0] >= 407)
        ? 19
        : 18,
      'Quadro 1 · Nível de ação ou limite conforme a aclimatização',
    ],
    [
      q2 &&
      ((q2[0] >= 135 && q2[0] < 186) ||
        (q2[0] >= 251 && q2[0] < 346) ||
        q2[0] >= 467)
        ? 20
        : 19,
      'Quadro 2 · Limite para aclimatizados',
    ],
    [22, 'Quadro 4 · Vestimenta'],
  ];

  function block(i: number, content: React.ReactNode) {
    if (route && route !== i) return null;
    return (
      <Stack data-heat-target={i} spacing={2}>
        <Typography component="h3" fontWeight={700}>
          {nr9Parts[i - 1]}
        </Typography>
        {content}
      </Stack>
    );
  }
  function shortcut(step: number, id: string, label: string) {
    return (
      navigate && (
        <HeatResultShortcut label={label} onClick={() => navigate(step, id)} />
      )
    );
  }
  const comparable =
    !unknown && !clothingPending && value != null && limit != null;
  const difference = comparable
    ? comparison(value, limit, 'limite de exposição')
    : 'Comparação pendente';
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
            unknown || clothingPending
              ? 'Pendente'
              : r.valid && band === 'INCONCLUSIVE'
                ? 'Inconclusivo'
                : !comparable
                  ? 'Pendente'
                  : pending || !technicalReviewed
                    ? 'Preliminar'
                    : 'Disponível'
          }
          metrics={{ value, limit, action: yes ? action : null }}
        >
          <Typography>
            {comparable && (
              <Box
                component="span"
                sx={{
                  color:
                    value > limit + 1e-9
                      ? 'error.main'
                      : alert
                        ? 'warning.main'
                        : Math.abs(value - limit) <= 1e-9 || pending
                          ? 'text.primary'
                          : 'success.main',
                }}
              >
                ●{' '}
              </Box>
            )}
            <strong>{difference}</strong>
            {comparable &&
              (pending || !technicalReviewed) &&
              ' · Comparação preliminar'}
          </Typography>
          <Typography fontWeight={700}>{title}</Typography>
        </HeatResultHeading>
      )}
      {block(
        1,
        <>
          <HeatResultTable
            rows={[
              [
                'Ambiente',
                a.environment === 'CLOSED'
                  ? 'Fechado'
                  : a.environment === 'OPEN'
                    ? 'A céu aberto'
                    : 'A confirmar',
              ],
              [
                'Fonte artificial de calor',
                a.artificialSource === 'YES'
                  ? 'Presente'
                  : a.artificialSource === 'NO'
                    ? 'Ausente'
                    : 'A confirmar',
              ],
              ...conditionRows,
              [
                'Referências da NR-9',
                unknown ? 'A confirmar' : yes ? 'Quadros 1 e 2' : 'Quadro 1',
              ],
            ]}
          />
          <Explain title="Como a aclimatização influencia o limite de exposição?">
            <Typography>
              Para quem ainda não está aclimatizado, o Quadro 1 indica o limite
              de exposição. Para quem já está aclimatizado, esse mesmo quadro
              indica o nível de ação e o Quadro 2 fornece o limite. Confirme a
              condição antes de interpretar os valores.
            </Typography>
          </Explain>
          {shortcut(1, 'environment', 'Conferir ambiente em 2.2')}
          {shortcut(
            1,
            'clothing',
            'Conferir vestimenta e aclimatização em 2.3',
          )}
        </>,
      )}
      {block(
        2,
        <>
          <Typography>
            Taxa metabólica média · <strong>{unit(m, 'W')}</strong> ·{' '}
            {unit(r.minutes, 'min')}
          </Typography>
          {unknown ? (
            <Typography>
              Confirme a aclimatização no item 2.3. O Quadro 1 estabelece o
              nível de ação para aclimatizados e o limite para não
              aclimatizados.
            </Typography>
          ) : (
            <>
              {reference(
                HEAT_TABLES.action,
                m,
                1,
                yes
                  ? 'nível de ação para trabalhadores aclimatizados'
                  : 'limite de exposição para trabalhadores não aclimatizados',
              )}
              {yes &&
                reference(
                  HEAT_TABLES.limit,
                  m,
                  2,
                  'limite de exposição para trabalhadores aclimatizados',
                )}
            </>
          )}

          {shortcut(0, 'activities', 'Conferir atividades em 1.4')}
        </>,
      )}
      {block(
        3,
        <>
          <HeatResultTable rows={comparisonRows} />
          {comparable && (
            <ComparisonPlot
              value={value}
              limit={limit}
              action={yes ? action : null}
              difference={difference}
              relation={
                Math.abs(value - limit) <= 1e-9
                  ? 'EQUAL'
                  : value > limit
                    ? 'ABOVE'
                    : 'BELOW'
              }
            />
          )}
          {yes && value != null && action != null && (
            <Typography>
              {comparison(value, action, 'nível de ação')}
            </Typography>
          )}
          <Explain title="Como interpretar o nível de ação e o limite de exposição?">
            <Typography>
              O ponto representa o IBUTG após o ajuste por vestimenta. A linha
              central marca o limite. Quando há nível de ação, a linha tracejada
              mostra a referência para iniciar medidas preventivas antes de
              ultrapassar o limite. A igualdade com uma referência é indicada
              separadamente da ultrapassagem.
            </Typography>
          </Explain>
          {shortcut(2, 'calculation', 'Consultar memória de cálculo em 3.1')}
        </>,
      )}
      {block(
        4,
        <>
          {' '}
          {a.situations.map(
            (s, i) =>
              s.task.trim() && (
                <Typography key={i}>
                  {[s.location, unit(r.situations[i].minutes, 'min'), s.task]
                    .filter(Boolean)
                    .join(' · ')}
                </Typography>
              ),
          )}
          <Typography>
            {a.environment === 'CLOSED'
              ? 'Ambiente fechado'
              : a.environment === 'OPEN'
                ? 'Trabalho a céu aberto'
                : 'Ambiente a confirmar'}
            {a.artificialSource === 'YES'
              ? ', com fonte artificial de calor'
              : a.artificialSource === 'NO'
                ? ', sem fonte artificial de calor'
                : ''}
            .
          </Typography>
          {clothes &&
            !clothingPending &&
            adjustment != null &&
            r.raw != null && (
              <Typography>
                Para {clothes.label.toLowerCase()}
                {a.hood ? ', com capuz' : ''}, o ajuste do Quadro 4 é de{' '}
                {unit(adjustment, '°C')}. O IBUTG médio dos 60 minutos críticos{' '}
                {adjustment === 0
                  ? 'permaneceu em ' + unit(value, '°C')
                  : 'passou de ' +
                    unit(r.raw, '°C') +
                    ' para ' +
                    unit(value, '°C')}
                .
              </Typography>
            )}
          {adjustment !== r.adjustment && (
            <Typography>
              A NR-9 segue o Quadro 4, cujo ajuste difere do previsto na NHO 06
              (3ª edição).
            </Typography>
          )}
          <Explain title="Consulte a fundamentação normativa da NR-9">
            <Typography>
              MTE · NR-9, Anexo III (2026) · O item 3.3 remete à NHO 06 da
              Fundacentro, 2ª edição (2017). Para taxas intermediárias,
              aplica-se o item 9 da NHO 06.
            </Typography>
            {references.map(([page, label]) => (
              <Link
                key={label}
                target="_blank"
                rel="noopener noreferrer"
                href={'/biblioteca/nr09-texto-oficial-2026.pdf#page=' + page}
              >
                {label} · p. {page}
              </Link>
            ))}
          </Explain>
          <Explain title="Por que a NR-9 e a NR-15 podem apresentar resultados diferentes?">
            <Typography>
              A NR-9 orienta a prevenção. O Anexo III diferencia as referências
              conforme a aclimatização. O Anexo 3 da NR-15 orienta a avaliação
              de insalubridade por calor e utiliza seu próprio Quadro 1,
              conforme a taxa metabólica média. A classificação do risco no PGR
              não determina a conclusão de insalubridade.
            </Typography>
            {r.nr15.outOfScope ? (
              <Typography>
                Esta exposição está fora do campo de aplicação quantitativo do
                Anexo 3. A avaliação preventiva continua pertinente.
              </Typography>
            ) : (
              comparable &&
              r.nr15.limit != null &&
              !r.nr15.scopeMissing.length && (
                <Typography>
                  Para {unit(m, 'W')}, a NR-9 usa o Quadro {yes ? 2 : 1} com
                  limite de {unit(limit, '°C')}. Na NR-15, a referência de{' '}
                  {unit(r.nr15.limitMetabolism, 'W')} corresponde a{' '}
                  {unit(r.nr15.limit, '°C')}.
                </Typography>
              )
            )}
            {shortcut(2, 'nr15', 'Conferir a análise da NR-15 em 3.2')}
          </Explain>
        </>,
      )}
      {block(
        5,
        <>
          {' '}
          <Typography
            fontWeight={700}
            color={risk.level === 6 ? 'error.main' : 'text.primary'}
          >
            Risco ocupacional · {risk.label}
          </Typography>
          <Typography>{risk.reason}</Typography>
          {a.acclimatization === 'NO' &&
            uncertainty != null &&
            uncertainty > 0 &&
            a.uncertaintySource?.trim() &&
            pgr && (
              <Typography>
                Incerteza expandida ±{unit(uncertainty, '°C')} · Intervalo de{' '}
                {unit(pgr.value - uncertainty, '°C')} a{' '}
                {unit(pgr.value + uncertainty, '°C')} · {a.uncertaintySource}
              </Typography>
            )}
          <Typography variant="body2" color="text.secondary">
            Critério interno do SimpleSST. A probabilidade depende da severidade
            no destino da medição.
          </Typography>
          <Explain title="Como o SimpleSST determina a classificação do risco ocupacional?">
            <Typography>
              A comparação com as referências de exposição orienta a
              classificação preventiva. Na matriz do PGR, a severidade do
              cenário determina quais probabilidades são compatíveis com essa
              classificação. Confira os vínculos e a justificativa antes de
              aplicar o resultado.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        6,
        <>
          <Typography fontWeight={700}>
            Conclusão preventiva
            {!technicalReviewed ? ' · Prévia para revisão técnica' : ''}
          </Typography>
          <Typography>
            {pending
              ? 'Os elementos disponíveis são insuficientes para concluir a comparação preventiva.'
              : 'O IBUTG de ' +
                unit(value, '°C') +
                ' ' +
                (exceeded
                  ? 'ultrapassou'
                  : Math.abs(value! - limit!) <= 1e-9
                    ? 'igualou, sem ultrapassar,'
                    : 'permaneceu abaixo do') +
                (exceeded || Math.abs(value! - limit!) <= 1e-9 ? ' o' : '') +
                ' limite de exposição de ' +
                unit(limit, '°C') +
                ' para trabalhadores ' +
                (yes ? '' : 'não ') +
                'aclimatizados.'}
          </Typography>
          {!pending && yes && action != null && value != null && (
            <Typography>
              {comparison(value, action, 'nível de ação')} de{' '}
              {unit(action, '°C')}.
            </Typography>
          )}

          {pending ? (
            <>
              <Typography fontWeight={700}>Pendências técnicas</Typography>
              {r.missing.map((x, i) => (
                <Stack key={i}>
                  <Typography>{x.message}</Typography>
                  {shortcut(
                    heatFieldTarget(x.field).step,
                    heatFieldTarget(x.field).section,
                    heatFieldTarget(x.field).section === 'procedure'
                      ? 'Conferir em 2.4'
                      : 'Conferir item de origem',
                  )}
                </Stack>
              ))}
              {unknown && (
                <Typography>
                  Verificar a condição de aclimatização com o responsável pelo
                  PCMSO.
                </Typography>
              )}
              {clothingPending && (
                <Typography>
                  A vestimenta não tem incremento próprio no Quadro 4. Avaliar
                  tecnicamente o ajuste antes de concluir.
                </Typography>
              )}
              {m != null && (!q1 || (yes && !q2)) && (
                <Typography>
                  Solicitar avaliação técnica específica para a faixa
                  metabólica.
                </Typography>
              )}
            </>
          ) : null}
          <Typography fontWeight={700}>
            Medidas preventivas e corretivas
          </Typography>
          {!pending && (
            <>
              <Typography>
                {exceeded
                  ? 'Reduzir a exposição abaixo do limite e reavaliar a eficácia das medidas.'
                  : alert
                    ? 'Adotar medidas preventivas mesmo sem ultrapassagem do limite.'
                    : 'Acompanhar a exposição e reavaliar as condições quando houver mudanças no processo, na atividade ou na vestimenta.'}
              </Typography>
              {(alert || exceeded) && (
                <Typography>
                  Disponibilizar água potável fresca e incentivar a hidratação.
                  {r.situations.some((s) => (s.metabolism ?? 0) > 414)
                    ? ' Priorizar horários mais amenos para tarefas acima de 414 W, se não houver riscos adicionais.'
                    : ''}{' '}
                  Considerar a aclimatização no PCMSO (itens 4.1 e 5).
                </Typography>
              )}
              {corrective && (
                <Typography>
                  O IBUTG também supera {unit(q2?.[1] ?? null, '°C')} do Quadro
                  2. Adequar a rotina ou alternar tarefas para reduzir a
                  exposição (item 4.2.2).{' '}
                  {indoor
                    ? 'Adaptar o posto, reduzir a temperatura ou a emissividade das fontes, instalar barreiras radiantes e adequar ventilação, temperatura e umidade (item 4.2.2.1).'
                    : ''}{' '}
                  Se caracterizado risco de sobrecarga térmica e fisiológica,
                  prever no PCMSO os procedimentos e avaliações médicas do item
                  4.2.3.
                </Typography>
              )}
            </>
          )}
          {indoor && (
            <Typography>
              Fornecer vestimenta adequada à atividade e à exposição (item
              4.1.2).
            </Typography>
          )}
          <Typography>
            Manter procedimento de emergência específico para calor (item 6).
          </Typography>

          {pgr && (
            <Typography>
              Prévia para o PGR · IBUTG {unit(pgr.value, '°C')} · Limite{' '}
              {unit(pgr.limit, '°C')}
            </Typography>
          )}
          {pending && shortcut(3, 'pending', 'Consultar pendências em 4.1')}
        </>,
      )}
    </Stack>
  );
}
