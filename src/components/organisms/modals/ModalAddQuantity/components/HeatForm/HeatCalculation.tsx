import { HeatResultShortcut } from './HeatResultShortcut';
import { HeatResultHeading } from './HeatResultHeading';
import { Explain } from './HeatExplanation';
import React from 'react';
import { Alert, Box, Stack, Typography } from '@mui/material';
import { HEAT_ACTIVITIES } from 'core/utils/heat-tables';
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
const value = (x: number | null, unit = '°C') =>
  x == null ? 'Pendente' : fmt(x) + ' ' + unit;
const nho = '/biblioteca/fundacentro-nho-06-2025.pdf';
const sensorNames = {
  tbn: 'Bulbo úmido natural',
  tg: 'Globo',
  tbs: 'Bulbo seco',
};
const average = (values: (number | null)[]) =>
  '(' + values.map(fmt).join(' + ') + ') ÷ ' + values.length;
function formula(s: HeatSituation, v = ['TBN', 'TG', 'TBS']) {
  return s.solar === 'YES'
    ? '0,7 × ' + v[0] + ' + 0,2 × ' + v[1] + ' + 0,1 × ' + v[2]
    : '0,7 × ' + v[0] + ' + 0,3 × ' + v[1];
}
export function calculationParts(a: HeatAssessment) {
  const count = a.situations.length;
  return [
    ...a.situations.flatMap((s, i) => {
      const prefix = '3.1.' + (i + 1);
      return [
        prefix + ' Situação ' + (i + 1),
        prefix +
          '.1 ' +
          (s.mode === 'DETAILED'
            ? 'Temperaturas médias dos sensores'
            : s.mode === 'DIRECT'
              ? 'Resultado do medidor'
              : s.mode === 'VARIABLE'
                ? 'Amostragem'
                : 'Leituras de IBUTG'),
        prefix +
          '.2 ' +
          (s.mode === 'DIRECT' ? 'IBUTG representativo' : 'Cálculo do IBUTG'),
        prefix + '.3 Taxa metabólica',
      ];
    }),
    '3.1.' + (count + 1) + ' Ponderação pelo tempo de permanência',
    '3.1.' + (count + 2) + ' Ajuste por vestimenta',
  ];
}
function Grid({
  headers,
  rows,
  label,
}: {
  headers: string[];
  rows: string[][];
  label: string;
}) {
  return (
    <Box
      sx={{
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        overflowWrap: 'anywhere',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <Box
        component="table"
        data-calculation=""
        aria-label={label}
        sx={{
          width: '100%',
          borderCollapse: 'collapse',
          typography: 'body2',
          color: 'inherit',
          '& td,& th': {
            textAlign: 'right',
            borderBottom: 1,
            borderColor: 'divider',
            py: 2,
            px: 2,
            whiteSpace: 'normal',
          },
          '& tr > :first-child': {
            textAlign: 'left',
            whiteSpace: 'normal',
            pl: 0,
          },
          '& td:last-child': { fontWeight: 700 },
        }}
      >
        <thead>
          <tr>
            {headers.map((h) => (
              <th scope="col" key={h}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} data-label={headers[j]}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
}
function Inputs({ s, mean }: { s: HeatSituation; mean: number | null }) {
  if (s.mode === 'DIRECT')
    return (
      <Typography variant="body2">
        IBUTG informado pelo medidor · {value(heatNumber(s.directValue ?? ''))}
      </Typography>
    );
  if (s.mode === 'DETAILED') {
    const { averages, count, mean: computed } = heatSensors(s);
    if (computed == null || mean == null)
      return (
        <Typography variant="body2">
          Médias indisponíveis. Confira a carga solar e a estabilidade das
          leituras em 1.3.
        </Typography>
      );
    return (
      <>
        <Grid
          label="Temperaturas médias"
          headers={['Sensor', 'Média']}
          rows={averages.map((r) => [
            sensorNames[r.key] + ' (' + r.key.toUpperCase() + ')',
            value(r.mean),
          ])}
        />
        <Explain title="Como foram calculadas as médias dos sensores?">
          <Typography variant="body2">
            Últimas {count} leituras do trecho estável utilizado no cálculo.
          </Typography>
          {averages.map((r) => (
            <Typography key={r.key} variant="body2">
              {r.key.toUpperCase()} ={' '}
              {average(
                (s.sensors ?? [])
                  .slice(-count)
                  .map((sample) => heatNumber(sample[r.key])),
              )}{' '}
              = {value(r.mean)}
            </Typography>
          ))}
        </Explain>
      </>
    );
  }
  if (s.mode === 'VARIABLE') {
    const samples = s.samples ?? [];
    return (
      <Explain
        title={
          samples.length + ' medições · Ver amostras e cálculos individuais'
        }
      >
        {samples.map((r, i) => (
          <Typography key={i} variant="body2">
            Leitura {i + 1} ·{' '}
            {s.solar === 'UNKNOWN' || !s.solar
              ? 'Carga solar pendente'
              : formula(
                  s,
                  [r.tbn, r.tg, r.tbs].map((v) => fmt(heatNumber(v))),
                ) +
                ' = ' +
                value(heatPoint(s, r))}
          </Typography>
        ))}
      </Explain>
    );
  }
  return (
    <Explain title={s.readings.length + ' leituras · Ver série de IBUTGs'}>
      <Typography variant="body2">
        {s.readings.map((x) => value(heatNumber(x))).join(' · ')}
      </Typography>
    </Explain>
  );
}
function IndexCalculation({
  s,
  mean,
}: {
  s: HeatSituation;
  mean: number | null;
}) {
  if (mean == null)
    return (
      <Typography variant="body2">
        IBUTG pendente · confira as leituras e confirmações em 1.3.
      </Typography>
    );
  const sensors = s.mode === 'DETAILED' ? heatSensors(s) : null;
  const variable = s.mode === 'VARIABLE';
  return (
    <>
      {(sensors || variable) && s.solar && s.solar !== 'UNKNOWN' && (
        <>
          <Typography variant="body2">
            {s.solar === 'YES' ? 'Com' : 'Sem'} carga solar direta ·{' '}
            {variable ? 'Por amostra' : 'Por situação'}
          </Typography>
          <Typography variant="body2">IBUTG = {formula(s)}</Typography>
          {sensors?.mean != null && (
            <Typography variant="body2">
              IBUTG ={' '}
              {formula(
                s,
                sensors.averages.map((r) => fmt(r.mean)),
              )}
            </Typography>
          )}
        </>
      )}
      <Typography variant="body2">
        <strong>
          IBUTG {s.mode === 'DIRECT' ? 'direto do medidor' : 'da situação'} ={' '}
          {value(mean)}
        </strong>
      </Typography>
      {!sensors && s.mode !== 'DIRECT' && (
        <Explain title="Como foi calculada a média de IBUTG?">
          <Typography variant="body2">
            {average(
              variable
                ? (s.samples ?? []).map((r) => heatPoint(s, r))
                : s.readings.map(heatNumber),
            )}{' '}
            = {value(mean)}
          </Typography>
        </Explain>
      )}
      <Explain
        title={
          sensors || variable
            ? 'Por que esta fórmula foi utilizada?'
            : 'Como foi obtido este IBUTG?'
        }
        context={
          sensors || variable
            ? s.solar === 'YES'
              ? 'Com carga solar direta. Confira a temperatura de bulbo seco na fórmula.'
              : s.solar === 'NO'
                ? 'Sem carga solar direta. Confira as temperaturas de bulbo úmido natural e de globo.'
                : 'A indicação de carga solar direta está pendente.'
            : undefined
        }
      >
        <Typography variant="body2">
          {sensors || variable
            ? 'A temperatura de bulbo úmido natural (TBN) e a temperatura de globo (TG) entram nas duas equações. Em ambiente externo com carga solar direta, inclui-se também a temperatura de bulbo seco (TBS).'
            : 'A ficha recebeu ' +
              (s.mode === 'DIRECT'
                ? 'um índice representativo diretamente do aparelho.'
                : 'uma série de índices e utiliza sua média aritmética.') +
              ' Sem os dados de cada sensor, a memória não reproduz as temperaturas de origem.'}{' '}
          Consulte a{' '}
          <a href={nho + '#page=11'} target="_blank" rel="noopener noreferrer">
            NHO 06 (2025), item 5.1, p. 10
          </a>
          .
        </Typography>
      </Explain>
    </>
  );
}
export function HeatCalculation({
  a,
  result,
  route = 0,
  preliminary,
  navigate,
}: {
  a: HeatAssessment;
  result: ReturnType<typeof calculateHeat>;
  route?: number;
  preliminary?: boolean;
  navigate?: (step: number, id: string) => void;
}) {
  const clothes = HEAT_CLOTHING.find((c) => c.id === a.clothing);
  const rows = result.situations;
  const parts = calculationParts(a);
  const last = parts.length;
  const criteria = [
    ['NR-15 · NHO 06 (2017)', result.nr15],
    ['NR-9 · Quadro 4', result.nr9],
    ['NHO 06 (2025)', result],
  ] as const;
  function weighted(key: 'mean' | 'metabolism', total: number | null) {
    if (total == null || rows.some((r) => r[key] == null || r.minutes == null))
      return 'Aguardando dados';
    const sum = rows.reduce((n, r) => n + r[key]! * r.minutes!, 0);
    return (
      '(' +
      rows.map((r) => fmt(r[key]) + ' × ' + fmt(r.minutes)).join(' + ') +
      ') ÷ 60 = ' +
      fmt(sum) +
      ' ÷ 60 = ' +
      value(total, key === 'mean' ? '°C' : 'W')
    );
  }
  function shortcut(step: number, id: string, label: string) {
    return (
      navigate && (
        <HeatResultShortcut label={label} onClick={() => navigate(step, id)} />
      )
    );
  }
  function block(index: number, children: React.ReactNode) {
    if (route && route !== index) return null;
    return (
      <Stack data-heat-target={index} spacing={2} sx={{ minWidth: 0 }}>
        <Typography component="h3" variant="body1" fontWeight={700}>
          {parts[index - 1]}
        </Typography>
        {children}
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
            result.raw == null || result.metabolism == null
              ? 'Pendente'
              : preliminary || !result.valid || result.value == null
                ? 'Preliminar'
                : 'Disponível'
          }
        >
          <Typography variant="body1" fontWeight={700}>
            IBUTG médio sem ajuste — {value(result.raw)} · Taxa metabólica média
            — {value(result.metabolism, 'W')} · {fmt(result.minutes)} min
          </Typography>
        </HeatResultHeading>
      )}
      {preliminary && (
        <Alert severity="warning">
          <strong>Resultado preliminar</strong> ·{' '}
          {shortcut(3, 'pending', 'Consultar pendências em 4.1')}
        </Alert>
      )}
      {a.situations.map((s, i) => {
        const r = rows[i];
        const base = i * 4 + 1;
        if (!r || (route && (route < base || route > base + 3))) return null;
        const activity = HEAT_ACTIVITIES.find((c) => c.id === s.activityId);
        return (
          <React.Fragment key={s.id}>
            {block(
              base,
              <>
                <Typography variant="body1" fontWeight={700}>
                  {s.location || 'Local pendente'} · Permanência —{' '}
                  {value(r.minutes, 'min')}
                </Typography>
                {shortcut(0, 'planning', 'Conferir planejamento em 1.2')}
              </>,
            )}
            {block(
              base + 1,
              <>
                <Inputs s={s} mean={r.mean} />
                {shortcut(0, 'readings', 'Conferir medições em 1.3')}
              </>,
            )}
            {block(base + 2, <IndexCalculation s={s} mean={r.mean} />)}
            {block(
              base + 3,
              <>
                <Typography variant="body2">
                  <strong>Atividade observada</strong> · {s.task || 'Pendente'}
                </Typography>
                <Typography variant="body2">
                  <strong>Atividade análoga</strong> ·{' '}
                  {activity?.label || 'Pendente'} ·{' '}
                  <strong>{value(r.metabolism, 'W')}</strong>
                </Typography>
                {shortcut(0, 'activities', 'Conferir atividade em 1.4')}
              </>,
            )}
          </React.Fragment>
        );
      })}
      {block(
        last - 1,
        <>
          <Grid
            label="Ponderação pelo tempo"
            headers={['Situação', 'Permanência', 'IBUTG', 'Taxa metabólica']}
            rows={[
              ...rows.map((r, i) => [
                'Situação ' + (i + 1),
                value(r.minutes, 'min'),
                value(r.mean),
                value(r.metabolism, 'W'),
              ]),
              [
                'Resultado ponderado',
                value(result.minutes, 'min'),
                value(result.raw),
                value(result.metabolism, 'W'),
              ],
            ]}
          />
          {rows.length === 1 && result.minutes === 60 && (
            <Typography variant="body2">
              A única situação ocupa os 60 minutos. Seu peso é 60 ÷ 60 = 1, por
              isso as médias mantêm os valores da situação.
            </Typography>
          )}
          <Explain title="Como foram calculadas as médias ponderadas?">
            <Typography variant="body2">
              Tempo total · {rows.map((r) => fmt(r.minutes)).join(' + ')} ={' '}
              {fmt(result.minutes)} min
            </Typography>
            <Typography variant="body2">
              IBUTG médio · {weighted('mean', result.raw)}
            </Typography>
            <Typography variant="body2">
              Taxa metabólica média ·{' '}
              {weighted('metabolism', result.metabolism)}
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        last,
        <>
          <Typography variant="body2">
            {clothes?.label ?? 'Vestimenta pendente'} ·{' '}
            {a.hood ? 'Com capuz (+1 °C)' : 'Sem capuz'}
          </Typography>
          <Grid
            label="Ajuste por vestimenta"
            headers={['Referência', 'Ajuste total', 'IBUTG ajustado']}
            rows={criteria.map(([name, c]) => [
              name,
              c.adjustment == null ? 'Pendente' : sign(c.adjustment) + ' °C',
              value(c.value),
            ])}
          />
          <Explain title="Por que os ajustes podem variar entre os critérios?">
            <Typography variant="body2">
              As tabelas variam conforme a edição. A memória soma ao IBUTG médio
              o ajuste da roupa e, quando aplicável, o do capuz. Sem
              correspondência na tabela, o ajuste fica pendente.
            </Typography>
            {criteria.map(([name, c]) => (
              <Typography key={name} variant="body2">
                {name} ·{' '}
                {c.adjustment == null || result.raw == null || c.value == null
                  ? 'Pendente'
                  : fmt(result.raw) +
                    ' ' +
                    sign(c.adjustment) +
                    ' = ' +
                    value(c.value)}
              </Typography>
            ))}
            <Typography variant="body2">
              <a
                href="/biblioteca/nr15-texto-oficial-2025.pdf#page=5"
                target="_blank"
                rel="noopener noreferrer"
              >
                NR-15, Anexo 3, item 2.1
              </a>{' '}
              ·{' '}
              <a
                href="/biblioteca/nr09-texto-oficial-2026.pdf#page=22"
                target="_blank"
                rel="noopener noreferrer"
              >
                NR-9, Anexo III, Quadro 4
              </a>{' '}
              ·{' '}
              <a
                href={nho + '#page=23'}
                target="_blank"
                rel="noopener noreferrer"
              >
                NHO 06 (2025), Quadro 2, p. 22
              </a>
            </Typography>
          </Explain>
          {shortcut(1, 'clothing', 'Conferir vestimenta em 2.3')}
        </>,
      )}
      <Explain title="Como interpretar a memória de cálculo?">
        <Typography variant="body2">
          <strong>Calor do ambiente.</strong> O Índice de Bulbo Úmido Termômetro
          de Globo (IBUTG) combina o efeito da umidade e da evaporação no bulbo
          úmido natural com a resposta do globo à radiação térmica e ao ar. Com
          sol direto em ambiente externo, também se considera a temperatura do
          ar pelo bulbo seco. Veja a{' '}
          <a href={nho + '#page=11'} target="_blank" rel="noopener noreferrer">
            NHO 06 (2025), item 5.1, p. 10
          </a>
          .
        </Typography>
        <Typography variant="body2">
          <strong>Esforço.</strong> A taxa metabólica em watts (W) estima a
          energia que o corpo utiliza na tarefa. Compare a descrição observada
          com a atividade da tabela para conferir a origem do valor. Consulte o{' '}
          <a href={nho + '#page=12'} target="_blank" rel="noopener noreferrer">
            Quadro 1, p. 11
          </a>
          .
        </Typography>
        <Typography variant="body2">
          <strong>Tempo.</strong> Multiplica-se cada índice e cada taxa pelos
          minutos correspondentes, somam-se os produtos de cada grandeza e
          divide-se cada soma por 60. As duas médias representam a mesma hora
          consecutiva mais desfavorável. Veja a{' '}
          <a href={nho + '#page=17'} target="_blank" rel="noopener noreferrer">
            NHO 06, item 5.3, p. 16
          </a>{' '}
          e a{' '}
          <a href={nho + '#page=18'} target="_blank" rel="noopener noreferrer">
            continuação, p. 17
          </a>
          .
        </Typography>
        <Typography variant="body2">
          <strong>Comparação.</strong> O IBUTG da situação vem das medições. O
          médio pondera as permanências. O ajustado incorpora a vestimenta para
          cada critério. Consulte os itens 3.2 a 3.4 para interpretar os
          resultados.
        </Typography>
        <Typography variant="body2">
          <strong>Precisão.</strong> O cálculo usa a precisão original. A tela
          exibe até quatro casas decimais, por isso refazer as contas com os
          números exibidos pode produzir pequenas diferenças.
        </Typography>
      </Explain>
    </Stack>
  );
}
