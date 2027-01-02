import { HeatResultShortcut } from './HeatResultShortcut';
import { HeatResultHeading } from './HeatResultHeading';
import { ComparisonPlot, Explain } from './HeatResultComparison';
import { heatFieldTarget } from './heat-wizard-flow';
import { thermalChecks } from './heat-review';
import React from 'react';
import { Alert, Box, Link, Stack, Typography } from '@mui/material';
import {
  calculateHeat,
  HeatAssessment,
  heatLookup,
  HEAT_CLOTHING,
} from 'core/utils/heat-assessment';
import { HEAT_TABLES } from 'core/utils/heat-tables';
import { HeatResultTable, fmt, unit } from './HeatResultTable';

export const nhoParts = [
  '3.4.1 Condições de aplicação do critério',
  '3.4.2 Determinação das referências de exposição',
  '3.4.3 Comparação com o limite de exposição',
  '3.4.4 Valor teto por situação térmica',
  '3.4.5 Fundamentação técnica',
  '3.4.6 Conclusão técnica e conduta recomendada',
];
const temp = (v: number | null) => unit(v, '°C');
const titles: Record<string, string> = {
  ACCEPTABLE: 'Condição aceitável pelo critério examinado',
  LIMIT_EXCEEDED: 'Limite de exposição ultrapassado',
  ACTION_EXCEEDED: 'Nível de ação ultrapassado',
  UNCERTAINTY: 'Exposição na região de incerteza',
};
export function nhoDecision(r: ReturnType<typeof calculateHeat>) {
  const n = r.nho06;
  const variable = r.situations.some(
    (s) =>
      s.mean != null &&
      s.peak != null &&
      r.adjustment != null &&
      n.limit != null &&
      s.peak + r.adjustment > n.limit + 1e-9,
  );
  if (!r.valid)
    return [
      'Avaliação incompleta',
      'Resolver as pendências da coleta antes de concluir.',
    ];
  if (n.ceilingExceeded || n.band === 'LIMIT_EXCEEDED')
    return [
      n.ceilingExceeded ? 'Valor teto ultrapassado' : titles[n.band],
      'Adotar imediatamente medidas corretivas para reduzir a exposição e verificar sua eficácia.',
    ];
  if (n.ceilingPending || !titles[n.band])
    return [
      'Avaliação pendente',
      'Completar a análise das referências aplicáveis antes de concluir.',
    ];
  if (n.band === 'UNCERTAINTY')
    return [
      titles[n.band],
      'Adotar medidas preventivas e corretivas para reduzir a exposição.',
    ];
  if (n.band === 'ACTION_EXCEEDED')
    return [
      titles[n.band],
      'Adotar medidas preventivas, incluindo monitoramento periódico e orientação dos trabalhadores.',
    ];
  if (variable)
    return [
      'Variação térmica requer estudo detalhado',
      'Reexaminar a série, as condições de trabalho e a representatividade da média antes de concluir.',
    ];
  return [
    titles[n.band],
    'Manter as condições avaliadas e acompanhar a exposição. Considerar melhorias viáveis para reduzir a carga térmica.',
  ];
}
export function HeatNhoResult({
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
  const n = r.nho06;
  const { value, limit, ceiling, action, uncertainty } = n;
  const m = r.metabolism;
  const occasional = a.routine === 'NON_ROUTINE';
  const accl = !occasional && a.acclimatization === 'YES';
  const known = occasional || a.acclimatization !== 'UNKNOWN';
  const [title, conduct] = nhoDecision(r);
  const refs = accl ? HEAT_TABLES.limit : HEAT_TABLES.action;
  const row =
    known && m != null ? heatLookup<readonly number[]>(refs, m) : null;
  const actionRow = m == null ? null : heatLookup(HEAT_TABLES.action, m);
  const table = accl ? 2 : 1;
  const diff = value != null && limit != null ? value - limit : null;
  const relation =
    diff == null
      ? ''
      : Math.abs(diff) <= 1e-9
        ? 'Média igual ao limite'
        : (Math.abs(diff) < 0.0001 ? 'Menos de 0,0001' : fmt(Math.abs(diff))) +
          ' °C ' +
          (diff > 0 ? 'acima' : 'abaixo') +
          ' do limite da média';
  const { means, variation, peaks } = thermalChecks(r);
  const clothing = HEAT_CLOTHING.find((x) => x.id === a.clothing);
  const sources: [number, string][] = [
    [18, 'Critérios de exposição e Tabela 1'],
    [19, 'Tabela 1 · continuação'],
    [20, 'Tabela 2 · aclimatizados'],
    [21, 'Tabelas 2 e 3 · limites e valor teto'],
    [23, 'Quadro 2 · vestimentas'],
    [34, 'Variações térmicas e máximo pontual'],
    [38, 'Item 9 · interpretação dos resultados'],
    [39, 'Tabela 4 · região de incerteza'],
    [40, 'Quadro 3 e nota 5 · decisão e alternância térmica'],
    [41, 'Item 10 · medidas preventivas e corretivas'],
  ];

  const above = ceiling.filter((c) => c.relation === 'ABOVE').length;
  const ceilingText = above
    ? (above === 1
        ? '1 situação acima do teto'
        : above + ' situações acima do teto') +
      (n.ceilingPending ? ' · Verificação parcial' : '')
    : !ceiling.length || n.ceilingPending
      ? 'Verificação do teto pendente'
      : 'Nenhuma situação térmica acima do teto';
  function block(i: number, content: React.ReactNode) {
    if (route && route !== i) return null;
    return (
      <Stack data-heat-target={i} spacing={2}>
        <Typography component="h3" fontWeight={700}>
          {nhoParts[i - 1]}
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
            !known
              ? 'Pendente'
              : r.valid && n.band === 'INCONCLUSIVE' && !n.ceilingExceeded
                ? 'Inconclusivo'
                : diff == null
                  ? 'Pendente'
                  : !r.valid || !technicalReviewed || n.ceilingPending
                    ? 'Preliminar'
                    : 'Disponível'
          }
          metrics={{ value, limit, action: accl ? action : null }}
        >
          <Typography>
            {diff != null && (
              <Box
                component="span"
                sx={{
                  color:
                    diff > 1e-9
                      ? 'error.main'
                      : n.band === 'UNCERTAINTY' || n.band === 'ACTION_EXCEEDED'
                        ? 'warning.main'
                        : 'text.primary',
                }}
              >
                ●{' '}
              </Box>
            )}
            <strong>{relation || 'Comparação da média pendente'}</strong> ·{' '}
            <Box
              component="span"
              sx={{
                color: above
                  ? 'error.main'
                  : n.ceilingPending || !ceiling.length
                    ? 'text.primary'
                    : 'success.main',
              }}
            >
              ●{' '}
            </Box>
            {ceilingText}
          </Typography>
          <Typography fontWeight={700}>
            {title}
            {(!technicalReviewed || !r.valid) &&
              ' · Prévia para revisão técnica'}
          </Typography>
        </HeatResultHeading>
      )}
      {block(
        1,
        <>
          <HeatResultTable
            rows={[
              ['Tempo total', unit(r.minutes, 'min')],
              ['Taxa metabólica média', unit(m, 'W')],
              [
                'Aclimatização',
                a.acclimatization === 'YES'
                  ? 'Aclimatizado'
                  : a.acclimatization === 'NO'
                    ? 'Não aclimatizado'
                    : 'A confirmar',
              ],
              [
                'Vestimenta',
                clothing
                  ? clothing.label + (a.hood ? ', com capuz' : '')
                  : 'A confirmar',
              ],
              ['Ajuste por vestimenta · Quadro 2', temp(r.adjustment)],
              [
                'Referências',
                !known
                  ? 'Tabela 3 · Aclimatização a confirmar'
                  : accl
                    ? 'Tabelas 1, 2, 3 e 4'
                    : 'Tabelas 1 e 3',
              ],
            ]}
          />
          <Explain title="Como a NHO 06 avalia a exposição ao calor?">
            <Typography>
              A média ponderada representa os 60 minutos críticos. A verificação
              do teto examina cada situação separadamente. Uma etapa curta pode
              ter pouca influência na média e ainda assim ultrapassar o teto.
            </Typography>
          </Explain>
          {shortcut(1, 'environment', 'Conferir condições do ambiente em 2.2')}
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
          <HeatResultTable
            rows={[
              ['Taxa metabólica média', unit(m, 'W')],
              ...(accl
                ? [
                    [
                      'Nível de ação · Tabela 1',
                      unit(actionRow?.[0] ?? null, 'W') + ' · ' + temp(action),
                    ],
                  ]
                : []),
              ...(known
                ? [
                    [
                      'Limite · Tabela ' + table,
                      unit(row?.[0] ?? null, 'W') + ' · ' + temp(limit),
                    ],
                  ]
                : []),
            ]}
          />
          <Explain
            title={
              row && m != null && row[0] !== m
                ? 'Por que utilizar ' +
                  unit(row[0], 'W') +
                  ' para uma média de ' +
                  unit(m, 'W') +
                  '?'
                : 'Como escolher a referência da média?'
            }
          >
            <Typography>
              {!known
                ? 'Verifique a aclimatização no item 2.3.'
                : occasional
                  ? 'Para exposição eventual ou periódica sem exposição diária, aplica-se a Tabela 1.'
                  : accl
                    ? 'A Tabela 2 estabelece o limite para trabalhadores aclimatizados.'
                    : 'A Tabela 1 estabelece o limite para trabalhadores não aclimatizados.'}
              {row && m != null
                ? ' Para ' +
                  unit(m, 'W') +
                  ', o item 9 indica ' +
                  (row[0] === m
                    ? 'a própria taxa tabelada'
                    : 'a taxa imediatamente superior de ' +
                      unit(row[0], 'W') +
                      ', sem interpolação') +
                  ', com limite de ' +
                  temp(limit) +
                  '.'
                : known && m != null
                  ? ' A taxa está fora da faixa tabelada. É necessária análise específica.'
                  : ''}
            </Typography>
          </Explain>
          {shortcut(0, 'activities', 'Conferir atividades em 1.4')}
        </>,
      )}
      {block(
        3,
        <>
          <HeatResultTable
            rows={[
              ['IBUTG médio sem ajuste', temp(r.raw)],
              ['Ajuste por vestimenta', temp(r.adjustment)],
              ['IBUTG considerado', temp(value)],
              ...(accl ? [['Nível de ação', temp(action)]] : []),
              ['Limite de exposição', temp(limit)],
            ]}
          />

          {value != null && limit != null && diff != null && (
            <ComparisonPlot
              nhoExposure
              meanBand={r.valid ? n.band : undefined}
              thresholdLabel="Limite de exposição"
              value={value}
              limit={limit}
              action={accl ? action : null}
              uncertainty={accl ? uncertainty : null}
              difference={relation}
              relation={
                Math.abs(diff) <= 1e-9 ? 'EQUAL' : diff > 0 ? 'ABOVE' : 'BELOW'
              }
            />
          )}
          <Explain
            title="Como a região de incerteza influencia a interpretação?"
            context={m != null ? 'Taxa metabólica média de ' + unit(m, 'W') : undefined}
          >
            {!accl ? (
              <Typography>
                {!known
                  ? 'Confirme a aclimatização no item 2.3 para verificar se a região de incerteza da Tabela 4 se aplica.'
                  : (occasional
                      ? 'Na exposição sem rotina diária, a NHO 06 usa a referência para trabalhadores não aclimatizados.'
                      : 'Para trabalhadores não aclimatizados, a Tabela 1 define o limite de exposição.') +
                    (limit != null
                      ? ' Nesta avaliação, o limite da Tabela 1 é ' + temp(limit) + '.'
                      : ' Ainda não há limite disponível na Tabela 1 para esta avaliação.') +
                    ' A região de incerteza da Tabela 4 se aplica apenas à avaliação de trabalhadores aclimatizados.'}
              </Typography>
            ) : (
              <>
                <Typography>
                  <strong>Para que serve a região de incerteza?</strong> Entre o
                  nível de ação (Tabela 1) e o limite de exposição (Tabela 2),
                  a Tabela 4 ajuda a identificar quando, além de prevenir, já
                  se recomenda corrigir as condições de exposição ao calor.
                </Typography>
                <Typography>
                  <strong>Por que antecipar a correção?</strong> A estimativa da
                  taxa metabólica e o erro de medição admitido para os sensores
                  de temperatura introduzem incertezas na avaliação. Dentro
                  dessa faixa, a exposição real pode superar o limite mesmo
                  quando o IBUTG médio ajustado está abaixo dele.
                </Typography>
                {action != null && uncertainty && limit != null ? (
                  <>
                    <Typography>
                      <strong>O que muda entre as duas faixas?</strong> O
                      Quadro 3 orienta a conduta conforme o IBUTG médio ajustado.
                    </Typography>
                    <HeatResultTable
                      rows={[
                        [
                          'Nível de ação ultrapassado · acima de ' + temp(action) +
                            ' até ' + temp(uncertainty[0]) + ', inclusive',
                          'Adotar, no mínimo, medidas preventivas.',
                        ],
                        [
                          'Região de incerteza · acima de ' + temp(uncertainty[0]) +
                            ' até ' + temp(uncertainty[1]) + ', inclusive',
                          'Adotar medidas preventivas e corretivas para reduzir a exposição.',
                        ],
                      ]}
                    />
                    <Typography>
                      <strong>A região de incerteza estabelece um novo limite de exposição?</strong>{' '}
                      Não. O limite continua sendo {temp(limit)}. Acima desse
                      valor, o Quadro 3 recomenda medidas corretivas imediatas.
                    </Typography>
                    <Typography>
                      <strong>Como interpretar os extremos?</strong> Na interpretação
                      adotada para o Quadro 3, exatamente em {temp(uncertainty[0])},
                      o nível de ação já foi ultrapassado e a região de incerteza
                      ainda não começou. Em {temp(uncertainty[1])}, a média ainda
                      está na região de incerteza e iguala o limite de exposição.
                    </Typography>
                  </>
                ) : (
                  <Typography>
                    A Tabela 4 não estabelece um novo limite de exposição.
                    Para delimitar as duas faixas, é preciso ter a taxa
                    metabólica média e as referências das Tabelas 1, 2 e 4.
                  </Typography>
                )}
                <Typography variant="body2">
                  Fundacentro · NHO 06, 3ª edição (2025) ·{' '}
                  <Link href="/biblioteca/fundacentro-nho-06-2025.pdf#page=38" target="_blank" rel="noopener noreferrer">
                    Item 9 e Tabela 4, pp. 37–38
                  </Link>{' · '}
                  <Link href="/biblioteca/fundacentro-nho-06-2025.pdf#page=40" target="_blank" rel="noopener noreferrer">
                    Item 9.1 e Quadro 3, p. 39
                  </Link>
                </Typography>
              </>
            )}
            {shortcut(1, 'equipment', 'Consultar incerteza do IBUTG em 2.1')}
          </Explain>
          {shortcut(2, 'calculation', 'Consultar memória de cálculo em 3.1')}
        </>,
      )}
      {block(
        4,
        <>
          <Explain title="Qual é a diferença entre o limite da média e o valor teto?">
            <Typography>
              O limite da média depende da taxa metabólica ponderada. O teto
              depende da atividade realizada naquela situação. As tabelas têm
              intervalos próprios, por isso a mesma taxa pode levar a
              referências diferentes.
            </Typography>
            <Typography>
              O teto da Tabela 3 depende da atividade em cada situação e vale
              para ambas as condições de aclimatização. Para taxas
              intermediárias, usa-se a taxa imediatamente superior (item 9). Até
              240 W, o teto é 38 °C.
            </Typography>
          </Explain>
          {ceiling.map((c, i) => {
            const s = r.situations[i];
            const peak = s.peak != null && s.mean != null;
            return (
              <Box
                key={i}
                sx={{ borderLeft: 2, borderColor: 'divider', pl: 4 }}
              >
                <Typography fontWeight={700}>
                  Situação {i + 1} · {a.situations[i].location} ·{' '}
                  {unit(s.minutes, 'min')}
                </Typography>
                <Typography>{a.situations[i].task}</Typography>
                <Typography>
                  Atividade · {unit(s.metabolism, 'W')}{' '}
                  {c.reference != null
                    ? '· Referência ' +
                      (c.reference === 240 ? '≤ 240 W' : unit(c.reference, 'W'))
                    : ''}
                </Typography>
                {peak && (
                  <Typography>
                    Média da série sem ajuste · {temp(s.mean)}. Como critério
                    conservador para séries variáveis, compara-se ao teto o
                    maior IBUTG pontual da série com o ajuste de vestimenta.
                  </Typography>
                )}
                {c.value != null && c.limit != null && c.relation ? (
                  <ComparisonPlot
                    value={c.value}
                    limit={c.limit}
                    relation={c.relation}
                    thresholdLabel="Teto"
                    valueLabel={
                      peak
                        ? 'Máximo pontual ajustado'
                        : 'IBUTG da situação ajustado'
                    }
                    difference={
                      c.relation === 'EQUAL'
                        ? 'Igual ao teto'
                        : (Math.abs(c.value - c.limit) < 0.0001
                            ? 'Menos de 0,0001 °C'
                            : temp(Math.abs(c.value - c.limit))) +
                          (c.relation === 'ABOVE'
                            ? ' acima do teto'
                            : ' abaixo do teto')
                    }
                  />
                ) : (
                  <Typography>
                    IBUTG ajustado · {temp(c.value)} · Teto · {temp(c.limit)}
                  </Typography>
                )}
                {row &&
                  m === s.metabolism &&
                  c.reference != null &&
                  c.reference !== row[0] && (
                    <Explain
                      title={
                        'Por que ' +
                        unit(row[0], 'W') +
                        ' para a média e ' +
                        unit(c.reference, 'W') +
                        ' para o teto?'
                      }
                    >
                      <Typography>
                        Para {unit(m, 'W')}, a Tabela {table} indica{' '}
                        {temp(limit)} como limite da média. A Tabela 3 utiliza
                        outra sequência de taxas e indica {temp(c.limit)} como
                        teto desta atividade.
                      </Typography>
                    </Explain>
                  )}
                <Typography fontWeight={700}>
                  {c.relation === 'ABOVE'
                    ? 'Teto ultrapassado'
                    : c.relation === 'EQUAL'
                      ? 'Teto atingido, sem ultrapassagem'
                      : c.relation === 'BELOW'
                        ? 'Abaixo do teto'
                        : s.metabolism != null && c.limit == null
                          ? 'Taxa fora da Tabela 3. Avaliar sem extrapolar.'
                          : 'Verificação pendente'}
                </Typography>
                {peaks[i] && (
                  <Alert severity="warning">
                    O máximo pontual supera o limite da média. Investigar as
                    variações e a representatividade da série. Essa comparação é
                    distinta da verificação do teto.
                  </Alert>
                )}
              </Box>
            );
          })}
          {variation && (
            <Alert severity="warning">
              <strong>Verificar alternância térmica</strong>
              <br />
              As médias das situações variam de {temp(
                Math.min(...means),
              )} a {temp(Math.max(...means))}. Confirme se há alternância
              rotineira e significativa entre ambientes quentes e frios. Se
              confirmada, a nota 5 do Quadro 3 orienta supervisão médica e
              estudos prévios que demonstrem recuperação térmica individual
              suficiente, mesmo com média abaixo do limite.
            </Alert>
          )}

          <Explain title="É possível ultrapassar o limite da média e permanecer abaixo do teto?">
            <Typography>
              Sim. Uma exposição prolongada pode elevar a média acima do limite
              sem que nenhuma situação alcance o teto. O inverso também é
              possível. Por isso, cada comparação precisa ser examinada
              separadamente.
            </Typography>
          </Explain>
          {shortcut(0, 'readings', 'Conferir medições em 1.3')}
        </>,
      )}
      {block(
        5,
        <>
          {a.situations.map((s, i) => (
            <Typography key={i}>
              <strong>
                {s.location || 'Situação ' + (i + 1)} ·{' '}
                {unit(r.situations[i].minutes, 'min')}
              </strong>{' '}
              {s.task}
            </Typography>
          ))}
          {clothing && (
            <Typography>
              {clothing.label}
              {a.hood ? ', com capuz' : ''} · Ajuste de {temp(r.adjustment)}{' '}
              conforme o Quadro 2.
            </Typography>
          )}

          <Typography>
            {value != null && m != null
              ? 'Nos ' +
                unit(r.minutes, 'min') +
                ' avaliados, a taxa metabólica média foi de ' +
                unit(m, 'W') +
                ' e o IBUTG considerado foi de ' +
                temp(value) +
                '. '
              : ''}
            {relation || 'Comparação da média pendente'}. {ceilingText}.
          </Typography>
          <Explain title="Como se distinguem a NHO 06, a NR-9 e a NR-15?">
            <Typography>
              A NHO 06 da Fundacentro (3ª edição, 2025) orienta a avaliação
              técnica da exposição ao calor, incluindo o teto de cada situação.
              A NR-9 trata da prevenção e a NR-15 estabelece critérios de
              insalubridade. Mesmo quando os limites coincidem, as decisões têm
              finalidades diferentes.
            </Typography>
            {shortcut(2, 'comparison', 'Comparar critérios em 3.5')}
          </Explain>
          <Explain title="Consulte a fundamentação técnica da NHO 06 · Fundacentro (2025)">
            <Stack spacing={2} sx={{ mt: 3 }}>
              <Typography>Fundacentro · NHO 06, 3ª edição (2025)</Typography>
              {sources.map(([page, label]) => (
                <Link
                  key={page}
                  target="_blank"
                  rel="noopener noreferrer"
                  href={'/biblioteca/fundacentro-nho-06-2025.pdf#page=' + page}
                >
                  {label} · p. {page - 1}
                </Link>
              ))}
            </Stack>
          </Explain>
        </>,
      )}
      {block(
        6,
        <>
          <Box>
            <Typography fontWeight={700}>
              Conclusão técnica · {title}
            </Typography>
            {!r.valid ? (
              <>
                <Typography fontWeight={700}>Pendências técnicas</Typography>
                {r.missing.map((x, i) => {
                  const target = heatFieldTarget(x.field);
                  return (
                    <Stack key={i}>
                      <Typography>{x.message}</Typography>
                      {shortcut(
                        target.step,
                        target.section,
                        target.section === 'procedure'
                          ? 'Conferir em 2.4'
                          : 'Conferir item de origem',
                      )}
                    </Stack>
                  );
                })}
                {shortcut(3, 'pending', 'Consultar pendências em 4.1')}
              </>
            ) : (
              <>
                <Typography>
                  {diff == null
                    ? 'Comparação da média pendente.'
                    : 'O IBUTG médio ajustado de ' +
                      temp(value) +
                      (Math.abs(diff) <= 1e-9
                        ? ' igualou o limite de '
                        : diff > 0
                          ? ' ultrapassou o limite de '
                          : ' ficou abaixo do limite de ') +
                      temp(limit) +
                      '.'}{' '}
                  {n.ceilingExceeded
                    ? 'A ultrapassagem do teto caracteriza excedência do limite de exposição independentemente da média.'
                    : n.ceilingPending
                      ? 'A verificação do teto está incompleta.'
                      : 'O teto não foi ultrapassado nas situações avaliadas.'}
                </Typography>
                {accl && n.band === 'ACTION_EXCEEDED' && (
                  <Typography>O nível de ação foi ultrapassado.</Typography>
                )}
                {accl && n.band === 'UNCERTAINTY' && (
                  <Typography>A média está na região de incerteza.</Typography>
                )}
              </>
            )}
          </Box>
          <Box>
            <Typography variant="h6" component="h3">
              Conduta recomendada
            </Typography>
            <Typography>{conduct}</Typography>
            {n.ceilingExceeded && (
              <Typography>
                Evitar exposição acima do teto sem vestimentas especiais ou
                outras proteções adequadas.
              </Typography>
            )}
          </Box>
        </>,
      )}
    </Stack>
  );
}
