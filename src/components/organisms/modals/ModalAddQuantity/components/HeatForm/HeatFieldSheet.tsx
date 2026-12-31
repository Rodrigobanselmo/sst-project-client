import { HeatEquipmentPicker } from '@v2/pages/companies/ho-monitoring/HeatEquipmentPicker';
import { HeatActivitySuggestion } from './HeatActivitySuggestion';
import { heatReuse } from './heat-reuse';
import {
  heatPlanning,
  heatFieldTarget,
  reconcileHeatChecks,
} from './heat-wizard-flow';
import { heatStabilityAdvice } from './heat-stability-advice';
import { heatPeriodAdvice } from './heat-period-advice';
import { useAuth } from 'core/contexts/AuthContext';
import { HeatTimePreview } from './HeatTimePreview';
import { HeatTimeField } from './HeatTimeField';
import React from 'react';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import {
  Alert,
  Box,
  FormControlLabel,
  Radio,
  RadioGroup,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  MenuItem,
  Stack,
  TextField,
  Typography,
  Tooltip,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import {
  calculateHeat,
  heatReadingSchedule,
  heatCollectionPeriod,
  withHeatEnd,
  heatNumber,
  HeatSituation,
  heatSensors,
  heatPoint,
  heatSamplingPlan,
  heatCount,
  emptySensorRow,
  HeatAssessment,
  HEAT_CLOTHING,
} from 'core/utils/heat-assessment';
import { HEAT_ACTIVITIES } from 'core/utils/heat-tables';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

const f = (n: number | null | undefined) =>
  n == null ? '—' : n.toLocaleString('pt-BR', { maximumFractionDigits: 4 });
const heatRange = (readings: string[]) => {
  const values = readings.map(heatNumber);
  if (values.some((v) => v === null)) return null;
  return Math.max(...(values as number[])) - Math.min(...(values as number[]));
};
function AdjustHeatStart({
  index,
  situation,
  suggestion,
  onConfirm,
}: {
  index: number;
  situation: HeatSituation;
  suggestion: ReturnType<typeof heatCollectionPeriod>['adjustments'][number];
  onConfirm: () => void;
}) {
  const [confirming, setConfirming] = React.useState(false);
  if (!confirming)
    return (
      <SActionButton sx={{ mt: 3 }} onClick={() => setConfirming(true)}>
        Ajustar início para {suggestion.label}
      </SActionButton>
    );
  return (
    <Stack
      spacing={3}
      sx={{ mt: 3 }}
      role="group"
      aria-label="Confirmar ajuste de horário"
    >
      <Typography variant="body2">
        A situação {index + 1}
        {situation.location.trim()
          ? ' (' + situation.location.trim() + ')'
          : ''}{' '}
        começa às {heatReadingSchedule(situation).at(0)}. Você confirma que as
        leituras ocorreram das {suggestion.label} às {suggestion.end}? Só os
        horários desta situação serão alterados.
      </Typography>
      <Stack direction="row" gap={3} flexWrap="wrap">
        <SActionButton onClick={() => setConfirming(false)}>
          Manter horário
        </SActionButton>
        <SActionButton appearance="brand-light" onClick={onConfirm}>
          Confirmar ajuste
        </SActionButton>
      </Stack>
    </Stack>
  );
}

function hasSamples(s: HeatSituation) {
  return (
    s.samples?.some((row) =>
      Object.values(row).some((value) => value.trim()),
    ) ?? false
  );
}

function variablePatch(
  s: HeatSituation,
  total: number,
): Partial<HeatSituation> {
  const { step, target } = heatSamplingPlan(s, total);
  return {
    mode: 'VARIABLE',
    interval: step,
    samples: s.samples ?? Array.from({ length: target || 1 }, emptySensorRow),
  };
}

function HeatHint({
  label,
  children,
}: {
  label: string;
  children: React.ReactElement;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <Tooltip
      describeChild
      arrow
      placement="top"
      leaveDelay={250}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      PopperProps={{ disablePortal: true }}
      title={children}
    >
      <Box
        component="button"
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
        sx={{
          display: 'inline-flex',
          verticalAlign: 'middle',
          color: 'info.main',
          cursor: 'help',
          border: 0,
          bgcolor: 'transparent',
          p: 0,
        }}
      >
        <InfoOutlined fontSize="small" />
      </Box>
    </Tooltip>
  );
}

function HeatHeading({
  hint,
  children,
}: {
  hint: React.ReactElement;
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'baseline',
        gap: '12px',
        ml: '-32px !important',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignSelf: 'flex-start',
          mt: '2px',
          flexShrink: 0,
        }}
      >
        {hint}
      </Box>
      <Typography component="h4" variant="body1" sx={{ fontWeight: 700 }}>
        {children}
      </Typography>
    </Box>
  );
}

function SensorReadings({
  s,
  index,
  total,
  summaryView,
  change,
}: {
  s: HeatSituation;
  index: number;
  total: number;
  summaryView?: boolean;
  change: (patch: Partial<HeatSituation>) => void;
}) {
  const [collapsed, setCompact] = React.useState(false);
  const compact = summaryView ?? collapsed;
  if (s.solar !== 'YES' && s.solar !== 'NO') return null;
  const variable = s.mode === 'VARIABLE';
  const rows = variable ? s.samples! : s.sensors!;
  const plan = heatSamplingPlan(s, total);
  const edit = (values: typeof rows) =>
    change(variable ? { samples: values } : { sensors: values });
  const filled = rows.some((r) => Object.values(r).some((v) => v.trim()));
  const schedule = heatReadingSchedule(s);
  const result = heatSensors(s);
  const reuse = heatReuse(s, total);
  const minuteSeries = reuse?.minuteSeries;
  const atLimit =
    !variable &&
    total === 1 &&
    heatNumber(s.minutes) === 60 &&
    rows.length >= 60;
  const highlight = { color: 'primary.main', fontWeight: 700 };
  const difficulty = heatStabilityAdvice(s);
  const solar = s.solar === 'YES';
  const names = { tbn: 'Tbn', tg: 'Tg', tbs: 'Tbs' };
  const weights = { tbn: '0,7', tg: solar ? '0,2' : '0,3', tbs: '0,1' };
  const interval =
    'Leituras ' + (rows.length - result.count + 1) + ' a ' + rows.length;
  const formula = (numeric: boolean) =>
    result.averages
      .map(
        ({ key, mean }) =>
          weights[key] + ' × ' + (numeric ? f(mean) : names[key]),
      )
      .join(' + ');
  const labels = { tbn: 'Bulbo úmido natural', tg: 'Globo', tbs: 'Bulbo seco' };
  return (
    <Stack spacing={5} id={'heat-situations.' + index + '.sensors'}>
      <Stack direction="row" alignItems="center" spacing={3}>
        <Typography fontWeight={700}>
          {variable
            ? 'Amostragem em intervalos fixos'
            : 'Estabilização documentada'}{' '}
          · {rows.length} leituras
        </Typography>
        {summaryView === undefined && (
          <SActionButton
            aria-pressed={compact}
            onClick={() => setCompact(!compact)}
          >
            {compact ? 'Ver detalhes' : 'Resumir leituras'}
          </SActionButton>
        )}
      </Stack>
      {variable ? (
        <Stack spacing={3} id={`heat-situations.${index}.samples`}>
          <Typography variant="body2">
            Use esta estratégia quando a exposição apresentar variações
            significativas. A NHO 06 (item 8.2) prevê ao menos 20 medições
            consecutivas em intervalos fixos nos 60 minutos mais desfavoráveis.
            Prefira registro eletrônico sequencial. As leituras de estabilização
            ficam separadas.
          </Typography>

          {(total === 1 || plan.step !== 1) && (
            <TextField
              select
              label="Intervalo praticado em campo"
              value={plan.step}
              disabled={filled}
              helperText={
                filled
                  ? 'O intervalo é preservado para manter os horários das leituras preenchidas.'
                  : ''
              }
              onChange={(e) => {
                const interval = Number(e.target.value) as 1 | 2 | 3;
                change({
                  interval,
                  samples: Array.from(
                    { length: 60 / interval },
                    emptySensorRow,
                  ),
                });
              }}
            >
              {[1, 2, 3].map((n) => (
                <MenuItem key={n} value={n}>
                  {n} min
                </MenuItem>
              ))}
            </TextField>
          )}
          {plan.target > 0 && rows.length !== plan.target && (
            <SActionButton
              disabled={rows
                .slice(plan.target)
                .some((r) => Object.values(r).some((v) => v.trim()))}
              onClick={() =>
                edit(
                  Array.from(
                    { length: plan.target },
                    (_, k) => rows[k] ?? emptySensorRow(),
                  ),
                )
              }
            >
              Adequar campos vazios ao plano
            </SActionButton>
          )}
        </Stack>
      ) : (
        <Typography variant="body2">
          Registre uma linha por minuto. Nas últimas cinco leituras, cada sensor
          deve variar no máximo 0,4 °C.
        </Typography>
      )}
      {!variable && result.mean !== null && (
        <Alert severity="success" role="status">
          Estabilização comprovada. O cálculo do IBUTG usa somente as leituras
          da {rows.length - 4}ª à {rows.length}ª.
          {rows.length > 5 && ' As anteriores ficam disponíveis para consulta.'}
        </Alert>
      )}
      {!compact && (
        <>
          {rows.map((r, j) => (
            <Box
              key={j}
              sx={{
                ...(!variable &&
                  result.mean !== null &&
                  j >= rows.length - 5 && {
                    bgcolor: 'action.selected',
                    borderLeft: 3,
                    borderColor: 'primary.main',
                    pl: 2,
                    borderRadius: 1,
                  }),
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(' + result.averages.length + ',minmax(0,1fr))',
                  sm:
                    '90px repeat(' +
                    result.averages.length +
                    ',minmax(0,1fr)) 90px',
                },
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  gridColumn: { xs: '1 / -1', sm: 'auto' },
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 600,
                }}
              >
                <strong>{j + 1}ª leitura</strong>
                <br />
                {schedule.at(j)}
              </Typography>
              {result.averages.map(({ key }) => (
                <TextField
                  key={key}
                  label={names[key] + ' (°C)'}
                  value={r[key]}
                  inputProps={{
                    inputMode: 'decimal',
                    maxLength: 30,
                    'aria-label':
                      labels[key] + ', leitura ' + (j + 1) + ' (°C)',
                  }}
                  onChange={(e) =>
                    edit(
                      rows.map((item, k) =>
                        j === k ? { ...item, [key]: e.target.value } : item,
                      ),
                    )
                  }
                />
              ))}
              <Typography
                variant="body2"
                sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' } }}
              >
                IBUTG
                <br />
                <strong>{f(heatPoint(s, r))} °C</strong>
              </Typography>
            </Box>
          ))}
          <Stack direction="row" spacing={3}>
            {!atLimit &&
              (variable || result.incomplete || result.mean !== null) && (
                <SActionButton
                  disabled={
                    rows.length >= 120 ||
                    (variable && rows.length >= plan.target)
                  }
                  onClick={() => {
                    setCompact(false);
                    edit([...rows, emptySensorRow()]);
                  }}
                >
                  Adicionar leitura
                </SActionButton>
              )}
            {!variable && rows.length > 5 && (
              <SActionButton
                onClick={() => change({ sensors: rows.slice(0, -1) })}
              >
                Remover última leitura
              </SActionButton>
            )}
          </Stack>
        </>
      )}
      {compact && rows.length <= 10 && (
        <Typography variant="body2">
          IBUTG por {schedule.startError ? 'leitura' : 'horário'} (°C) ·{' '}
          {rows
            .map(
              (r, k) =>
                (schedule.startError ? 'Nº ' + (k + 1) : schedule.at(k)) +
                ' — ' +
                f(heatPoint(s, r)),
            )
            .join(' · ')}
        </Typography>
      )}
      {variable ? (
        <Stack spacing={3}>
          {compact && rows.length > 10 && (
            <Typography variant="body2">
              {rows.filter((r) => heatPoint(s, r) !== null).length} de{' '}
              {rows.length} leituras completas ·{' '}
              {schedule.startError
                ? 'Horário pendente'
                : schedule.at(0) + ' às ' + schedule.lastTime}
            </Typography>
          )}
          <Typography fontWeight={700}>
            IBUTG médio ·{' '}
            <Box
              component="span"
              sx={{
                color: plan.mean === null ? 'inherit' : 'primary.main',
                whiteSpace: 'nowrap',
              }}
            >
              {f(plan.mean)} °C
            </Box>
            　 Máximo pontual ·{' '}
            <Box
              component="span"
              sx={{
                color: plan.peak === null ? 'inherit' : 'primary.main',
                whiteSpace: 'nowrap',
              }}
            >
              {f(plan.peak)} °C
            </Box>
          </Typography>
          {plan.issue && <Alert severity="info">{plan.issue}</Alert>}
          <FormControlLabel
            control={
              <SCircularCheckbox
                checked={!!s.variableConfirmed}
                disabled={plan.mean === null || rows.length !== plan.target}
                onChange={(e) =>
                  change({ variableConfirmed: e.target.checked })
                }
              />
            }
            label="Confirmo que as medições são válidas, que as variações decorrem da exposição, que a série representa os 60 minutos mais desfavoráveis e que examinei a média e o máximo pontual. Se indicarem condições aceitáveis e inaceitáveis, respectivamente, realizei a análise detalhada necessária."
          />
        </Stack>
      ) : (
        <>
          {!result.incomplete && result.mean === null && (
            <Alert
              severity="info"
              icon={false}
              sx={{ '& .MuiAlert-message': { pl: '32px', width: '100%' } }}
            >
              <HeatHeading
                hint={
                  <HeatHint label="Entenda a verificação dos sensores">
                    {difficulty ? (
                      <Stack spacing={2}>
                        <Typography variant="body2" fontWeight={700}>
                          Dificuldade persistente de estabilização
                        </Typography>
                        <Typography variant="body2">
                          O conjunto não estabilizou em duas verificações
                          consecutivas. Nas leituras {difficulty.end - 4} a{' '}
                          {difficulty.end}, a amplitude ultrapassou 0,4 °C em{' '}
                          {difficulty.sensors.join(' e ')}.
                        </Typography>
                        <Typography variant="body2">
                          Confira o posicionamento e o funcionamento do
                          equipamento, o tempo de estabilização e possíveis
                          mudanças na ventilação, na radiação térmica ou no
                          ciclo de produção.
                        </Typography>
                        <Typography variant="body2">
                          Se a variação fizer parte do processo, avalie a
                          representatividade da série completa conforme a NHO 06
                          (2025), item 8.2. Evite selecionar apenas um trecho
                          estável que omita picos de exposição.
                        </Typography>
                        <Typography variant="caption">
                          Aviso consultivo do SimpleSST. A repetição da
                          instabilidade não invalida automaticamente a coleta.
                        </Typography>
                      </Stack>
                    ) : (
                      <Typography variant="body2">
                        A amplitude é a diferença entre a maior e a menor
                        temperatura de cada sensor nas cinco últimas leituras.
                        Confira o posicionamento e o funcionamento do
                        equipamento.
                      </Typography>
                    )}
                  </HeatHint>
                }
              >
                {atLimit
                  ? 'Período planejado concluído · 60 de 60 minutos'
                  : `Estabilização ainda não atingida após ${rows.length} leituras`}
              </HeatHeading>
              {atLimit ? (
                <>
                  Os sensores não estabilizaram nas últimas cinco leituras.
                  {schedule.startError &&
                    ' Informe o início para comparar os horários.'}
                  {!minuteSeries &&
                    !schedule.startError &&
                    ' Revise a série e o plano de amostragem.'}
                </>
              ) : (
                <>
                  <Typography variant="body2">
                    Nas últimas cinco leituras, a amplitude ultrapassou 0,4 °C
                    em{' '}
                    {result.averages
                      .filter((sensor) => !sensor.stable)
                      .map((sensor) => names[sensor.key])
                      .join(' e ')}
                    . Confira o equipamento e as condições do ambiente.
                  </Typography>
                  {rows.length < 20 ? (
                    <>
                      <Typography variant="body2" sx={{ mt: 2 }}>
                        Acrescente uma leitura por minuto. Se todos os sensores
                        estabilizarem, a ficha usará as cinco leituras mais
                        recentes no cálculo do IBUTG. Nesse caso, você pode
                        parar antes da 20ª leitura.
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 2 }}>
                        <Box component="strong" sx={highlight}>
                          {rows.length === 19 ? (
                            'Falta 1 leitura'
                          ) : (
                            <>Faltam {20 - rows.length} leituras</>
                          )}{' '}
                          para chegar à 20ª.
                        </Box>{' '}
                        Se os sensores ainda não tiverem estabilizado, você
                        poderá continuar a verificação ou avaliar se as
                        oscilações vêm do ambiente de trabalho. A ficha mostrará
                        quais leituras podem ser reaproveitadas nessa avaliação.
                      </Typography>
                    </>
                  ) : (
                    <>
                      {!minuteSeries && (
                        <Typography variant="body2" sx={{ mt: 2 }}>
                          Você pode continuar a verificação ou avaliar as
                          variações térmicas.
                          {schedule.startError &&
                            ' Informe o horário inicial para comparar as leituras com o plano.'}
                        </Typography>
                      )}
                      {!minuteSeries && reuse && (
                        <Typography variant="body2" sx={{ mt: 2 }}>
                          O plano{' '}
                          {hasSamples(s)
                            ? 'em andamento'
                            : 'sugerido pelo SimpleSST'}{' '}
                          usa{' '}
                          <Box component="strong" sx={highlight}>
                            {plan.target}{' '}
                            {plan.target === 1 ? 'leitura' : 'leituras'} a cada{' '}
                            {plan.step} {plan.step === 1 ? 'minuto' : 'minutos'}
                          </Box>
                          .{' '}
                          {reuse.count ? (
                            <>
                              Você pode copiar{' '}
                              <Box component="strong" sx={highlight}>
                                {reuse.count}{' '}
                                {reuse.count === 1
                                  ? 'leitura compatível'
                                  : 'leituras compatíveis'}
                              </Box>{' '}
                              para os horários vazios ou{' '}
                              {hasSamples(s)
                                ? 'retomar a amostragem anterior'
                                : 'abrir o plano em branco'}
                              .
                            </>
                          ) : (
                            'Retome a amostragem para conferir os horários já preenchidos.'
                          )}{' '}
                          {reuse.remaining ? (
                            <>
                              Só para esse plano,{' '}
                              {reuse.count ? 'após a cópia, ' : ''}
                              <Box component="strong" sx={highlight}>
                                {reuse.remaining === 1 ? (
                                  'resta 1 leitura'
                                ) : (
                                  <>restam {reuse.remaining} leituras</>
                                )}
                              </Box>{' '}
                              a completar.
                            </>
                          ) : reuse.count ? (
                            'A cópia completa o plano.'
                          ) : (
                            'Plano completo.'
                          )}{' '}
                          As leituras originais serão preservadas.
                        </Typography>
                      )}
                      {reuse?.outside && total === 1 && (
                        <Typography variant="body2">
                          Há amostras posteriores à última leitura. Retome a
                          amostragem para revisar esses horários antes de mudar
                          de estratégia.
                        </Typography>
                      )}
                    </>
                  )}
                </>
              )}
              {minuteSeries && (
                <Stack spacing={2} sx={{ mt: 4, alignItems: 'flex-start' }}>
                  <HeatHeading
                    hint={
                      <HeatHint label="Critérios de amostragem da NHO 06">
                        <Stack spacing={2}>
                          <Typography variant="body2">
                            Quando a exposição varia significativamente, a NHO
                            06 prevê pelo menos 20 medições consecutivas em
                            intervalos fixos dentro dos 60 minutos mais
                            desfavoráveis. Oscilações acentuadas podem exigir
                            mais medições.
                          </Typography>
                          <Typography variant="body2">
                            Verifique se as medições são válidas, se as
                            oscilações decorrem da exposição e se a série
                            representa esse período.
                          </Typography>
                          <Box
                            component="a"
                            href="/biblioteca/fundacentro-nho-06-2025.pdf#page=33"
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                              color: 'inherit',
                              textDecoration: 'underline',
                            }}
                          >
                            Fundacentro · NHO 06, 3ª edição (2025), item 8.2, p.
                            32 ↗
                          </Box>
                        </Stack>
                      </HeatHint>
                    }
                  >
                    {atLimit
                      ? 'Cálculo do IBUTG com a série completa'
                      : 'Se as leituras representam os 60 minutos mais desfavoráveis'}
                  </HeatHeading>
                  {atLimit ? (
                    <Typography variant="body2">
                      Considerando que você escolheu os 60 minutos mais
                      desfavoráveis da jornada, as{' '}
                      <Box component="strong" sx={highlight}>
                        60 leituras com intervalo de 1 minuto
                      </Box>{' '}
                      cobrem todo o período crítico.
                      <Box component="span" sx={{ display: 'block' }}>
                        Utilize a série completa para calcular o IBUTG médio e
                        revisar o máximo pontual no detalhamento.
                      </Box>
                    </Typography>
                  ) : (
                    <Typography variant="body2">
                      Você tem{' '}
                      <Box component="strong" sx={highlight}>
                        {rows.length} leituras com intervalo de 1 minuto
                      </Box>
                      . Siga os procedimentos abaixo:
                      <Box component="span" sx={{ display: 'block' }}>
                        Selecione a série, revise a média e o máximo pontual e
                        confirme se as leituras representam o período crítico.
                      </Box>
                    </Typography>
                  )}
                  {minuteSeries.differences > 0 && (
                    <Typography variant="body2">
                      Há diferenças em {minuteSeries.differences} horário(s).
                      Confira os valores editados na amostragem, que serão
                      mantidos.
                    </Typography>
                  )}
                  {summaryView === undefined && (
                    <SActionButton
                      appearance="brand-light"
                      onClick={() => {
                        setCompact(true);
                        change({
                          mode: 'VARIABLE',
                          interval: 1,
                          samples: minuteSeries.samples,
                          variableConfirmed: false,
                        });
                      }}
                    >
                      Utilizar as {rows.length} leituras realizadas
                    </SActionButton>
                  )}
                </Stack>
              )}
              {summaryView === undefined && (
                <Stack spacing={2} sx={{ mt: 4, alignItems: 'flex-start' }}>
                  {minuteSeries && !atLimit && (
                    <>
                      <HeatHeading
                        hint={
                          <HeatHint label="O que é o período crítico?">
                            <Stack spacing={2}>
                              <Typography variant="body2">
                                O período crítico corresponde aos 60 minutos
                                consecutivos mais desfavoráveis da jornada.
                                Considere o calor, o esforço físico e o tempo em
                                cada atividade. O momento de maior temperatura,
                                sozinho, não define esse período.
                              </Typography>
                              <Box
                                component="a"
                                href="/biblioteca/fundacentro-nho-06-2025.pdf#page=37"
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={{
                                  color: 'inherit',
                                  textDecoration: 'underline',
                                }}
                              >
                                Fundacentro · NHO 06, 3ª edição (2025), item
                                8.3, p. 36 ↗
                              </Box>
                            </Stack>
                          </HeatHint>
                        }
                      >
                        Se as leituras ainda não representam o período crítico
                      </HeatHeading>
                      <Typography variant="body2">
                        Adicione uma leitura por minuto para acompanhar as
                        variações. A ficha verificará novamente os cinco
                        registros mais recentes.
                      </Typography>
                    </>
                  )}
                  {!atLimit && (
                    <SActionButton
                      disabled={rows.length >= 120}
                      onClick={() => {
                        setCompact(false);
                        edit([...rows, emptySensorRow()]);
                      }}
                    >
                      {minuteSeries
                        ? 'Adicionar leitura e verificar a estabilização'
                        : 'Continuar verificando a estabilização'}
                    </SActionButton>
                  )}
                  {!minuteSeries && reuse && reuse.count > 0 && (
                    <SActionButton
                      onClick={() => {
                        setCompact(false);
                        change({
                          mode: 'VARIABLE',
                          interval: reuse.step,
                          samples: reuse.samples,
                          variableConfirmed: false,
                        });
                      }}
                    >
                      Confirmar e reaproveitar {reuse.count}{' '}
                      {reuse.count === 1 ? 'leitura' : 'leituras'}
                    </SActionButton>
                  )}
                  {((!minuteSeries && rows.length >= 20) ||
                    (hasSamples(s) && (!minuteSeries || plan.step !== 1))) && (
                    <SActionButton
                      onClick={() => change(variablePatch(s, total))}
                    >
                      {hasSamples(s)
                        ? 'Retomar amostragem'
                        : 'Avaliar variações térmicas sem copiar'}
                    </SActionButton>
                  )}
                </Stack>
              )}
            </Alert>
          )}
          <Box
            aria-live="polite"
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'minmax(0, 2fr) minmax(0, 1fr)',
              },
              gap: 6,
              pt: 5,
              borderTop: 1,
              borderColor: 'divider',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <Stack spacing={3}>
              <Box sx={{ fontWeight: 700, fontSize: 15 }}>
                Estabilidade dos sensores{' '}
                <Box
                  component="span"
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 400,
                    fontSize: 13,
                  }}
                >
                  (últimas 5 leituras)
                </Box>
              </Box>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1fr) auto auto',
                  gap: 3,
                  alignItems: 'center',
                  fontSize: 13,
                }}
              >
                <Box sx={{ fontWeight: 700, color: 'text.secondary' }}>
                  Sensor
                </Box>
                <Box
                  sx={{
                    fontWeight: 700,
                    color: 'text.secondary',
                    textAlign: 'right',
                  }}
                >
                  Amplitude
                </Box>
                <Box
                  sx={{
                    fontWeight: 700,
                    color: 'text.secondary',
                    textAlign: 'right',
                  }}
                >
                  Média
                </Box>
                {result.averages.map((sensor) => (
                  <React.Fragment key={sensor.key}>
                    <Box>
                      {labels[sensor.key]}{' '}
                      <Box
                        component="span"
                        sx={{
                          fontSize: 12,
                          color:
                            sensor.range != null && !sensor.stable
                              ? 'warning.main'
                              : 'text.secondary',
                        }}
                      >
                        —&nbsp;
                        {sensor.range == null
                          ? 'Incompleto'
                          : sensor.stable
                            ? 'Estável'
                            : 'Acima de 0,4 °C'}
                      </Box>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      {sensor.range == null ? '—' : f(sensor.range) + ' °C'}
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      {sensor.mean == null ? '—' : f(sensor.mean) + ' °C'}
                    </Box>
                  </React.Fragment>
                ))}
              </Box>
            </Stack>
            <Stack
              spacing={2}
              sx={{
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                borderLeft: { xs: 0, sm: 1 },
                borderTop: { xs: 1, sm: 0 },
                borderColor: { xs: 'divider', sm: 'divider' },
                pl: { sm: 5 },
                pt: { xs: 4, sm: 0 },
              }}
            >
              <Box sx={{ fontWeight: 700, fontSize: 15 }}>IBUTG</Box>
              {result.mean != null ? (
                <>
                  <Box
                    component="strong"
                    sx={{
                      color: 'primary.border',
                      fontSize: 26,
                      lineHeight: 1.3,
                      fontWeight: 700,
                    }}
                  >
                    {f(result.mean)} °C
                  </Box>
                  <Tooltip
                    arrow
                    describeChild
                    placement="top"
                    enterTouchDelay={0}
                    leaveTouchDelay={8000}
                    componentsProps={{
                      tooltip: {
                        sx: {
                          maxWidth: 'min(460px, 90vw)',
                          maxHeight: '55vh',
                          overflowY: 'auto',
                          overflowWrap: 'anywhere',
                          p: 5,
                          bgcolor: 'background.paper',
                          color: 'text.primary',
                          border: 1,
                          borderColor: 'divider',
                          boxShadow: 6,
                          fontSize: 13,
                          lineHeight: 1.6,
                        },
                      },
                      arrow: { sx: { color: 'background.paper' } },
                    }}
                    title={
                      <Stack
                        spacing={3}
                        sx={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        <strong>
                          {interval} · {solar ? 'Com' : 'Sem'} carga solar
                          direta
                        </strong>
                        {result.averages.map(({ key, mean }) => (
                          <Box key={key}>
                            <strong>
                              {labels[key]} ({names[key]})
                            </strong>
                            <Box>
                              (
                              {rows
                                .slice(-result.count)
                                .map((r) => r[key].trim().replace('.', ','))
                                .join(' + ')}
                              ) ÷ {result.count} = <strong>{f(mean)} °C</strong>
                            </Box>
                          </Box>
                        ))}
                        <Box
                          sx={{ borderTop: 1, borderColor: 'divider', pt: 3 }}
                        >
                          <strong>IBUTG = {formula(false)}</strong>
                          <Box>
                            {formula(true)} ={' '}
                            <strong>{f(result.mean)} °C</strong>
                          </Box>
                        </Box>
                      </Stack>
                    }
                  >
                    <Box
                      component="span"
                      tabIndex={0}
                      sx={{
                        cursor: 'help',
                        fontSize: 13,
                        textDecoration: 'underline dotted',
                        textUnderlineOffset: '4px',
                      }}
                    >
                      {interval}
                    </Box>
                  </Tooltip>
                </>
              ) : (
                <Typography variant="body2">
                  {result.incomplete
                    ? 'Complete as leituras.'
                    : atLimit && minuteSeries
                      ? 'Utilize as 60 leituras para ver o cálculo detalhado.'
                      : atLimit
                        ? 'Fim do período planejado. Revise as leituras e a estratégia de amostragem.'
                        : 'Estabilização pendente. Confira as opções acima.'}
                </Typography>
              )}
            </Stack>
          </Box>
        </>
      )}
    </Stack>
  );
}

const labels: Record<string, string> = {
  CHARACTERIZED: 'Insalubridade caracterizada — grau médio (20%)',
  NOT_CHARACTERIZED: 'Insalubridade não caracterizada pelo critério avaliado',
  OUT_OF_SCOPE: 'Fora do âmbito do Anexo 3',
  PENDING: 'Pendente de revisão profissional',
  INCONCLUSIVE: 'Inconclusivo — informações insuficientes',
  ACCEPTABLE: 'Condição aceitável pelo critério examinado',
  ACTION_EXCEEDED: 'Nível de ação ultrapassado',
  UNCERTAINTY: 'Região de incerteza',
  LIMIT_EXCEEDED: 'Limite de exposição ultrapassado',
  ACCLIMATIZATION_REQUIRED: 'Falta definir a aclimatização',
};
export type HeatFieldSection =
  | 'planning'
  | 'readings'
  | 'activities'
  | 'equipment'
  | 'environment'
  | 'clothing'
  | 'procedure'
  | 'calculation'
  | 'nr15'
  | 'nr9'
  | 'nho06'
  | 'pending'
  | 'consent'
  | 'history';
export function HeatFieldSheet(
  props: IUseModalQuantity & {
    section?: HeatFieldSection;
    reviewAllowed?: boolean;
    summaryView?: boolean;
    onLocate?: (field: string) => void;
  },
) {
  const show = (...sections: HeatFieldSection[]) =>
    !props.section || sections.includes(props.section);
  const { data, setData, setValue, heatIntent, setHeatIntent } = props;
  const a = data.heatAssessment!;
  const result = calculateHeat(a);
  const plan = heatPlanning(a.situations);
  const { user } = useAuth();
  const update = (
    patch: Partial<HeatAssessment>,
    adjustment?: number | null,
  ) => {
    const confirmation =
      adjustment === undefined
        ? undefined
        : {
            userId: user?.id,
            confirmedAt: new Date().toISOString(),
            index: adjustment,
            rows: a.situations.map((s) => ({
              id: s.id,
              from: heatReadingSchedule(s).from,
              count:
                (heatCount(s) - 1) *
                  (s.mode === 'VARIABLE' ? (s.interval ?? 1) : 1) +
                1,
            })),
          };
    if (
      patch.situations &&
      props.measurementError.startsWith('1.3 Estabilização e medições')
    )
      props.clearMeasurementError();
    setData((old) => ({
      ...old,
      heatTimeConfirmations: confirmation
        ? [...old.heatTimeConfirmations, confirmation]
        : old.heatTimeConfirmations,
      heatAssessment: reconcileHeatChecks(old.heatAssessment!, {
        ...old.heatAssessment!,
        ...patch,
        ...(patch.situations
          ? {
              situations: patch.situations.map((next) => {
                const previous = a.situations.find(
                  (item) => item.id === next.id,
                );
                if (
                  previous &&
                  (previous.time !== next.time ||
                    previous.nextDay !== next.nextDay ||
                    a.situations.length !== patch.situations!.length)
                ) {
                  return {
                    ...next,
                    ...(next.declared ? { declared: false } : {}),
                    ...(next.variableConfirmed
                      ? { variableConfirmed: false }
                      : {}),
                  };
                }
                return next;
              }),
              ...(patch.situations.length !== a.situations.length
                ? { stabilized: false }
                : {}),
            }
          : {}),
        reviewed: false,
      }),
    }));
    setValue('clothesType', 0);
  };
  const changeLabel = (field: string) => {
    const labels: Record<string, string> = {
      ibtug: 'IBUTG sem ajuste',
      mw: 'Metabolismo médio',
      clothesType: 'Ajuste de roupa',
      isAcclimatized: 'Aclimatização',
      measuredOn: 'Data da medição',
      selectedMeasurement: 'Resultado selecionado',
      selectionReason: 'Observações',
      environment: 'Ambiente',
      artificialSource: 'Fonte artificial',
      routine: 'Rotina',
      acclimatization: 'Aclimatização',
      clothing: 'Vestimenta',
      hood: 'Capuz',
      instrument: 'Medidor',
      calibration: 'Calibração',
      representative: 'Representatividade',
      stabilized: 'Procedimento das leituras',
      reviewed: 'Revisão profissional',
      location: 'Local',
      task: 'Atividade real',
      activityId: 'Atividade análoga',
      minutes: 'Permanência',
      time: 'Início',
      endTime: 'Fim',
      nextDay: 'Início no dia seguinte',
      solar: 'Carga solar direta',
      sensors: 'Sensores',
      mode: 'Modo de leitura',
      directValue: 'IBUTG do equipamento',
      declared: 'Estabilização declarada',
      samples: 'Amostras em intervalos fixos',
      interval: 'Intervalo de amostragem',
      variableConfirmed: 'Análise das variações',
      tbn: 'Bulbo úmido natural',
      tg: 'Globo',
      tbs: 'Bulbo seco',
      periodRationale: 'Justificativa da representatividade do período',
      stabilizationMinutes: 'Tempo de estabilização (min)',
      version: 'Versão',
    };
    const parts = field.split('.');
    if (parts[0] === 'heatAssessment') parts.shift();
    return parts
      .map((v: string, i: number) =>
        v === 'situations'
          ? 'Situação'
          : v === 'readings'
            ? 'Leitura'
            : /^\d+$/.test(v)
              ? String(Number(v) + 1)
              : labels[v] || v,
      )
      .join(' / ');
  };
  const changeValue = (field: string, value: any) => {
    if (value === null || value === undefined || value === '')
      return 'não informado';
    if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
    if (field.endsWith('activityId'))
      return (
        HEAT_ACTIVITIES.find((v) => v.id === value)?.label || String(value)
      );
    if (field.endsWith('clothing'))
      return HEAT_CLOTHING.find((v) => v.id === value)?.label || String(value);
    return (
      (
        {
          YES: 'Sim',
          NO: 'Não',
          UNKNOWN: 'A definir',
          CLOSED: 'Fechado',
          SIMPLE: 'Simplificado · Série de IBUTGs',
          DIRECT: 'Simplificado · IBUTG representativo',
          VARIABLE: 'Variações térmicas significativas',
          DETAILED: 'Detalhado',
          OPEN: 'A céu aberto',
          DAILY: 'Rotina diária',
          NON_ROUTINE: 'Eventual / não rotineira',
        } as Record<string, string>
      )[value] || String(value)
    );
  };
  const period = heatCollectionPeriod(a.situations);
  const move = (index: number, offset: number) => {
    const situations = [...a.situations];
    const target = index + offset;
    if (!situations[target]) return;
    [situations[index], situations[target]] = [
      situations[target],
      situations[index],
    ];
    update({ situations });
  };
  const row = (
    index: number,
    patch: Partial<HeatAssessment['situations'][number]>,
    confirmed = false,
  ) =>
    update(
      {
        situations: a.situations.map((s, i) => {
          if (i !== index) return s;
          const next = { ...s, ...patch };
          if (
            !('declared' in patch) &&
            !('variableConfirmed' in patch) &&
            Object.keys(patch).some((k) =>
              [
                'mode',
                'directValue',
                'readings',
                'samples',
                'interval',
                'time',
                'nextDay',
                'location',
                'minutes',
                'solar',
              ].includes(k),
            )
          ) {
            if (
              s.declared ||
              next.mode === 'SIMPLE' ||
              (!next.mode && 'readings' in patch)
            )
              next.declared = false;
            if (s.variableConfirmed) next.variableConfirmed = false;
          }
          return 'time' in patch ||
            'mode' in patch ||
            'samples' in patch ||
            'interval' in patch ||
            'nextDay' in patch ||
            next.readings.length !== s.readings.length ||
            next.sensors?.length !== s.sensors?.length
            ? withHeatEnd(next)
            : next;
        }),
      },
      confirmed ? index : undefined,
    );
  const select = (
    field:
      | 'environment'
      | 'artificialSource'
      | 'routine'
      | 'acclimatization'
      | 'clothing',
    label: string,
    options: readonly (readonly [string, string])[],
  ) => (
    <TextField
      select
      id={'heat-' + field}
      label={label}
      value={a[field]}
      onChange={(e) => update({ [field]: e.target.value })}
      fullWidth
    >
      {options.map(([id, name]) => (
        <MenuItem key={id} value={id}>
          {name}
        </MenuItem>
      ))}
    </TextField>
  );
  const check = (
    field: 'hood' | 'representative' | 'stabilized',
    label: string,
  ) => (
    <FormControlLabel
      id={'heat-' + field}
      control={
        <SCircularCheckbox
          checked={a[field]}
          onChange={(e) => update({ [field]: e.target.checked })}
        />
      }
      label={label}
    />
  );
  const focus = (field: string) => {
    if (props.onLocate) {
      props.onLocate(field);
      return;
    }
    const el = document.getElementById('heat-' + field);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.focus();
    el?.querySelector('input')?.focus();
  };
  return (
    <Stack
      spacing={10}
      sx={{
        width: '100%',
        minWidth: 0,
        py: 4,
        color: 'text.primary',
        '& .MuiTypography-root': { color: 'text.primary' },
        '& .MuiFormControlLabel-label': { color: 'text.primary' },
        '& .MuiFormHelperText-root': { color: 'text.secondary' },
      }}
    >
      {show('equipment', 'environment', 'clothing') && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 8,
          }}
        >
          {show('environment') && (
            <>
              {select('environment', 'Ambiente', [
                ['UNKNOWN', 'A definir'],
                ['CLOSED', 'Fechado'],
                ['OPEN', 'A céu aberto'],
              ])}
              {select('artificialSource', 'Fonte artificial de calor', [
                ['UNKNOWN', 'A definir'],
                ['YES', 'Presente'],
                ['NO', 'Ausente'],
              ])}
              {select('routine', 'Condição da exposição', [
                ['UNKNOWN', 'A definir'],
                ['DAILY', 'Integra a rotina diária'],
                [
                  'NON_ROUTINE',
                  'Eventual / não rotineira, sem exposição diária',
                ],
              ])}
            </>
          )}
          {show('clothing') && (
            <>
              {select('acclimatization', 'Aclimatização', [
                ['UNKNOWN', 'A definir'],
                ['YES', 'Aclimatizado, conforme avaliação pertinente'],
                ['NO', 'Não aclimatizado'],
              ])}
              {select('clothing', 'Vestimenta', [
                ['', 'Selecione'],
                ...HEAT_CLOTHING.map((c) => [c.id, c.label] as const),
              ])}
              {check(
                'hood',
                'Capuz cobrindo cabeça e pescoço, sem cobrir a face (+1 °C), quando aplicável',
              )}
            </>
          )}
          {show('equipment') && (
            <>
              {data.heatCompanyId && data.heatWorkspaceId && (
                <HeatEquipmentPicker
                  company={data.heatCompanyId}
                  workspace={data.heatWorkspaceId}
                  instrument={a.instrument}
                  onPick={(instrument, calibration) =>
                    update({ instrument, calibration, reviewed: false })
                  }
                />
              )}
              <TextField
                id="heat-instrument"
                label="Medidor — identificação, modelo e série"
                value={a.instrument}
                onChange={(e) => update({ instrument: e.target.value })}
              />
              <TextField
                id="heat-calibration"
                label="Certificado e condição de calibração"
                value={a.calibration}
                onChange={(e) => update({ calibration: e.target.value })}
                helperText="Verifique se a calibração era adequada na data da coleta."
              />
            </>
          )}
        </Box>
      )}
      {show('planning', 'readings', 'activities') && (
        <>
          {!props.section && (
            <Typography variant="h6" color="text.primary" id="heat-situations">
              Situações térmicas, atividades e leituras
            </Typography>
          )}
          {show('readings') && (
            <>
              <Typography variant="body2">
                Período da coleta ·{' '}
                <strong>
                  {period.period ||
                    (period.errors.length
                      ? 'Confira os horários das situações'
                      : 'Informe o início de cada situação')}
                </strong>
              </Typography>
              {props.manualTimes.length > 1 &&
                data.heatFieldOperation !== 'VIEW' && (
                  <Stack spacing={3}>
                    <Typography fontWeight={700}>
                      Prévia das alterações manuais de horário
                    </Typography>
                    <TableContainer>
                      <Table
                        size="small"
                        aria-label="Alterações manuais de horário"
                        sx={{
                          '& th': { fontWeight: 700 },
                          '& td': {
                            fontVariantNumeric: 'tabular-nums',
                            overflowWrap: 'anywhere',
                          },
                        }}
                      >
                        <TableHead>
                          <TableRow>
                            <TableCell>Situação térmica</TableCell>
                            <TableCell>Horário salvo</TableCell>
                            <TableCell>Novo horário</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {props.manualTimes.map(
                            ({ id, index, before, after }) => (
                              <TableRow key={id}>
                                <TableCell>
                                  {index + 1} ·{' '}
                                  {a.situations[index].location ||
                                    'Local não informado'}
                                </TableCell>
                                <TableCell>{before}</TableCell>
                                <TableCell>
                                  <strong>{after}</strong>
                                </TableCell>
                              </TableRow>
                            ),
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    <RadioGroup
                      row
                      aria-label="Tipo de justificativa"
                      value={props.collective ? 'shared' : 'individual'}
                      onChange={(_, value) =>
                        setData((old) => ({
                          ...old,
                          heatCollective: value === 'shared',
                        }))
                      }
                    >
                      <FormControlLabel
                        value="individual"
                        control={<Radio />}
                        label="Justificativa individual"
                      />
                      <FormControlLabel
                        value="shared"
                        control={<Radio />}
                        label="Justificativa coletiva"
                      />
                    </RadioGroup>
                    {props.collective ? (
                      <TextField
                        required
                        multiline
                        minRows={2}
                        label="Justificativa coletiva dos horários"
                        value={data.heatSharedReason}
                        error={!data.heatSharedReason.trim()}
                        inputProps={{ maxLength: 1000 }}
                        helperText={`O motivo será registrado em cada uma das ${props.manualTimes.length} situações acima.`}
                        onChange={(e) => {
                          const value = e.target.value;
                          setData((old) => ({
                            ...old,
                            heatSharedReason: value,
                          }));
                        }}
                      />
                    ) : (
                      <Typography variant="body2">
                        Informe o motivo em cada situação alterada abaixo.
                      </Typography>
                    )}
                  </Stack>
                )}
              {!!period.errors.length && data.heatFieldOperation !== 'VIEW' && (
                <HeatTimePreview
                  rows={a.situations}
                  onApply={(situations) =>
                    update({ situations, stabilized: false }, null)
                  }
                />
              )}
              {period.errors.map((message, index) => {
                const suggestion = period.adjustments[index];
                const situation = a.situations[index];
                return (
                  <Alert key={situation.id} severity="error">
                    <Box>{message}</Box>
                    {suggestion && data.heatFieldOperation !== 'VIEW' && (
                      <AdjustHeatStart
                        key={[
                          message,
                          situation.time,
                          situation.nextDay,
                          suggestion.end,
                        ].join('|')}
                        index={index}
                        situation={situation}
                        suggestion={suggestion}
                        onConfirm={() =>
                          row(
                            index,
                            {
                              time: suggestion.time,
                              nextDay: suggestion.nextDay || undefined,
                            },
                            true,
                          )
                        }
                      />
                    )}
                  </Alert>
                );
              })}
            </>
          )}
          {props.section === 'planning' && (
            <Stack spacing={2}>
              <Typography fontWeight={700}>
                {a.situations.length}{' '}
                {a.situations.length === 1
                  ? 'situação térmica'
                  : 'situações térmicas'}{' '}
                · {f(result.minutes)} de 60 min
              </Typography>
              <Typography variant="body2">
                <span role="status">
                  {plan.issue || 'Distribuição completa.'}
                </span>{' '}
                O tempo de permanência é independente do tempo de estabilização.
              </Typography>
            </Stack>
          )}
          {a.situations.map((s, i) => {
            const schedule = heatReadingSchedule(s);
            const simplified = s.mode !== 'DETAILED' && s.mode !== 'VARIABLE';
            const documentSensors = () =>
              row(i, {
                mode: 'DETAILED',
                sensors: s.sensors ?? Array.from({ length: 5 }, emptySensorRow),
              });
            const sensorCheck = s.mode === 'DETAILED' ? heatSensors(s) : null;
            const unstable =
              sensorCheck?.solarKnown &&
              !sensorCheck.incomplete &&
              sensorCheck.mean === null;
            const editable = data.heatFieldOperation !== 'VIEW';
            const advice = heatPeriodAdvice(a, s);
            const manual = props.manualTimes.find((item) => item.id === s.id);
            const reason = Object.prototype.hasOwnProperty.call(
              data.heatTimeReasons,
              s.id,
            )
              ? data.heatTimeReasons[s.id]
              : '';
            return (
              <Stack
                key={s.id}
                spacing={8}
                sx={{
                  pb: 8,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={3}
                >
                  <Typography color="text.primary" sx={{ fontWeight: 700 }}>
                    Situação {i + 1}
                  </Typography>
                  {show('planning') && a.situations.length > 1 && (
                    <>
                      <SActionButton
                        aria-label={`Mover situação ${i + 1} para cima`}
                        disabled={i === 0}
                        onClick={() => move(i, -1)}
                      >
                        ↑ Subir
                      </SActionButton>
                      <SActionButton
                        aria-label={`Mover situação ${i + 1} para baixo`}
                        disabled={i === a.situations.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        ↓ Descer
                      </SActionButton>
                    </>
                  )}
                  {show('readings') && (i > 0 || s.nextDay) && (
                    <FormControlLabel
                      label="Início no dia seguinte à data da coleta"
                      control={
                        <SCircularCheckbox
                          checked={!!s.nextDay}
                          onChange={(e) =>
                            row(i, { nextDay: e.target.checked || undefined })
                          }
                        />
                      }
                    />
                  )}
                </Stack>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                    gap: 8,
                  }}
                >
                  {show('readings') && (
                    <>
                      <TextField
                        select
                        label="Modo de leitura"
                        value={simplified ? 'SIMPLIFIED' : 'DETAILED'}
                        onChange={(e) =>
                          e.target.value === 'DETAILED'
                            ? documentSensors()
                            : row(i, {
                                mode:
                                  s.readings.some((v) => v.trim()) &&
                                  !s.directValue
                                    ? 'SIMPLE'
                                    : 'DIRECT',
                              })
                        }
                      >
                        <MenuItem value="SIMPLIFIED">Simplificado</MenuItem>
                        <MenuItem value="DETAILED">Detalhado</MenuItem>
                      </TextField>
                      {simplified && (
                        <TextField
                          select
                          label="Quais resultados estão disponíveis?"
                          value={s.mode ?? 'SIMPLE'}
                          onChange={(e) =>
                            row(i, {
                              mode:
                                e.target.value === 'DIRECT'
                                  ? 'DIRECT'
                                  : 'SIMPLE',
                            })
                          }
                        >
                          <MenuItem value="DIRECT">
                            IBUTG representativo do equipamento
                          </MenuItem>
                          <MenuItem value="SIMPLE">Série de IBUTGs</MenuItem>
                        </TextField>
                      )}
                      {(s.mode === 'DETAILED' || s.mode === 'VARIABLE') && (
                        <TextField
                          select
                          required
                          label="Carga solar direta"
                          helperText={
                            s.solar === 'YES'
                              ? 'Tbn, Tg e Tbs'
                              : s.solar === 'NO'
                                ? 'Tbn e Tg'
                                : 'Selecione para exibir os sensores.'
                          }
                          id={'heat-situations.' + i + '.solar'}
                          value={s.solar ?? 'UNKNOWN'}
                          onChange={(e) =>
                            row(i, {
                              solar: e.target.value as HeatSituation['solar'],
                            })
                          }
                        >
                          <MenuItem value="UNKNOWN">Selecione</MenuItem>
                          <MenuItem value="NO">Sem carga solar direta</MenuItem>
                          <MenuItem value="YES">
                            Com carga solar direta
                          </MenuItem>
                        </TextField>
                      )}
                    </>
                  )}
                  {props.section === 'planning' && (
                    <TextField
                      required
                      label="Permanência (min)"
                      id={`heat-situations.${i}.minutes`}
                      value={s.minutes}
                      inputProps={{ inputMode: 'decimal', maxLength: 30 }}
                      onChange={(e) => row(i, { minutes: e.target.value })}
                      helperText={
                        plan.suggestion(i) && editable ? (
                          <SActionButton
                            onClick={() =>
                              row(i, { minutes: plan.suggestion(i) })
                            }
                          >
                            Usar tempo restante · {plan.suggestion(i)} min
                          </SActionButton>
                        ) : a.situations.length === 1 ? (
                          'Uma única situação deve totalizar 60 min.'
                        ) : (
                          'Informe o tempo de exposição.'
                        )
                      }
                    />
                  )}
                  {show('planning', 'readings') && (
                    <TextField
                      id={`heat-situations.${i}.location`}
                      required
                      InputProps={{ readOnly: props.section === 'readings' }}
                      label="Local / condição térmica"
                      value={s.location}
                      onChange={(e) => row(i, { location: e.target.value })}
                    />
                  )}
                  {show('activities') && (
                    <>
                      <TextField
                        id={`heat-situations.${i}.task`}
                        label="Atividade real observada"
                        value={s.task}
                        onChange={(e) => row(i, { task: e.target.value })}
                      />
                      <HeatActivitySuggestion
                        key={JSON.stringify([
                          user?.id,
                          user?.companyId,
                          s.id,
                          s.task,
                          s.activityId,
                          s.location,
                          s.minutes,
                        ])}
                        fieldId={`heat-situations.${i}.activityId`}
                        selected={s.activityId}
                        onApply={(activityId) => row(i, { activityId })}
                      />
                      <TextField
                        id={`heat-situations.${i}.minutes`}
                        InputProps={{ readOnly: !!props.section }}
                        label="Permanência na composição (min)"
                        value={s.minutes}
                        inputProps={{ inputMode: 'decimal' }}
                        onChange={(e) => row(i, { minutes: e.target.value })}
                        helperText="Informe o tempo de exposição, sem confundi-lo com o de estabilização ou coleta."
                      />
                    </>
                  )}
                  {show('readings') && (
                    <HeatTimeField
                      id={`heat-situations.${i}.time`}
                      label={
                        s.mode === 'DIRECT'
                          ? 'Horário da leitura (HH:mm)'
                          : 'Início · primeira leitura (HH:mm)'
                      }
                      error={
                        !!period.errors[i] ||
                        (!!s.time && !!schedule.startError)
                      }
                      helperText={
                        period.errors[i] ||
                        (s.time && schedule.startError) ||
                        (s.mode === 'DIRECT'
                          ? 'Horário do IBUTG observado.'
                          : s.mode === 'VARIABLE'
                            ? 'Intervalo fixo de ' + s.interval + ' min.'
                            : 'Horários calculados em intervalos de 1 minuto.')
                      }
                      value={s.time}
                      placeholder="14:30"
                      onTime={(time) => row(i, { time })}
                    />
                  )}
                  {show('readings') && s.mode !== 'DIRECT' && (
                    <TextField
                      id={'heat-situations.' + i + '.endTime'}
                      label="Fim · última leitura (automático)"
                      InputProps={{ readOnly: true }}
                      value={schedule.startError ? '' : schedule.lastTime}
                      helperText={
                        s.endTime && s.endTime !== schedule.lastTime.slice(0, 5)
                          ? 'Fim informado anteriormente: ' +
                            s.endTime +
                            '. Confira o início e as leituras.'
                          : undefined
                      }
                    />
                  )}
                  {show('readings') && s.mode !== 'VARIABLE' && (
                    <TextField
                      label="Tempo de estabilização (min, opcional)"
                      value={s.stabilizationMinutes ?? ''}
                      inputProps={{ inputMode: 'numeric', maxLength: 6 }}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^\d*$/.test(value))
                          row(i, { stabilizationMinutes: value || undefined });
                      }}
                      helperText="Do posicionamento do conjunto até a confirmação da estabilidade."
                    />
                  )}
                  {show('readings') &&
                    props.manualTimes.length > 1 &&
                    manual &&
                    !props.collective &&
                    data.heatFieldOperation !== 'VIEW' && (
                      <TextField
                        required
                        multiline
                        minRows={2}
                        sx={{ gridColumn: '1 / -1' }}
                        label="Justificativa da alteração manual de horário"
                        inputProps={{ maxLength: 1000 }}
                        value={reason}
                        error={!reason.trim()}
                        helperText={
                          <>
                            Horário salvo · {manual.before} → {manual.after}.
                            Informe o motivo para salvar.
                          </>
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          setData((old) => ({
                            ...old,
                            heatTimeReasons: {
                              ...old.heatTimeReasons,
                              [s.id]: value,
                            },
                          }));
                        }}
                      />
                    )}
                </Box>
                {show('readings') && advice && (
                  <Stack spacing={4}>
                    <Alert severity="info" role="status">
                      <Stack spacing={2}>
                        <Typography fontWeight={700} variant="body2">
                          Atenção à representatividade da medição
                        </Typography>
                        {advice.paragraphs.map((text) => (
                          <Typography key={text} variant="body2">
                            {text}
                          </Typography>
                        ))}
                        {advice.context && (
                          <Typography variant="body2">
                            <strong>Para esta coleta</strong> — {advice.context}
                          </Typography>
                        )}
                        <Typography variant="caption">
                          A faixa das 09h30 às 15h00 é orientativa do SimpleSST.
                          A NHO 06 não fixa um horário de coleta.
                        </Typography>
                        <Typography variant="caption">
                          Referências técnicas — NHO 06 (2025), item 8.3, e
                          NR-15, Anexo 3, item 2.4.
                        </Typography>
                      </Stack>
                    </Alert>
                    <TextField
                      multiline
                      minRows={2}
                      label="Justificativa da representatividade do período (opcional)"
                      value={s.periodRationale ?? ''}
                      inputProps={{ maxLength: 1000 }}
                      helperText="Descreva por que este período representa a exposição na jornada."
                      onChange={(e) =>
                        row(i, { periodRationale: e.target.value || undefined })
                      }
                    />
                  </Stack>
                )}
                {show('readings') && s.mode === 'VARIABLE' && (
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={3}
                    flexWrap="wrap"
                  >
                    <Typography fontWeight={700}>
                      Variações térmicas significativas
                    </Typography>
                    {editable && (
                      <SActionButton
                        appearance="brand-light"
                        onClick={documentSensors}
                      >
                        Voltar à verificação dos sensores
                      </SActionButton>
                    )}
                  </Stack>
                )}
                {show('readings') &&
                  editable &&
                  s.mode !== 'VARIABLE' &&
                  !unstable &&
                  (simplified ||
                    !s.sensors?.some((r) =>
                      Object.values(r).some((v) => v.trim()),
                    ) ||
                    hasSamples(s)) && (
                    <Box>
                      <SActionButton
                        onClick={() =>
                          row(i, variablePatch(s, a.situations.length))
                        }
                      >
                        {hasSamples(s)
                          ? 'Retomar amostragem de variações térmicas'
                          : 'Já realizei a amostragem de variações térmicas em campo'}
                      </SActionButton>
                      {simplified && (
                        <Typography
                          display="block"
                          variant="caption"
                          color="text.secondary"
                        >
                          Essa opção abre o registro detalhado por sensores em
                          intervalos fixos. Os IBUTGs informados ficam
                          preservados.
                        </Typography>
                      )}
                    </Box>
                  )}
                {props.section === 'activities' && (
                  <Typography variant="body2">
                    Local: {s.location || 'Ainda não identificado'} ·{' '}
                    {heatCount(s)} {heatCount(s) === 1 ? 'leitura' : 'leituras'}{' '}
                    · IBUTG: {f(result.situations[i].mean)} °C
                  </Typography>
                )}
                {show('readings') && s.mode === 'DIRECT' && (
                  <Stack spacing={4}>
                    <TextField
                      id={`heat-situations.${i}.directValue`}
                      label="IBUTG representativo do equipamento (°C)"
                      inputProps={{ inputMode: 'decimal', maxLength: 30 }}
                      value={s.directValue ?? ''}
                      onChange={(e) => row(i, { directValue: e.target.value })}
                      helperText="Valor informado pelo profissional. Sem série de sensores, o máximo pontual não pode ser determinado."
                    />
                  </Stack>
                )}
                {show('readings') &&
                  (s.mode === 'DETAILED' || s.mode === 'VARIABLE') && (
                    <SensorReadings
                      s={s}
                      index={i}
                      key={s.mode}
                      summaryView={props.summaryView}
                      total={a.situations.length}
                      change={(patch) => row(i, patch)}
                    />
                  )}
                {show('readings') && (!s.mode || s.mode === 'SIMPLE') && (
                  <>
                    <Box
                      id={`heat-situations.${i}.readings`}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                          xs: '1fr 1fr',
                          sm: 'repeat(5, minmax(0,1fr))',
                        },
                        gap: 8,
                      }}
                    >
                      {s.readings.map((value, j) => (
                        <TextField
                          key={j}
                          id={`heat-situations.${i}.readings.${j}`}
                          label={`IBUTG ${j + 1} (°C)`}
                          value={value}
                          helperText={schedule.at(j)}
                          inputProps={{ inputMode: 'decimal', maxLength: 30 }}
                          onChange={(e) =>
                            row(i, {
                              readings: s.readings.map((v, k) =>
                                k === j ? e.target.value : v,
                              ),
                            })
                          }
                        />
                      ))}
                    </Box>
                    <Typography>
                      Média das {s.readings.length} leituras:{' '}
                      <Box
                        component="strong"
                        sx={{ color: 'primary.main', fontWeight: 700 }}
                      >
                        {f(result.situations[i].mean)} °C
                      </Box>
                    </Typography>
                    {result.situations[i].mean != null && (
                      <Typography variant="body2" color="text.secondary">
                        Amplitude do IBUTG: {f(heatRange(s.readings))} °C.
                        Verifique a estabilidade em cada sensor.
                      </Typography>
                    )}
                  </>
                )}
                {show('readings') && simplified && (
                  <Stack spacing={2}>
                    {s.mode !== 'DIRECT' && s.declared === undefined ? (
                      <Typography variant="body2" color="text.secondary">
                        Série anterior sem declaração individual de
                        estabilidade. O procedimento original foi preservado. Ao
                        alterar as leituras, confirme a estabilização em campo.
                      </Typography>
                    ) : (
                      <>
                        <FormControlLabel
                          control={
                            <SCircularCheckbox
                              id={`heat-situations.${i}.declared`}
                              checked={!!s.declared}
                              onChange={(e) =>
                                row(i, { declared: e.target.checked })
                              }
                            />
                          }
                          label="Declaro que verifiquei em campo pelo menos cinco leituras consecutivas a cada minuto, com amplitude de até 0,4 °C em cada sensor aplicável."
                        />
                        <Typography variant="caption">
                          {s.declared
                            ? 'Estabilização declarada pelo profissional.'
                            : 'Declaração pendente.'}{' '}
                          A ficha não verifica os sensores neste modo. Anexe os
                          registros disponíveis às evidências.
                        </Typography>
                      </>
                    )}
                  </Stack>
                )}
                <Stack direction="row" spacing={6} flexWrap="wrap">
                  {show('readings') && (!s.mode || s.mode === 'SIMPLE') && (
                    <>
                      <SActionButton
                        disabled={s.readings.length >= 120}
                        onClick={() =>
                          row(i, { readings: [...s.readings, ''] })
                        }
                      >
                        Adicionar leitura
                      </SActionButton>
                      {s.readings.length > 5 && (
                        <SActionButton
                          onClick={() =>
                            row(i, { readings: s.readings.slice(0, -1) })
                          }
                        >
                          Remover última leitura
                        </SActionButton>
                      )}
                    </>
                  )}
                  {show('planning') && a.situations.length > 1 && (
                    <SActionButton
                      onClick={() =>
                        update({
                          situations: a.situations
                            .filter((_, j) => j !== i)
                            .map((r) =>
                              a.situations.length === 2 && !r.minutes.trim()
                                ? { ...r, minutes: '60' }
                                : r,
                            ),
                        })
                      }
                    >
                      Remover situação
                    </SActionButton>
                  )}
                </Stack>
              </Stack>
            );
          })}
          {show('planning') && (
            <SActionButton
              disabled={a.situations.length >= 100}
              onClick={() =>
                update({
                  situations: [
                    ...a.situations,
                    {
                      id: crypto.randomUUID(),
                      location: '',
                      task: '',
                      activityId: '',
                      minutes: '',
                      time: '',
                      endTime: '',
                      mode: 'DIRECT',
                      readings: ['', '', '', '', ''],
                    },
                  ],
                })
              }
            >
              Adicionar situação térmica / atividade
            </SActionButton>
          )}
        </>
      )}
      {show('procedure') && (
        <Stack spacing={5}>
          <Stack
            spacing={2}
            sx={{ bgcolor: 'action.hover', p: 5, borderRadius: 2 }}
          >
            <Typography variant="h6">Resumo automático da coleta</Typography>
            <Typography variant="body2">
              1.2 · Planejamento — {plan.issue || '60 minutos distribuídos'}
            </Typography>
            {a.situations.map((s, i) => {
              const issue = result.missing.find(
                (m) =>
                  heatFieldTarget(m.field).section === 'readings' &&
                  m.field.startsWith('situations.' + i + '.'),
              );
              const method =
                s.mode === 'VARIABLE'
                  ? 'Variações térmicas'
                  : s.mode === 'DIRECT'
                    ? 'IBUTG do equipamento'
                    : s.mode === 'DETAILED'
                      ? 'Leituras dos sensores'
                      : 'Leituras de IBUTG';
              const status =
                s.mode === 'VARIABLE'
                  ? s.variableConfirmed
                    ? 'Representatividade da série confirmada'
                    : 'Representatividade da série a confirmar'
                  : s.mode === 'DETAILED'
                    ? 'Estabilização verificada nas leituras'
                    : s.declared
                      ? 'Estabilização confirmada em campo'
                      : 'Leituras preenchidas';
              return (
                <Typography variant="body2" key={s.id}>
                  1.3 · Situação {i + 1} · {method} —{' '}
                  {issue?.message.replace(/^Situação \d+: /, '') || status}
                </Typography>
              );
            })}
            <Typography variant="body2">
              1.4 · Atividades e taxas metabólicas —{' '}
              {result.missing.find(
                (m) => heatFieldTarget(m.field).section === 'activities',
              )?.message || 'Preenchidas'}
            </Typography>
          </Stack>
          <Typography variant="h6">Confirmação do avaliador</Typography>
          <Typography variant="body2">
            A primeira declaração abrange o procedimento de todas as situações.
            A segunda verifica se as leituras e as atividades correspondem ao
            mesmo período crítico.
          </Typography>
          <Stack spacing={1} aria-live="polite">
            <Typography variant="body2" fontWeight={600}>
              Procedimento de medição ·{' '}
              {a.stabilized ? 'Confirmado' : 'Aguardando confirmação'}
            </Typography>
            {check(
              'stabilized',
              'Conferi as leituras e o procedimento de cada situação, incluindo a estabilização ou a estratégia para variações térmicas da NHO 06, 3ª edição.',
            )}
            <Typography variant="body2" fontWeight={600}>
              Composição dos 60 minutos ·{' '}
              {a.representative ? 'Confirmada' : 'Aguardando confirmação'}
            </Typography>
            {check(
              'representative',
              'Confirmo que o IBUTG e o metabolismo representam os mesmos 60 minutos críticos da exposição examinada.',
            )}
          </Stack>
        </Stack>
      )}
      {show('calculation') && (
        <>
          {!props.section && (
            <Typography variant="h6">Memória de cálculo</Typography>
          )}
          <Typography>
            Tempo: {f(result.minutes)} min · IBUTG ponderado sem ajuste por
            vestimenta:{' '}
            {result.raw == null ? (
              '— °C'
            ) : (
              <Box
                component="strong"
                sx={{ color: 'primary.main', fontWeight: 700 }}
              >
                {f(result.raw)} °C
              </Box>
            )}{' '}
            · Metabolismo médio: {f(result.metabolism)} W · Ajuste por
            vestimenta (NHO 06): {f(result.adjustment)} °C
          </Typography>
          {!result.valid && (
            <Alert severity="warning">
              Prévia incompleta. Para concluir a avaliação, resolva as
              pendências indicadas {props.section ? 'no item 4.1' : 'abaixo'}.
            </Alert>
          )}
        </>
      )}
      {show('nr15', 'nr9', 'nho06') && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: props.section
              ? '1fr'
              : { xs: '1fr', md: 'repeat(3,minmax(0,1fr))' },
            gap: 10,
          }}
        >
          {show('nr15') && (
            <Stack spacing={4}>
              {!props.section && (
                <Typography variant="h6">NR-15 — Anexo 3</Typography>
              )}
              <Typography>{labels[result.nr15.status]}</Typography>
              <Typography>
                IBUTG ajustado: {f(result.nr15.value)} °C · Limite:{' '}
                {f(result.nr15.limit)} °C
              </Typography>
              <Typography variant="body2">
                Apoio metodológico: NHO 06, 3ª ed. A igualdade não constitui
                ultrapassagem.
              </Typography>
            </Stack>
          )}
          {show('nr9') && (
            <Stack spacing={4}>
              {!props.section && (
                <Typography variant="h6">NR-9 — prevenção</Typography>
              )}
              <Typography>
                {result.valid ? labels[result.nr9.band] : 'Prévia incompleta'}
              </Typography>
              <Typography>
                IBUTG ajustado: {f(result.nr9.value)} °C · Nível de ação:{' '}
                {f(result.nr9.action)} °C · Limite: {f(result.nr9.limit)} °C
              </Typography>
              {result.nr9.actionPending && (
                <Typography variant="body2">
                  O metabolismo médio está fora do domínio da tabela de nível de
                  ação; essa comparação preventiva requer apreciação específica.
                </Typography>
              )}
              {result.nr9.clothingPending && (
                <Alert severity="warning">
                  A roupa não tem incremento próprio no Quadro 4 da NR-9. É
                  necessário esclarecimento técnico para esse critério.
                </Alert>
              )}
              {result.adjustment !== result.nr9.adjustment && (
                <Typography variant="body2">
                  Diferença de vestimenta: a NR-9 mantém seu Quadro 4; a
                  avaliação NHO usa a terceira edição.
                </Typography>
              )}
            </Stack>
          )}
          {show('nho06') && (
            <Stack spacing={4}>
              {!props.section && (
                <Typography variant="h6">NHO 06 — 3ª edição</Typography>
              )}
              <Typography>
                {result.valid ? labels[result.nho06.band] : 'Prévia incompleta'}
              </Typography>
              <Typography>
                IBUTG ajustado: {f(result.value)} °C · Limite:{' '}
                {f(result.nho06.limit)} °C
              </Typography>
              {a.acclimatization === 'YES' && (
                <Typography>
                  Região de incerteza:{' '}
                  {result.nho06.uncertainty?.map(f).join(' a ') || '—'} °C
                </Typography>
              )}
              <Typography>
                {result.nho06.ceilingExceeded
                  ? 'Teto ultrapassado em situação térmica.'
                  : 'Nenhuma ultrapassagem de teto demonstrada nas faixas calculáveis.'}
              </Typography>
              {result.nho06.ceilingPending && (
                <Typography variant="body2">
                  Há metabolismo de situação fora do domínio da tabela de teto;
                  esse ponto requer apreciação específica.
                </Typography>
              )}
            </Stack>
          )}
        </Box>
      )}
      {show('nho06') && (
        <Stack spacing={3}>
          {result.nho06.ceiling.map((c, i) => (
            <Typography key={c.id} variant="body2">
              Situação {i + 1}: IBUTG ajustado {f(c.value)} °C · teto{' '}
              {f(c.limit)} °C{c.relation === 'ABOVE' ? ' — ultrapassado' : ''}
            </Typography>
          ))}
        </Stack>
      )}
      {show('pending') &&
        (result.missing.length > 0 || result.nr15.scopeMissing.length > 0) && (
          <Alert severity="warning">
            {!props.section && <Typography>O que falta completar</Typography>}
            {result.missing.map((v, i) => (
              <SActionButton
                key={i}
                onClick={() => focus(v.field)}
                sx={{ display: 'block', textAlign: 'left' }}
              >
                {v.message}
              </SActionButton>
            ))}
            {result.nr15.scopeMissing.map((v) => (
              <SActionButton
                key={v}
                sx={{ display: 'block', textAlign: 'left' }}
                onClick={() =>
                  focus(
                    v.includes('fonte artificial')
                      ? 'artificialSource'
                      : v.includes('rotina')
                        ? 'routine'
                        : 'environment',
                  )
                }
              >
                {v}
              </SActionButton>
            ))}
          </Alert>
        )}
      {show('consent') && (
        <>
          <FormControlLabel
            control={
              <SCircularCheckbox
                disabled={
                  !a.reviewed &&
                  (props.reviewAllowed === false ||
                    (!result.nr15.outOfScope &&
                      (!result.valid || !!result.nr15.scopeMissing.length)))
                }
                checked={a.reviewed}
                onChange={(e) =>
                  setData((old) => ({
                    ...old,
                    heatAssessment: {
                      ...old.heatAssessment!,
                      reviewed: e.target.checked,
                    },
                  }))
                }
              />
            }
            label="Revisei os elementos e adoto o julgamento do Anexo 3 para as condições examinadas."
          />
          <Typography variant="body2">
            É possível salvar a ficha sem adotar a conclusão. Uma marcação
            genérica de EPI não neutraliza automaticamente o resultado.
          </Typography>
        </>
      )}
      {show('history') &&
        !!data.heatMeasurementTimeline?.timeAdjustments?.length && (
          <Stack spacing={4}>
            <Typography fontWeight={700}>
              Histórico de ajustes de horários
            </Typography>
            {data.heatMeasurementTimeline.timeAdjustments.map(
              (event: any, i: number) => (
                <Box key={i}>
                  <Typography fontWeight={700} variant="body2">
                    Ajuste{' '}
                    {event.mode === 'MANUAL'
                      ? 'manual'
                      : event.mode === 'BATCH'
                        ? 'coletivo'
                        : 'individual'}{' '}
                    {event.mode === 'MANUAL' &&
                      event.changes.length > 1 &&
                      (event.reasonMode === 'COLLECTIVE'
                        ? '· Justificativa coletiva '
                        : '· Justificativa individual ')}
                    · Revisão {event.revision}
                  </Typography>
                  <Typography variant="body2">
                    {event.mode === 'MANUAL'
                      ? 'Alterado por'
                      : 'Confirmado por'}{' '}
                    {data.heatActors[event.actorId] || 'Usuário'} (ID{' '}
                    {event.actorId})
                    {event.mode !== 'MANUAL' && (
                      <>
                        {' '}
                        em {new Date(event.confirmedAt).toLocaleString(
                          'pt-BR',
                        )}{' '}
                        (dispositivo)
                      </>
                    )}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Gravado no servidor em{' '}
                    {new Date(event.recordedAt).toLocaleString('pt-BR')}
                  </Typography>
                  {event.changes.map((change: any) => (
                    <Typography key={change.index} variant="body2">
                      Situação {change.index + 1} · {change.reason} ·{' '}
                      {change.before} → <strong>{change.after}</strong>
                    </Typography>
                  ))}
                </Box>
              ),
            )}
          </Stack>
        )}
      {show('history') && data.heatMeasurementTimeline?.history?.length > 0 && (
        <Box
          component={props.section ? 'section' : 'details'}
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            p: 6,
            borderRadius: 2,
          }}
        >
          {!props.section && (
            <Box component="summary">Histórico de medições e correções</Box>
          )}
          {['NEW_MEASUREMENT', 'CORRECTION'].map((kind) => (
            <Box key={kind}>
              <Typography variant={props.section ? 'body2' : 'h6'}>
                {kind === 'CORRECTION'
                  ? 'Correções — alterações realizadas'
                  : 'Medições anteriores'}
              </Typography>
              {data.heatMeasurementTimeline.history
                .filter((h: any) => h.change === kind)
                .map((h: any, i: number) => (
                  <Box key={i} sx={{ py: 4 }}>
                    <Typography variant="body2">
                      {h.replacedAt} · revisão {h.revision}
                    </Typography>
                    {kind === 'CORRECTION' ? (
                      h.changes.map((c: any, j: number) => (
                        <Typography key={j} variant="body2">
                          {changeLabel(c.field)}:{' '}
                          {changeValue(c.field, c.before)} →{' '}
                          {changeValue(c.field, c.after)}
                        </Typography>
                      ))
                    ) : (
                      <Typography variant="body2">
                        IBUTG sem ajuste: {h.measurement.ibtug || '—'} °C · M:{' '}
                        {h.measurement.mw || '—'} W · data:{' '}
                        {h.measurement.measuredOn || 'não informada'}
                      </Typography>
                    )}
                  </Box>
                ))}
            </Box>
          ))}
        </Box>
      )}
    </Stack>
  );
}
