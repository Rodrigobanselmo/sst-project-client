import { heatPlotFrame, responsiveTableHead } from './heat-collection-styles';
import { HeatResultShortcut } from './HeatResultShortcut';
import { HeatResultHeading } from './HeatResultHeading';
import React from 'react';
import { Box, Stack, Tooltip, Typography } from '@mui/material';
import {
  heatNumber,
  type HeatAssessment,
  type calculateHeat,
} from 'core/utils/heat-assessment';
import { Explain } from './HeatResultComparison';
import { HeatResultTable, unit } from './HeatResultTable';
import { nhoDecision } from './HeatNhoResult';

export const comparisonParts = [
  '3.5.1 Finalidade dos critérios',
  '3.5.2 Quadro comparativo',
  '3.5.3 Comparação gráfica',
  '3.5.4 Critério mais restritivo',
  '3.5.5 Aplicação no PGR',
  '3.5.6 Fundamentação e interpretação conjunta',
];
const purposes = [
  'Prevenção da exposição ao calor · Anexo III',
  'Avaliação de insalubridade · Anexo 3',
  'Higiene ocupacional · Fundacentro, 3ª edição (2025)',
  'Referência para análise previdenciária do período de exposição',
];
const temp = (v: number | null) => unit(v, '°C');
export const marginText = (m: number) =>
  Math.abs(m) <= 1e-9
    ? 'No limite'
    : (Math.abs(m) < 0.00005 ? 'Menos de 0,0001 °C' : temp(Math.abs(m))) +
      (m < 0 ? ' acima' : ' abaixo');
type Column = {
  name: string;
  value: number | null;
  limit: number | null;
  adjustment: number | null;
  action: number | null;
  margin: number | null;
  reason: string;
};
type Props = {
  a: HeatAssessment;
  r: ReturnType<typeof calculateHeat>;
  columns: Column[];
  names: string[];
  min: number | null;
  partial: boolean;
  route?: number;
  navigate?: (step: number, id: string) => void;
  selected?: string | null;
  applied: (string | null | undefined)[];
  scheduled: (string | null | undefined)[];
  viewing: boolean;
  application: React.ReactNode;
  alerts: React.ReactNode;
};
function tone(m: number | null) {
  return m != null && m < -1e-9 ? 'error.main' : 'text.primary';
}
function Plot({
  columns,
  range,
}: Pick<Props, 'columns'> & { range: readonly number[] | null }) {
  const points = columns.flatMap((c) =>
    c.margin != null && c.value != null && c.limit != null
      ? [c.value, c.limit]
      : [],
  );
  if (!points.length)
    return (
      <Typography>
        Sem valores comparáveis. Confira os motivos no quadro comparativo.
      </Typography>
    );
  const showRange = range && columns[2]?.margin != null;
  if (showRange) points.push(...range);
  const start = Math.floor(Math.min(...points)) - 1,
    end = Math.ceil(Math.max(...points)) + 1;
  const pos = (v: number) => (100 * (v - start)) / (end - start);
  return (
    <Stack
      spacing={3}
      sx={{
        ...heatPlotFrame,
        px: 3,
        py: 2,
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <Typography align="center" variant="body2">
        ● IBUTG considerado　│ Limite de exposição · Escala comum em °C
        {showRange &&
          ' · Região de incerteza da NHO 06 (hachurada) acima de ' +
            temp(range[0]) +
            ' até ' +
            temp(range[1]) + ', inclusive'}
      </Typography>
      {columns.map((c) => (
        <Box key={c.name}>
          <Stack
            direction="row"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={1}
          >
            <Typography variant="body2">
              <strong>{c.name}</strong>
              {c.margin != null && (
                <>
                  {' '}
                  · IBUTG {temp(c.value)} · Limite {temp(c.limit)}
                </>
              )}
            </Typography>
            <Typography variant="body2" fontWeight={700}>
              {c.margin == null ? c.reason : marginText(c.margin)}
            </Typography>
          </Stack>
          {c.margin != null && c.value != null && c.limit != null && (
            <Box
              role="img"
              aria-label={
                c.name +
                ' · IBUTG ' +
                temp(c.value) +
                ' · Limite ' +
                temp(c.limit) +
                ' · ' +
                marginText(c.margin)
              }
              sx={{
                position: 'relative',
                height: 6,
                my: 3,
                mx: 2,
                bgcolor: 'text.secondary',
                borderRadius: 2,
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  left: pos(Math.min(c.limit, c.value)) + '%',
                  width: Math.abs(pos(c.limit) - pos(c.value)) + '%',
                  height: '100%',
                  bgcolor: tone(c.margin),
                }}
              />
              {showRange && c === columns[2] && (
                <Box
                  sx={{
                    position: 'absolute',
                    top: -5,
                    height: 16,
                    left: pos(range[0]) + '%',
                    width: pos(range[1]) - pos(range[0]) + '%',
                    color: 'text.primary',
                    backgroundImage:
                      'repeating-linear-gradient(120deg, transparent 0 3px, currentColor 3px 4px)',
                  }}
                />
              )}
              <Box
                sx={{
                  position: 'absolute',
                  left: pos(c.limit) + '%',
                  top: -9,
                  height: 22,
                  width: 2,
                  bgcolor: 'text.primary',
                  transform: 'translateX(-50%)',
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  left: pos(c.value) + '%',
                  top: '50%',
                  transform: 'translate(-50%,-50%)',
                  width: 15,
                  height: 15,
                  borderRadius: '50%',
                  border: 2,
                  borderColor: 'text.primary',
                  bgcolor: tone(c.margin),
                }}
              />
            </Box>
          )}
        </Box>
      ))}
      <Stack direction="row" justifyContent="space-between">
        {[start, (start + end) / 2, end].map((v) => (
          <Typography key={v} variant="caption">
            {temp(v)}
          </Typography>
        ))}
      </Stack>
    </Stack>
  );
}
export function HeatCriteriaPanel({
  a,
  r,
  columns,
  names,
  min,
  partial,
  route = 0,
  navigate,
  selected,
  applied,
  scheduled,
  viewing,
  application,
  alerts,
}: Props) {
  // These distances are for the chart only. Ranking and PGR use the engine result.
  const preview =
    !r.valid &&
    r.missing.length > 0 &&
    r.missing.every((x) => ['representative', 'stabilized'].includes(x.field));
  const chart = preview
    ? columns.map((c) =>
        c.reason === 'Coleta incompleta' && c.value != null && c.limit != null
          ? { ...c, margin: c.limit - c.value }
          : c,
      )
    : columns;
  // LTCAT is displayed separately and does not participate in heatComparison.
  const eligible = columns
    .slice(0, 3)
    .filter((c) => c.margin != null && c.limit != null);
  const lowest =
    min == null ? null : Math.min(...eligible.map((c) => c.limit!));
  const tied = eligible.filter(
    (c) => lowest != null && Math.abs(c.limit! - lowest) <= 1e-9,
  );
  const lowestLine = lowest != null && (
    <Typography>
      Menor limite de exposição ·{' '}
      <strong>
        {tied.map((c) => c.name).join(' e ')} · {temp(lowest)}
      </strong>
    </Typography>
  );
  const summary =
    min == null
      ? preview
        ? 'Confirme a estabilização e os 60 minutos críticos em 2.4 para comparar as margens.'
        : 'Menos de dois critérios comparáveis'
      : (min < -1e-9
          ? 'Maior ultrapassagem'
          : min > 1e-9
            ? 'Menor distância abaixo do limite'
            : 'No limite') +
        ' · ' +
        names.join(' e ') +
        (Math.abs(min) > 1e-9 ? ' · ' + marginText(min) : '');
  const n = r.nho06;
  const u = heatNumber(a.measurementUncertainty);
  const source = a.uncertaintySource?.trim();
  const range =
    a.acclimatization === 'YES' && a.routine !== 'NON_ROUTINE'
      ? n.uncertainty
      : null;
  function block(i: number, content: React.ReactNode) {
    if (route && route !== i) return null;
    return (
      <Stack data-heat-target={i} spacing={2}>
        <Typography component="h3" fontWeight={700}>
          {comparisonParts[i - 1]}
        </Typography>
        {content}
      </Stack>
    );
  }
  function link(step: number, id: string, label: string) {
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
      }}
    >
      {!route && (
        <HeatResultHeading
          state={
            preview ? 'Preliminar' : min == null ? 'Pendente' : 'Disponível'
          }
        >
          <Typography fontWeight={700}>
            IBUTG médio sem ajuste — {temp(r.raw)} · Taxa metabólica média —{' '}
            {unit(r.metabolism, 'W')}
          </Typography>
          <Typography fontWeight={700}>
            {partial ? 'Comparação parcial · ' : ''}
            {summary}
          </Typography>
          {lowestLine}
          {!viewing && (
            <Typography>
              PGR previsto ·{' '}
              <strong>{selected ?? 'Consultar política em 3.5.5'}</strong>
            </Typography>
          )}
        </HeatResultHeading>
      )}
      {alerts}
      {block(
        1,
        <>
          <HeatResultTable
            rows={columns.map((c, i) => [c.name, purposes[i]])}
          />
          <Explain title="Por que comparar a mesma exposição por critérios diferentes?">
            <Typography>
              A medição é comum, mas cada análise responde a uma pergunta. A
              prevenção orienta medidas de controle. A análise de insalubridade
              e a previdenciária exigem conclusões próprias. A NHO 06 também
              examina o teto de cada situação térmica.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        2,
        <>
          <Box
            component="table"
            aria-label="Comparação dos critérios de calor"
            sx={{
              width: '100%',
              tableLayout: 'fixed',
              borderCollapse: 'collapse',
              typography: 'body2',
              color: 'text.primary',
              '& th, & td': {
                p: 2,
                borderBottom: 1,
                borderColor: 'divider',
                textAlign: 'right',
                color: 'text.primary',
              },
              '& th:first-of-type': { textAlign: 'left' },
              '& thead': { bgcolor: 'action.hover' },
              '@container (max-width: 720px)': {
                '&, & tbody, & tr': { display: 'block' },
                '& thead': responsiveTableHead,
                '& tbody th': {
                  flexWrap: 'wrap',
                  bgcolor: 'action.hover',
                  mt: 3,
                },
                '& td, & th': {
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 2,
                },
                '& td::before': {
                  content: 'attr(data-label)',
                  textAlign: 'left',
                },
              },
            }}
          >
            <thead>
              <tr>
                {[
                  'Critério',
                  'Ajuste',
                  'IBUTG considerado',
                  'Nível de ação',
                  'Limite',
                  'Resultado',
                ].map((label, i) => (
                  <th key={label} scope="col">
                    <Tooltip
                      arrow
                      describeChild
                      title={
                        [
                          'Finalidade indicada em 3.5.1',
                          'Incremento por vestimenta',
                          'IBUTG após o ajuste',
                          'Referência preventiva quando aplicável',
                          'Limite de exposição da média',
                          'Distância entre o IBUTG e o limite',
                        ][i]
                      }
                    >
                      <span tabIndex={0}>{label}</span>
                    </Tooltip>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {columns.map((c, i) => {
                const omit =
                  (i === 1 && r.nr15.outOfScope) || (i === 3 && !!c.reason);
                const hasAction =
                  (i === 0 || (i === 2 && a.routine !== 'NON_ROUTINE')) &&
                  a.acclimatization === 'YES';
                return (
                  <tr key={c.name}>
                    <th scope="row">
                      <Tooltip arrow describeChild title={purposes[i]}>
                        <span tabIndex={0}>{c.name}</span>
                      </Tooltip>
                      {[
                        applied.includes(c.name) && 'PGR aplicado',
                        scheduled.includes(c.name) && 'PGR programado',
                        selected === c.name && 'PGR previsto',
                      ].map(
                        (label) =>
                          label && (
                            <Typography
                              key={label}
                              display="block"
                              variant="caption"
                            >
                              {label}
                            </Typography>
                          ),
                      )}
                    </th>
                    <td data-label="Ajuste">
                      {omit ? '—' : temp(c.adjustment)}
                    </td>
                    <td data-label="IBUTG considerado">
                      <strong>{omit ? '—' : temp(c.value)}</strong>
                    </td>
                    <td data-label="Nível de ação">
                      {hasAction ? temp(c.action) : '—'}
                    </td>
                    <td data-label="Limite">
                      <strong>{omit ? '—' : temp(c.limit)}</strong>
                    </td>
                    <td data-label="Resultado">
                      <strong>
                        {c.margin == null ? (
                          c.reason
                        ) : (
                          <>
                            <Box
                              component="span"
                              sx={{ color: tone(c.margin) }}
                            >
                              ●{' '}
                            </Box>
                            {marginText(c.margin)}
                          </>
                        )}
                      </strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Box>
          <Typography variant="caption">
            O traço indica que a referência não se aplica ou está fora do
            escopo. Valores pendentes aguardam dados.
          </Typography>
          {r.nr15.outOfScope && (
            <Typography>
              NR-15 fora da comparação por{' '}
              {a.routine === 'NON_ROUTINE'
                ? 'atividade eventual ou não rotineira'
                : 'trabalho a céu aberto sem fonte artificial de calor'}
              .
            </Typography>
          )}
        </>,
      )}
      {block(
        3,
        <>
          {preview && (
            <Typography fontWeight={700}>
              Prévia gráfica · A coleta aguarda confirmação técnica em 2.4.
            </Typography>
          )}
          <Plot columns={chart} range={range} />
          {preview && link(1, 'procedure', 'Conferir a coleta em 2.4')}
          <Explain title="Como interpretar as diferenças entre os limites?">
            <Typography>
              À direita da linha, o ponto indica ultrapassagem. Sobre a linha,
              indica igualdade. À esquerda, indica resultado abaixo do limite.
              Confira também o nível de ação e o teto em 3.4. A escala
              representa a média e não resume esses outros critérios.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        4,
        <>
          <Typography fontWeight={700}>
            {partial ? 'Comparação parcial · ' : ''}
            {summary}
          </Typography>
          {lowestLine}
          {lowest != null && (
            <Typography>
              Entre NR-9, NR-15 e NHO 06, entram na comparação apenas os
              critérios com margem disponível. O LTCAT aparece para consulta.{' '}
              {eligible.some(
                (c) => Math.abs(c.value! - eligible[0].value!) > 1e-9,
              )
                ? 'Os IBUTGs considerados diferem. Confira os ajustes por vestimenta no quadro. O menor limite pode não produzir a maior ultrapassagem.'
                : tied.length === eligible.length
                  ? 'O IBUTG considerado e o limite coincidem entre os critérios comparáveis. As finalidades permanecem distintas.'
                  : 'Com o mesmo IBUTG considerado, a diferença de margem decorre dos limites de cada critério.'}
            </Typography>
          )}
          {names.length > 1 && (
            <Typography>
              Os critérios destacados têm a mesma margem. A política da empresa
              define qual referência pode seguir para o PGR.
            </Typography>
          )}
          <Explain title="Como identificar o critério mais restritivo?">
            <Typography>
              Para cada critério comparável, subtraímos o IBUTG considerado do
              limite. A menor margem indica a maior ultrapassagem ou, se todos
              estiverem abaixo, o resultado mais próximo do limite. A comparação
              precede o arredondamento para preservar diferenças pequenas.
            </Typography>
          </Explain>
          <Explain title="Por que o LTCAT fica fora da seleção?">
            <Typography>
              A linha previdenciária usa o IBUTG da NHO 06 e o limite da NR-15
              como referência de comparação. A conclusão depende da análise do
              período de exposição. Essa linha não concorre à seleção para o
              PGR.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        5,
        <>
          {application}
          <Explain title="Como a política da empresa orienta o envio e a classificação do risco?">
            <Typography>
              A política define quais referências podem orientar o envio. O
              critério com maior ultrapassagem pode ficar fora dessa seleção.
              Confira a justificativa da classificação e os alertas de teto. A
              previsão descreve um novo envio. Os vínculos aplicados ou
              programados mostram decisões de envios anteriores.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        6,
        <>
          <Typography>
            {a.acclimatization === 'UNKNOWN'
              ? 'Aclimatização a confirmar'
              : a.acclimatization === 'YES'
                ? 'Trabalhador aclimatizado'
                : 'Trabalhador não aclimatizado'}{' '}
            · NHO 06 · {nhoDecision(r)[0]}
          </Typography>
          {columns[0].margin != null && columns[2].margin != null && (
            <Typography>
              Os limites da NR-9 e da NHO 06{' '}
              {columns[0].limit === columns[2].limit
                ? 'coincidem em ' + temp(n.limit)
                : 'são ' +
                  temp(columns[0].limit) +
                  ' e ' +
                  temp(n.limit) +
                  ', respectivamente'}
              .{' '}
              {a.routine === 'NON_ROUTINE'
                ? 'A NHO 06 considera a condição de exposição eventual.'
                : a.acclimatization === 'NO'
                  ? 'Para o trabalhador não aclimatizado, o Quadro 1 da NR-9 e a Tabela 1 da NHO 06 fornecem os limites.'
                  : 'Para o trabalhador aclimatizado, confira também os níveis de ação.'}{' '}
              {columns[1].margin != null &&
                'A NR-15 utiliza seu próprio quadro de limites, com referência de ' +
                  temp(r.nr15.limit) +
                  ' para esta avaliação.'}
            </Typography>
          )}
          {range && (
            <Typography>
              Região de incerteza da NHO 06 · acima de {temp(range[0])} até{' '}
              {temp(range[1])}, inclusive
            </Typography>
          )}
          <Typography>
            {u != null && u > 0 && source
              ? 'Incerteza expandida documentada · ± ' +
                temp(u) +
                ' · ' +
                source
              : a.measurementUncertainty?.trim() || source
                ? 'Há dados parciais de incerteza individual. Confira o valor e a fonte em 2.1.3.'
                : 'Esta comparação dispensa o preenchimento da incerteza expandida individual do IBUTG médio.'}
          </Typography>
          {link(1, 'equipment', 'Entender a incerteza do IBUTG em 2.1.3')}
          <Explain title="Como as referências metodológicas influenciam o resultado?">
            <Typography>
              A NR-9, Anexo III, e a NR-15, Anexo 3, remetem à NHO 06 de 2017
              nos aspectos que especificam. A análise técnica da edição de 2025
              apresenta separadamente o teto por situação e a região de
              incerteza quando aplicável. Compare também os ajustes por
              vestimenta, que podem mudar o IBUTG considerado.
            </Typography>
            {link(2, 'nr15', '3.2 · NR-15 — Anexo 3')}
            {link(2, 'nr9', '3.3 · NR-9 — Anexo III')}
            {link(2, 'nho06', '3.4 · Fundacentro — NHO 06 (2025)')}
          </Explain>
        </>,
      )}
    </Stack>
  );
}
