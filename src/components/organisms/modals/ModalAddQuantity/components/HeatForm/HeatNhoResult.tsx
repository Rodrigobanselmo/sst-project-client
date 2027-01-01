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
  technicalReviewed = a.reviewed,
}: {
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
  return (
    <Stack spacing={5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}>
        <Typography variant="body2">
          Fundacentro · NHO 06 · 3ª edição (2025)
          {!technicalReviewed ? ' · Prévia para revisão técnica' : ''}
        </Typography>
        <Typography variant="h6">{title}</Typography>
        {r.valid && relation && (
          <Typography fontWeight={700}>{relation}</Typography>
        )}
      </Box>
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
          ...(known
            ? [
                [
                  `Taxa de referência da Tabela ${table}`,
                  unit(row?.[0] ?? null, 'W'),
                ],
              ]
            : []),
          ['IBUTG médio sem ajuste', temp(r.raw)],
          ['Ajuste por vestimenta', temp(r.adjustment)],
          ['IBUTG considerado', temp(value)],
          ...(accl ? [['Nível de ação', temp(action)]] : []),
          ['Limite de exposição', temp(limit)],
        ]}
      />
      <Box>
        <Typography fontWeight={700}>
          Determinação do limite de exposição
        </Typography>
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
        {clothing && (
          <Typography>
            {clothing.label}
            {a.hood ? ', com capuz' : ''} · Ajuste de {temp(r.adjustment)}{' '}
            conforme o Quadro 2.
          </Typography>
        )}
        {accl && (
          <Typography>
            {actionRow
              ? 'Nível de ação de ' +
                temp(action) +
                ' para ' +
                unit(actionRow[0], 'W') +
                ' (Tabela 1).'
              : 'Taxa fora da faixa da Tabela 1.'}{' '}
            {uncertainty
              ? 'Região de incerteza de ' +
                temp(uncertainty[0]) +
                ' a ' +
                temp(uncertainty[1]) +
                ' (Tabela 4). Nessa faixa, a exposição real pode superar o limite.'
              : 'Região de incerteza sem referência tabelada.'}
          </Typography>
        )}
      </Box>
      <Box>
        <Typography fontWeight={700}>
          Valor teto por situação térmica
        </Typography>
        <Typography>
          O teto da Tabela 3 depende da atividade em cada situação e vale para
          ambas as condições de aclimatização. Para taxas intermediárias, usa-se
          a taxa imediatamente superior (item 9). Até 240 W, o teto é 38 °C.
        </Typography>
      </Box>
      {ceiling.map((c, i) => {
        const s = r.situations[i];
        const peak = s.peak != null && s.mean != null;
        return (
          <Box key={i} sx={{ borderLeft: 2, borderColor: 'divider', pl: 4 }}>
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
                conservador para séries variáveis, compara-se ao teto o maior
                IBUTG pontual da série com o ajuste de vestimenta.
              </Typography>
            )}
            <Typography>
              {peak ? 'Máximo pontual ajustado' : 'IBUTG da situação ajustado'}{' '}
              ·{' '}
              <Box component="strong" sx={{ color: 'primary.main' }}>
                {temp(c.value)}
              </Box>{' '}
              · Teto ·{' '}
              <Box component="strong" sx={{ color: 'primary.main' }}>
                {temp(c.limit)}
              </Box>
            </Typography>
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
          As médias das situações variam de {temp(Math.min(...means))} a{' '}
          {temp(Math.max(...means))}. Confirme se há alternância rotineira e
          significativa entre ambientes quentes e frios. Se confirmada, a nota 5
          do Quadro 3 orienta supervisão médica e estudos prévios que demonstrem
          recuperação térmica individual suficiente, mesmo com média abaixo do
          limite.
        </Alert>
      )}
      <Box>
        <Typography component="h3" variant="h6">
          <Box
            component="strong"
            sx={{ color: 'primary.main', fontWeight: 800 }}
          >
            Conclusão técnica
          </Box>
        </Typography>
        {!r.valid ? (
          r.missing.map((x, i) => <Typography key={i}>{x.message}</Typography>)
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
            Evitar exposição acima do teto sem vestimentas especiais ou outras
            proteções adequadas.
          </Typography>
        )}
      </Box>
      <Box component="details">
        <Box component="summary" sx={{ cursor: 'pointer', fontWeight: 700 }}>
          Base técnica
        </Box>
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
      </Box>
    </Stack>
  );
}
