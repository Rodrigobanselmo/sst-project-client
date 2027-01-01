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
  if (m == null) return null;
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
  );
}
export function HeatNr9Result({
  a,
  result: r,
  technicalReviewed = a.reviewed,
}: {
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
  const rows = [
    ['Tempo total', unit(r.minutes, 'min')],
    ['Taxa metabólica média', unit(m, 'W')],
    [
      'Aclimatização',
      unknown ? 'A confirmar' : yes ? 'Aclimatizado' : 'Não aclimatizado',
    ],
    ...(!unknown
      ? [['Taxa de referência do Quadro 1', unit(q1?.[0] ?? null, 'W')]]
      : []),
    ...(yes
      ? [['Taxa de referência do Quadro 2', unit(q2?.[0] ?? null, 'W')]]
      : []),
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
  return (
    <Stack spacing={5} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}>
        <Typography variant="body2">
          NR-9 · Anexo III · Prevenção da exposição ao calor
          {!technicalReviewed ? ' · Prévia para revisão técnica' : ''}
        </Typography>
        <Typography variant="h6">{title}</Typography>
        <Typography variant="body2">
          {pgr
            ? `Prévia para o PGR · IBUTG ${unit(pgr.value, '°C')} · Limite ${unit(pgr.limit, '°C')} (Quadro ${yes ? 2 : 1})`
            : 'Prévia para o PGR pendente de avaliação pela NR-9.'}
        </Typography>
        {!pending && value != null && limit != null && (
          <Typography
            fontWeight={700}
            color={
              exceeded ? 'error.main' : alert ? 'warning.main' : 'text.primary'
            }
          >
            {yes && !exceeded && action != null
              ? comparison(value, action, 'nível de ação')
              : comparison(value, limit, 'limite de exposição')}
          </Typography>
        )}
      </Box>
      <HeatResultTable rows={rows} />
      <Box>
        <Typography fontWeight={700} color={risk.level === 6 ? 'error.main' : 'text.primary'}>
          Risco ocupacional · {risk.label}
        </Typography>
        <Typography>{risk.reason}</Typography>
        {a.acclimatization === 'NO' && uncertainty != null && uncertainty > 0 && a.uncertaintySource?.trim() && pgr && (
          <Typography>
            Incerteza expandida ±{unit(uncertainty, '°C')} · Intervalo de {unit(pgr.value - uncertainty, '°C')} a {unit(pgr.value + uncertainty, '°C')} · {a.uncertaintySource}
          </Typography>
        )}
        <Typography variant="body2" color="text.secondary">
          Critério interno do SimpleSST. A probabilidade depende da severidade no destino da medição.
        </Typography>
      </Box>
      <Box>
        <Typography fontWeight={700}>
          Determinação das referências de exposição
        </Typography>
        {unknown ? (
          <Typography>
            Confirme a aclimatização no item 2.3. O Quadro 1 estabelece o nível
            de ação para aclimatizados e o limite para não aclimatizados.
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
      </Box>
      <Box>
        <Typography fontWeight={700}>Fundamentação técnica</Typography>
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
        {clothes && !clothingPending && adjustment != null && r.raw != null && (
          <Typography>
            Para {clothes.label.toLowerCase()}
            {a.hood ? ', com capuz' : ''}, o ajuste do Quadro 4 é de{' '}
            {unit(adjustment, '°C')}. O IBUTG médio dos 60 minutos críticos{' '}
            {adjustment === 0
              ? 'permaneceu em ' + unit(value, '°C')
              : 'passou de ' + unit(r.raw, '°C') + ' para ' + unit(value, '°C')}
            .
          </Typography>
        )}
        {adjustment !== r.adjustment && (
          <Typography>
            A NR-9 segue o Quadro 4, cujo ajuste difere do previsto na NHO 06
            (3ª edição).
          </Typography>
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
          Conclusão preventiva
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
            {comparison(value, action, 'nível de ação')} de {unit(action, '°C')}
            .
          </Typography>
        )}
      </Box>
      <Box>
        <Typography variant="h6" component="h3" sx={{ fontWeight: 800 }}>
          Conduta preventiva
        </Typography>
        {pending ? (
          <>
            {r.missing.map((x, i) => (
              <Typography key={i}>{x.message}</Typography>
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
            {m != null && (!q1 || !q2) && (
              <Typography>
                Solicitar avaliação técnica específica para a faixa metabólica.
              </Typography>
            )}
          </>
        ) : (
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
                O IBUTG também supera {unit(q2?.[1] ?? null, '°C')} do Quadro 2.
                Adequar a rotina ou alternar tarefas para reduzir a exposição
                (item 4.2.2).{' '}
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
            Fornecer vestimenta adequada à atividade e à exposição (item 4.1.2).
          </Typography>
        )}
        <Typography>
          Manter procedimento de emergência específico para calor (item 6).
        </Typography>
      </Box>
      <Box component="details">
        <Box component="summary" sx={{ cursor: 'pointer', fontWeight: 700 }}>
          Base técnica e legal
        </Box>
        <Stack spacing={2} sx={{ mt: 3 }}>
          <Typography>
            MTE · NR-9, Anexo III (2026) · O item 3.3 remete à NHO 06 da
            Fundacentro, 2ª edição (2017). Para taxas intermediárias, aplica-se
            o item 9 da NHO 06.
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
        </Stack>
      </Box>
    </Stack>
  );
}
