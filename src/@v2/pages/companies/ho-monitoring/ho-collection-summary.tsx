import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { HoVolumeCalculation } from './ho-volume-calculation';
import { createPortal } from 'react-dom';
import { downloadHoAdaptationsPdf } from './ho-adaptations-pdf';
import { MethodAdaptationTooltip } from './ho-method-adaptation-tooltip';
import { methodAdaptation, shortLaboratory, skcBreakthroughReference } from './ho-method-adaptation';
import {
  PlanningPendingList,
  PlanningReadiness,
  collectionRowId,
} from './ho-planning-pending';
import { SamplingResourcesSummary } from './ho-sampling-resources';
import { SamplingSettings } from './ho-sampling-strategy';
import {
  SamplingActivities,
  ExposureActivities,
} from './ho-sampling-activities';
import { useEffect, useState } from 'react';
import {
  HoCombinedCollections,
  CombinedCollection,
} from './ho-combined-collections';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  Button,
  MenuItem,
  TextField,
  Box,
  Chip,
  Checkbox,
  Tooltip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
const expansionArrowSx = {
  '& .MuiAccordionSummary-expandIconWrapper': { transform: 'rotate(0deg)' },
  '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
    transform: 'rotate(90deg)',
  },
};

export type CollectionSummaryRow = {
  preliminary?: boolean;
  exposureId: string;
  group: string;
  agent: string;
  cas?: string;
  evaluationType: string;
  laboratory: string;
  method: string;
  sampler?: string;
  samplerType?: string;
  extractionSolvent?: string;
  analyticalMethod?: string;
  stabilityDays?: number;
  storageTemperature?: number;
  storageTemperatureUnit?: string;
  coverageDecision?: {minutes:number;justification:string;confirmed:boolean}|null;
  coveragePercent: number | null;
  plannedMinutes: number | null;
  resultCount: number | null;
  suggestedMinimum: number | null;
  shortReference?: {
    reference: string;
    recommendedCount: number | null;
    resultCount: number;
    label: string;
    url: string | null;
    interpretation: string;
  } | null;
  shortSuggestion?: ShortCollectionDecision | null;
  shortAssessment: string | null;
  limits: string[];
  totalSamplers: number | null;
  notes: string[];
  methodAdaptation?: { flow:number;volume:number;minutes:number;samplers:number;field:string;threshold:number|null } | null;
  adaptationAssumed?: boolean;
  alternatives?: {laboratory:string;method:string;flowLMin:number;volumeLitres:number;minutes:number}[];
  bounds?: {
    minimumFlowRate?: number | null;
    maximumFlowRate?: number | null;
    flowRateUnit?: string | null;
    minimumVolume?: number | null;
    maximumVolume?: number | null;
    volumeUnit?: string | null;
  };
  calculation: {
    flowLMin: number | null;
    minutesPerSampler: number | null;
    volumeLitres: number | null;
    samplersPerResult: number | null;
    changesAtMinutes: number[];
    targetVolumeLitres: number | null;
    note: string;
  };
};
const number = (value: number | null | undefined, suffix = '') =>
  value == null
    ? 'Pendente'
    : `${value.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}${suffix}`;
const types: Record<string, string> = {
  TWA: 'TWA',
  TWA_CMPT: 'TWA / CMPT',
  CMPT: 'CMPT · NR-15',
  STEL: 'STEL',
  CEILING: 'Teto',
  ACGIH_CEILING: 'Ceiling · ACGIH',
  NR15_TETO: 'Teto · NR-15',
  VMP: 'VMP',
  PENDING: 'Tipo de limite pendente',
};
export type ShortCollectionDecision = {
  acceptMethodAdaptation?: boolean;
  exposureId: string;
  evaluationType: string;
  planned: boolean;
  resultCount: number;
  durationMinutes: number;
  justification: string;
  overrideJustification?: string;
  reviewRequired?: boolean;
};
export type CollectionSelection = {
  combinedIds: string[];
  individualExposureIds: string[];
};
export function HoCollectionSummary({
  reportCampaignId = '',
  phase = 'definition',
  savePlan,
  onContinue,
  rows,
  readiness,
  onResolve,
  onDraftChange,
  sampling,
  combined = [],
  selection,
  saveSelection,
  activities = [],
  saved,
  save,
}: {
  reportCampaignId?: string;
  phase?: 'definition' | 'review';
  savePlan: (decisions: ShortCollectionDecision[], selection: CollectionSelection) => Promise<void>;
  onContinue: () => void;
  readiness: PlanningReadiness;
  onResolve: (step: number) => void;
  onDraftChange: (dirty: boolean) => void;
  rows: CollectionSummaryRow[];
  sampling?: SamplingSettings;
  combined?: CombinedCollection[];
  selection?: CollectionSelection;
  saveSelection: (selection: CollectionSelection) => Promise<void>;
  activities?: ExposureActivities[];
  saved: ShortCollectionDecision[];
  save: (decisions: ShortCollectionDecision[]) => Promise<void>;
}) {
  const defaultIndividuals = () => [
    ...new Set(
      rows
        .filter((r) => ['TWA', 'TWA_CMPT'].includes(r.evaluationType))
        .map((r) => r.exposureId),
    ),
  ];
  const [selected, setSelected] = useState<CollectionSelection>(
    () =>
      selection ?? {
        combinedIds: [],
        individualExposureIds: defaultIndividuals(),
      },
  );
  const [, setSelectionDirty] = useState(false);
  const selectionKey=(v:CollectionSelection)=>JSON.stringify([[...v.combinedIds].sort(),[...v.individualExposureIds].sort()]);
  const selectionDirty=!selection || selectionKey(selected)!==selectionKey(selection);
  const [selectionBusy, setSelectionBusy] = useState(false);
  const [selectionMessage, setSelectionMessage] = useState('');
  const [selectionError, setSelectionError] = useState('');
  useEffect(() => {
    setSelected(
      selection ?? {
        combinedIds: [],
        individualExposureIds: defaultIndividuals(),
      },
    );
    setSelectionDirty(false);
  }, [JSON.stringify(selection)]);
  const covered = new Set(
    combined
      .filter((s) => selected.combinedIds.includes(s.id))
      .flatMap((s) => s.exposureIds),
  );
  function toggleCombined(suggestion: CombinedCollection, checked: boolean) {
    setSelectionDirty(true);
    setSelectionMessage('');
    setSelected((old) => {
      const combinedIds = checked
        ? [
            ...old.combinedIds.filter(
              (id) =>
                id !== suggestion.id &&
                !combined
                  .find((s) => s.id === id)
                  ?.exposureIds.some((e) => suggestion.exposureIds.includes(e)),
            ),
            suggestion.id,
          ]
        : old.combinedIds.filter((id) => id !== suggestion.id);
      const nextCovered = new Set(
        combined
          .filter((s) => combinedIds.includes(s.id))
          .flatMap((s) => s.exposureIds),
      );
      return {
        combinedIds,
        individualExposureIds: checked
          ? old.individualExposureIds.filter((id) => !nextCovered.has(id))
          : [
              ...new Set([
                ...old.individualExposureIds,
                ...suggestion.exposureIds.filter((id) => !nextCovered.has(id)),
              ]),
            ],
      };
    });
  }
  const initialDecisions = () => [
    ...saved,
    ...rows.flatMap((r) =>
      r.shortSuggestion &&
      !saved.some(
        (d) =>
          d.exposureId === r.exposureId &&
          d.evaluationType === r.evaluationType,
      )
        ? [r.shortSuggestion]
        : [],
    ),
  ];
  const [decisions, setDecisions] =
    useState<ShortCollectionDecision[]>(initialDecisions);
  const [peakOpen, setPeakOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    setDecisions(old => initialDecisions().map(d => saved.some(s=>s.exposureId===d.exposureId && s.evaluationType===d.evaluationType) ? d : {...d,...(old.find(o=>o.exposureId===d.exposureId && o.evaluationType===d.evaluationType) ?? {})}));
  }, [
    JSON.stringify(saved),
    JSON.stringify(rows.map((r) => r.shortSuggestion)),
  ]);
  const decisionKey=(items:ShortCollectionDecision[])=>JSON.stringify(items.map(d=>[d.exposureId,d.evaluationType,d.planned,d.resultCount,d.durationMinutes,d.justification.trim(),d.overrideJustification?.trim()??'',!!d.acceptMethodAdaptation,!!d.reviewRequired]).sort((a,b)=>String(a[0])+String(a[1])>String(b[0])+String(b[1])?1:-1));
  const planDirty=selectionDirty || decisionKey(decisions)!==decisionKey(saved) || saved.some(d=>d.reviewRequired);
  useEffect(()=>{onDraftChange(planDirty);},[planDirty]);
  const rowPending = (row: CollectionSummaryRow) =>
    readiness.pending.filter(
      (p) =>
        p.exposureId === row.exposureId &&
        p.evaluationType === row.evaluationType,
    );
  const shortRows = rows.filter((r) =>
    ['STEL', 'CEILING', 'ACGIH_CEILING', 'NR15_TETO', 'VMP'].includes(
      r.evaluationType,
    ),
  );
  function update(
    row: CollectionSummaryRow,
    patch: Partial<ShortCollectionDecision>,
  ) {
    setDecisions((old) => {
      const existing = old.find(
        (d) =>
          d.exposureId === row.exposureId &&
          d.evaluationType === row.evaluationType,
      );
      return [
        ...old.filter(
          (d) =>
            !(
              d.exposureId === row.exposureId &&
              d.evaluationType === row.evaluationType
            ),
        ),
        {
          exposureId: row.exposureId,
          evaluationType: row.evaluationType,
          planned: true,
          resultCount: row.suggestedMinimum ?? 1,
          durationMinutes: 15,
          justification: '',
          ...existing,
          ...patch,
        },
      ];
    });
  }
  const groups = [...new Set(rows.map((row) => row.group))];


  return (
    <Stack spacing={10}>


      <Typography color="text.primary" variant="h6">
        {phase === 'definition' ? '3.4 Definição das coletas' : '3.5 Conferência do plano por GSE'}
      </Typography>
      {phase === 'review' && <PlanningPendingList value={readiness} onResolve={onResolve} />}
      {phase === 'definition' && <Alert severity="info">Defina as coletas de jornada, STEL, Teto e VMP. Ao terminar, use “Salvar coletas e avançar” para abrir a conferência do plano na etapa 3.5.</Alert>}
      {phase === 'definition' && <Accordion defaultExpanded variant="outlined"><AccordionSummary expandIcon={<ChevronRightIcon />} sx={{...expansionArrowSx,flexDirection:'row-reverse',gap:4}}><Typography color="text.primary" fontWeight={700}>Coletas de jornada — TWA / CMPT</Typography></AccordionSummary><AccordionDetails>
        {combined.map(s=><Box key={s.id}><Checkbox icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleIcon />} indeterminateIcon={<RemoveCircleOutlineIcon />} disabled={busy} checked={selected.combinedIds.includes(s.id)} onChange={(_,checked)=>toggleCombined(s,checked)} />Combinar: {s.group} · {s.agent}</Box>)}
        {rows.filter(r=>['TWA','TWA_CMPT'].includes(r.evaluationType)).map(r=><Box key={r.exposureId}><Checkbox icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleIcon />} indeterminateIcon={<RemoveCircleOutlineIcon />} disabled={busy || covered.has(r.exposureId)} checked={!covered.has(r.exposureId) && selected.individualExposureIds.includes(r.exposureId)} onChange={(_,checked)=>{setSelectionDirty(true);setSelected(old=>({...old,individualExposureIds:checked?[...new Set([...old.individualExposureIds,r.exposureId])]:old.individualExposureIds.filter(id=>id!==r.exposureId)}));}} />{r.group} · {r.agent} · {r.resultCount} resultados {covered.has(r.exposureId) ? '(incluído na combinação)' : ''}</Box>)}
      </AccordionDetails></Accordion>}
      <Box hidden={phase !== 'definition'}>
      {selectionDirty && (
        <Alert severity="info">
          Há escolhas alteradas. Use “Salvar coletas e avançar” para abrir a conferência da etapa 3.5.
        </Alert>
      )}
      <Accordion variant="outlined" disableGutters>
        <AccordionSummary expandIcon={<ChevronRightIcon />} sx={{...expansionArrowSx,flexDirection:'row-reverse',gap:4}}>
          <Typography color="text.primary" fontWeight={700}>Resumo da estratégia e critérios de planejamento</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Stack spacing={6}>
      {sampling?.resources && (
        <Paper variant="outlined" sx={{ p: 8 }}>
          <SamplingResourcesSummary value={sampling.resources} />
        </Paper>
      )}
      {sampling?.distribution && (
        <Paper variant="outlined" sx={{ p: 8 }}>
          <Stack spacing={4}>
            <Typography color="text.primary" fontWeight={700}>
              Período e distribuição salvos na etapa 3.3
            </Typography>
            <Typography color="text.primary">
              {sampling.distribution.startDate.split('-').reverse().join('/')} a{' '}
              {sampling.distribution.endDate.split('-').reverse().join('/')} ·{' '}
              {sampling.distribution.plannedDays} dias previstos de coleta.
            </Typography>
            <Typography color="text.primary" variant="body2">
              Mínimo de {sampling.distribution.minimumWorkersPerGroup}{' '}
              trabalhador(es) distinto(s) por GSE. Seleção:{' '}
              {
                {
                  random: 'aleatória',
                  most_exposed: 'maior exposição prevista',
                  representative: 'representativa das condições',
                  custom: 'critério profissional específico',
                }[sampling.distribution.workerSelection]
              }
              . Variabilidade:{' '}
              {
                {
                  unknown: 'desconhecida',
                  low: 'baixa',
                  moderate: 'moderada',
                  high: 'alta',
                }[sampling.distribution.expectedVariability]
              }
              .
            </Typography>
            {sampling.distribution.shifts.map((s, i) => (
              <Typography color="text.primary" key={i}>
                {s.name}: {s.startTime}–{s.endTime}
                {s.endTime < s.startTime ? ' (termina no dia seguinte)' : ''}
              </Typography>
            ))}
            <Typography color="text.primary" variant="body2">
              {sampling.distribution.shortScheduling === 'prefer_same_day'
                ? 'STEL/pico preferencialmente nos mesmos dias de TWA, sem obrigação de coincidência.'
                : 'STEL/pico em dias independentes conforme as atividades críticas.'}
            </Typography>
          </Stack>
        </Paper>
      )}
      {rows.some((r) => r.shortSuggestion) && (
        <Alert severity="info">
          Avaliações STEL/pico aplicáveis receberam sugestões já marcadas.
          Revise se representam condições críticas e confirme em “Confirmar e
          salvar avaliações de pico”. As sugestões ainda não são decisões
          salvas.
        </Alert>
      )}
      <Alert severity="info">
        Calculado a partir da etapa 3.3 salva e dos métodos confirmados. TWA:
        alvo de 90% do volume máximo por amostrador, respeitando vazão e volume
        mínimos/máximos. Vários tubos consecutivos compõem um resultado de
        jornada. Valores são sugestões de planejamento, não resultados de
        medição.
      </Alert>
      <Alert severity="warning">
        STEL e avaliações de pico dependem da atividade crítica, sua duração e
        da decisão técnica. Quantidade pendente não significa zero ou dispensa.
        Estabilidade é o prazo cadastrado após coleta; confirme também
        transporte e prazo de recebimento com o laboratório. Linhas TWA e CMPT
        são critérios distintos: não some tubos automaticamente se uma mesma
        coleta puder atender ambos.
      </Alert>
          </Stack>
        </AccordionDetails>
      </Accordion>
      {shortRows.length > 0 && (
        <Accordion
          variant="outlined"
          expanded={peakOpen}
          onChange={(_, open) => setPeakOpen(open)}
        >
          <AccordionSummary
            expandIcon={<ChevronRightIcon />}
            sx={{ ...expansionArrowSx, flexDirection: 'row-reverse', gap: 4 }}
          >
            <Typography color="text.primary" fontWeight={600}>
              Definir avaliações de curta duração e pico ({shortRows.length})
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={8}>
              <Typography color="text.primary" variant="h6">
                Definir avaliações de curta duração e pico
              </Typography>
              <Typography color="text.primary" variant="body2">
                Para cada agente e GSE, indique a atividade crítica e a
                quantidade total de resultados prevista nesta campanha. STEL
                começa com referência de 15 minutos. Teto/VMP devem cobrir o
                pico real no menor tempo permitido pelo método (até 15 minutos
                nesta tela). A quantidade é independente do número de TWA; a
                coincidência dos dias é preferencial, não obrigatória. Decisões
                sem atividade confirmada continuam pendentes.
              </Typography>
              {[...new Set(shortRows.map(row=>row.group))].map(group=><Accordion key={group} defaultExpanded disableGutters variant="outlined">
                <AccordionSummary expandIcon={<ChevronRightIcon />} sx={{...expansionArrowSx,flexDirection:'row-reverse',gap:4}}><Typography color="text.primary" fontWeight={700}>{group}</Typography></AccordionSummary>
                <AccordionDetails>
              {shortRows.filter(row=>row.group===group).map((row) => {
                const decision = decisions.find(
                  (d) =>
                    d.exposureId === row.exposureId &&
                    d.evaluationType === row.evaluationType,
                );
                const realDurations = [...new Set((activities.find((a) => a.exposureId === row.exposureId)?.activities ?? []).map((a) => a.durationMinutes).filter((v): v is number => typeof v === 'number' && v > 0 && v < 15))];
                return (
                  <Accordion
                    defaultExpanded
                    disableGutters
                    variant="outlined"
                    key={`${row.exposureId}:${row.evaluationType}`}
                    id={`peak-${collectionRowId(row.exposureId, row.evaluationType)}`}
                  >
                    <AccordionSummary expandIcon={<ChevronRightIcon />} sx={{...expansionArrowSx,flexDirection:'row-reverse',gap:4}}>
                      <Typography color="text.primary" fontWeight={600}>{row.agent} · {types[row.evaluationType] || row.evaluationType}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                    <Stack spacing={6}>
                      <SamplingActivities
                        activities={
                          activities.find(
                            (a) => a.exposureId === row.exposureId,
                          )?.activities ?? []
                        }
                      />
                      <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={6}
                      >
                        <TextField
                          select
                          fullWidth
                          label="Decisão de avaliação"
                          value={
                            decision ? (decision.planned ? 'yes' : 'no') : ''
                          }
                          disabled={phase === 'review' || busy}
                          onChange={(event) => {
                            if (!event.target.value)
                              setDecisions((old) =>
                                old.filter(
                                  (d) =>
                                    !(
                                      d.exposureId === row.exposureId &&
                                      d.evaluationType === row.evaluationType
                                    ),
                                ),
                              );
                            else
                              update(row, {
                                planned: event.target.value === 'yes',
                              });
                          }}
                        >
                          <MenuItem value="">Pendente de decisão</MenuItem>
                          <MenuItem value="yes">Programar avaliação</MenuItem>
                          {row.evaluationType === 'STEL' && (
                            <MenuItem value="no">
                              Não programar STEL — justificar
                            </MenuItem>
                          )}
                        </TextField>
                        {decision?.planned && (
                          <>
                            <TextField
                              fullWidth
                              type="number"
                              label="Quantidade de resultados"
                              value={decision.resultCount}
                              disabled={phase === 'review' || busy}
                              inputProps={{
                                min: 1,
                                max: 10000,
                                step: 1,
                              }}
                              onChange={(event) =>
                                update(row, {
                                  resultCount: Number(event.target.value),
                                })
                              }
                            />
                            {row.evaluationType === 'STEL' ? (
                              <TextField fullWidth select label="Estratégia de duração do STEL" value={decision.durationMinutes} disabled={phase === 'review' || busy} helperText="Sem duração real informada, o sistema adota 15 minutos. O tempo real só pode ser escolhido quando menor que 15 minutos." onChange={(event) => update(row, { durationMinutes: Number(event.target.value) })}>
                                <MenuItem value={15}>Tempo padrão do sistema — 15 minutos</MenuItem>
                                {[...new Set([...realDurations, ...(decision.durationMinutes > 0 && decision.durationMinutes < 15 ? [decision.durationMinutes] : [])])].map((duration) => <MenuItem key={duration} value={duration}>Tempo real da atividade — {duration.toLocaleString('pt-BR')} min</MenuItem>)}
                              </TextField>
                            ) : <TextField
                              fullWidth
                              type="number"
                              label="Tempo da atividade / coleta (min)"
                              value={decision.durationMinutes}
                              disabled={phase === 'review' || busy}
                              inputProps={{ min: 0.001, max: 15, step: 0.001 }}
                              onChange={(event) =>
                                update(row, {
                                  durationMinutes: Number(event.target.value),
                                })
                              }
                            />}
                          </>
                        )}
                      </Stack>
                      {decision?.planned && methodAdaptation(row) && <Box sx={{p:3,bgcolor:'rgba(244,67,54,0.08)'}}>
                        <Typography color="text.primary" component="div" fontWeight={700}>Condições fora do método que exigem sua decisão:</Typography>
                        {methodAdaptation(row)!.deviations.map(reason=><Typography color="text.primary" component="div" variant="body2" key={reason} sx={{mt:2}}>• {reason}</Typography>)}
                        <Checkbox icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleIcon />} indeterminateIcon={<RemoveCircleOutlineIcon />} checked={decision.acceptMethodAdaptation === true} onChange={(_,checked)=>update(row,{acceptMethodAdaptation:checked,durationMinutes:15})} inputProps={{'aria-label':`Assumir adaptação — ${row.agent} — ${row.group} — ${row.evaluationType}`}} />
                        <Typography color="text.primary" component="span" variant="body2">Ao marcar, declaro ciência dos desvios acima e aceito usar essa adaptação no planejamento. A decisão será registrada com responsável e data ao salvar. Sem marcar, a proposta não será usada no dimensionamento.</Typography>
                      </Box>}
                      {decision?.reviewRequired && (
                        <Alert severity="warning">
                          Etapa 3.3 alterada: a decisão anterior foi preservada.
                          Revise quantidade, atividade e distribuição e confirme
                          novamente.
                        </Alert>
                      )}
                      {row.shortReference && (
                        <Typography color="text.primary" variant="body2">
                          {row.shortReference.label}.{' '}
                          {row.shortReference.url && (
                            <a
                              href={row.shortReference.url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Consultar referência
                            </a>
                          )}{' '}
                          {row.shortReference.interpretation}
                        </Typography>
                      )}
                      {decision?.planned &&
                        decision.resultCount <
                          Math.max(
                            row.suggestedMinimum ?? 1,
                            row.shortReference?.recommendedCount ?? 1,
                          ) && (
                          <>
                            <Alert severity="warning">
                              Quantidade inferior à recomendação: decisão
                              profissional independente, com justificativa
                              obrigatória.
                            </Alert>
                            <TextField
                              fullWidth
                              label="Justificativa da redução de quantidade"
                              required
                              multiline
                              minRows={2}
                              value={decision.overrideJustification ?? ''}
                              disabled={phase === 'review' || busy}
                              onChange={(e) =>
                                update(row, {
                                  overrideJustification: e.target.value,
                                })
                              }
                              inputProps={{ maxLength: 4000 }}
                            />
                          </>
                        )}
                      {decision && (
                        <TextField
                          label={
                            decision.planned
                              ? 'Atividade crítica, duração do pico e distribuição das avaliações'
                              : 'Justificativa técnica para não programar STEL'
                          }
                          multiline
                          minRows={2}
                          value={decision.justification}
                          disabled={phase === 'review' || busy}
                          onChange={(event) =>
                            update(row, { justification: event.target.value })
                          }
                        />
                      )}
                    </Stack>
                    </AccordionDetails>
                  </Accordion>
                );
              })}
              </AccordionDetails></Accordion>)}
              {error && <Alert severity="error">{error}</Alert>}
              {message && <Alert severity="success">{message}</Alert>}

            </Stack>
          </AccordionDetails>
        </Accordion>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {decisions.some(d=>d.planned && d.acceptMethodAdaptation !== true && !!methodAdaptation(rows.find(r=>r.exposureId===d.exposureId && r.evaluationType===d.evaluationType)!)) && <Alert severity="warning">Há condições fora do método ainda não aceitas. Confira as explicações nas avaliações acima e marque somente as adaptações que decidir assumir, ou escolha outra condição/método antes de avançar.</Alert>}
              <Box>
                <Stack direction="row" spacing={4} useFlexGap flexWrap="wrap">
                <Button disabled={busy} onClick={()=>onResolve(3)}>Voltar para 3.3</Button>
                <Button
                  variant="contained"
                  disabled={
                    busy || !planDirty || decisions.length !== shortRows.length ||
                    decisions.some(d=>d.planned && d.acceptMethodAdaptation !== true && !!methodAdaptation(rows.find(r=>r.exposureId===d.exposureId && r.evaluationType===d.evaluationType)!)) ||
                    decisions.some(
                      (d) =>
                        !d.justification.trim() ||
                        !Number.isInteger(d.resultCount) ||
                        d.resultCount < 1 ||
                        (d.planned &&
                          d.resultCount <
                            Math.max(
                              shortRows.find(
                                (r) =>
                                  r.exposureId === d.exposureId &&
                                  r.evaluationType === d.evaluationType,
                              )?.suggestedMinimum ?? 1,
                              shortRows.find(
                                (r) =>
                                  r.exposureId === d.exposureId &&
                                  r.evaluationType === d.evaluationType,
                              )?.shortReference?.recommendedCount ?? 1,
                            ) &&
                          !d.overrideJustification?.trim()) ||
                        d.resultCount > 10000 ||
                        !Number.isFinite(d.durationMinutes) ||
                        d.durationMinutes < 0.001 ||
                        d.durationMinutes > 15,
                    )
                  }
                  onClick={async () => {
                    setBusy(true);
                    setError('');
                    setMessage('');
                    try {
                      await savePlan(
                        decisions.map(
                          ({
                            exposureId,
                            evaluationType,
                            planned,
                            resultCount,
                            durationMinutes,
                            justification,
                            overrideJustification,
                            acceptMethodAdaptation,
                          }) => ({
                            exposureId,
                            evaluationType,
                            planned,
                            resultCount,
                            durationMinutes,
                            justification,
                            overrideJustification,
                            acceptMethodAdaptation: planned && !!methodAdaptation(rows.find(r=>r.exposureId===exposureId && r.evaluationType===evaluationType)!) && acceptMethodAdaptation === true,
                          }),
                        ),
                        selected,
                      );
                      setMessage(
                        'Decisões confirmadas e salvas. Resumo recalculado.',
                      );
                    } catch (error: any) {
                      const detail = error?.response?.data?.message;
                      setError(
                        Array.isArray(detail)
                          ? detail.join(' ')
                          : detail ||
                              'Não foi possível salvar. Reabra a campanha em caso de alteração por outra sessão.',
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {busy
                    ? 'Salvando...'
                    : 'Salvar coletas e avançar para 3.5'}
                </Button>
                {!planDirty && <Button variant="contained" disabled={busy} onClick={()=>onResolve(5)}>Avançar para 3.5 — coletas salvas</Button>}
                </Stack>
                <Typography color="text.primary" variant="caption" display="block">{planDirty?'Há definições de coleta ainda não salvas ou que precisam ser confirmadas.':'Coletas salvas. Nenhuma alteração pendente.'}</Typography>
              </Box>
      </Box>
      <Box hidden={phase !== 'review'}>
      <Typography color="text.primary">
        {groups.length} grupos/origens · {rows.length} linhas por tipo de
        avaliação. Quantitativos por linha; compartilhamento de coletas e
        brancos ainda precisam ser avaliados.
      </Typography>
      {!rows.length && (
        <Alert severity="warning">
          Salve a estratégia em 3.3 e confirme os métodos para gerar o resumo.
        </Alert>
      )}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={6}
        alignItems={{ md: 'center' }}
      >
        <Button
          variant="contained"
          sx={{display:'none'}}
          disabled={selectionBusy || (!selectionDirty && !!selection)}
          onClick={async () => {
            setSelectionBusy(true);
            setSelectionError('');
            try {
              await saveSelection(selected);
              setSelectionDirty(false);
              setSelectionMessage('Seleção de coletas salva na campanha.');
            } catch (error: any) {
              const detail = error?.response?.data?.message;
              setSelectionError(
                Array.isArray(detail)
                  ? detail.join(' ')
                  : detail || 'Não foi possível salvar a seleção.',
              );
            } finally {
              setSelectionBusy(false);
            }
          }}
        >
          {selectionBusy ? 'Salvando...' : 'Salvar seleção de coletas TWA'}
        </Button>
        <Typography color="text.primary" variant="body2">
          {selected.combinedIds.length} combinações ·{' '}
          {selected.individualExposureIds.length} coletas individuais
          selecionadas. STEL e pico são decisões separadas.
        </Typography>
      </Stack>
      {selectionDirty && (
        <Alert severity="info">
          Seleção alterada; salve para manter após atualizar a página. Desmarcar
          uma combinação reabilita seus TWA individuais.
        </Alert>
      )}
      {selectionMessage && <Alert severity="success">{selectionMessage}</Alert>}
      {selectionError && <Alert severity="error">{selectionError}</Alert>}
      {groups.map((group) => (
        <Accordion
          defaultExpanded
          disableGutters
          variant="outlined"
          key={group}
          sx={{
            borderRadius: '12px !important',
            overflow: 'hidden',
            '&:before': { display: 'none' },
          }}
        >
          <AccordionSummary
            expandIcon={<ChevronRightIcon />}
            sx={{
              ...expansionArrowSx,
              bgcolor: 'action.hover',
              flexDirection: 'row-reverse',
              gap: 4,
            }}
          >
            <Typography color="text.primary"
              component="h3"
              sx={{ fontWeight: 700, fontSize: { xs: '18px', md: '22px' } }}
            >
              {group || 'Origem não informada'}
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ px: { xs: 4, md: 10 }, py: 8 }}>
            <Stack spacing={6}>
              <HoCombinedCollections
                suggestions={combined.filter((s) => s.group === group)}
                selectedIds={selected.combinedIds}
                onToggle={toggleCombined}
                activities={activities}
                rows={rows}
                busy={phase === 'review' || selectionBusy}
              />
              {[
                ...new Map(
                  rows
                    .filter((row) => row.group === group)
                    .map((row) => [
                      JSON.stringify([row.agent, row.cas ?? '']),
                      row,
                    ]),
                ).entries(),
              ].map(([agentKey, agent]) => (
                <Accordion
                  defaultExpanded
                  disableGutters
                  key={agentKey}
                  sx={{
                    ml: { xs: 0, md: 8 },
                    boxShadow: 'none',
                    borderLeft: '2px solid',
                    borderColor: 'divider',
                    '&:before': { display: 'none' },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ChevronRightIcon />}
                    sx={{
                      ...expansionArrowSx,
                      flexDirection: 'row-reverse',
                      gap: 4,
                      px: 6,
                    }}
                  >
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      spacing={4}
                      sx={{ flexWrap: 'wrap', alignItems: { sm: 'baseline' } }}
                    >
                      <Typography color="text.primary"
                        component="h4"
                        sx={{
                          fontWeight: 700,
                          fontSize: '14px',
                        }}
                      >
                        {agent.agent}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        CAS {agent.cas || 'não informado'} — <Box component="strong" sx={{ fontWeight: 700 }}>{agent.method}</Box> —
                      </Typography>
                      <Box onClick={(event) => event.stopPropagation()}>
                        <SamplingActivities
                          activities={activities
                            .filter((a) =>
                              rows.some(
                                (r) =>
                                  r.group === group &&
                                  r.agent === agent.agent &&
                                  r.cas === agent.cas &&
                                  r.exposureId === a.exposureId,
                              ),
                            )
                            .flatMap((a) => a.activities)}
                        />
                      </Box>
                      {combined.some((s) =>
                        s.exposureIds.includes(agent.exposureId),
                      ) && (
                        <Chip
                          size="small"
                          variant="outlined"
                          label="Candidata à coleta combinada"
                        />
                      )}
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: { xs: 2, md: 6 }, pb: 6 }}>
                    <TableContainer sx={{ maxHeight: 650 }}>
                      <Table
                        stickyHeader
                        size="small"
                        aria-label={`Resumo de coleta — ${group}`}
                        sx={{
                          minWidth: 2150,
                          '& td, & th': { verticalAlign: 'top', minWidth: 125 },
                          '& td, & th, & td .MuiTypography-root, & th .MuiTypography-root, & td .MuiButton-root': { lineHeight: 1.15 },
                          '& th': { fontWeight: 600 },
                          '& td:first-of-type, & th:first-of-type': {
                            position: 'sticky',
                            left: 0,
                            minWidth: 200,
                            backgroundColor: 'background.paper',
                            zIndex: 1,
                          },
                          '& th:first-of-type': { zIndex: 4 },
                        }}
                      >
                        <TableHead>
                          <TableRow>
                            {[
                              'Tipo / limite',
                              'Resultados previstos',
                              'Vazão (L/min)',
                              'Cobertura / tempo total',
                              'Volume por tubo (L)',
                              'Tubos por resultado / total',
                              'Tempo por tubo / trocas',
                              'Laboratório / método',
                              'Tipo de amostrador',
                              'Técnica analítica / solvente',
                              'Estabilidade / armazenamento',
                              'Decisão / pendências / observações',
                            ].map((label) => (
                              <TableCell key={label}>{label}</TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {rows
                            .filter(
                              (row) =>
                                row.group === group &&
                                JSON.stringify([row.agent, row.cas ?? '']) ===
                                  agentKey,
                            )
                            .map((row) => (
                              <TableRow
                                key={`${row.exposureId}:${row.evaluationType}`}
                                id={collectionRowId(
                                  row.exposureId,
                                  row.evaluationType,
                                )}
                                sx={
                                  ['TWA', 'TWA_CMPT'].includes(
                                    row.evaluationType,
                                  ) && covered.has(row.exposureId)
                                    ? {
                                        bgcolor: 'action.disabledBackground',
                                        '& .MuiTableCell-root, & .MuiTypography-root':
                                          { color: 'text.disabled' },
                                        opacity: 0.6,
                                      }
                                    : rowPending(row).length
                                      ? {
                                          scrollMarginTop: '90px',
                                          ...Object.fromEntries(
                                            [
                                              ['flow', 3],
                                              ['volume', 5],
                                              ['duration', 4],
                                            ]
                                              .filter(([field]) =>
                                                rowPending(row).some((p) =>
                                                  (!methodAdaptation(row) && p.fields.includes(
                                                    String(field),
                                                  )) || (field === 'flow' && !methodAdaptation(row) && !row.calculation.flowLMin) || (field === 'volume' && !methodAdaptation(row) && !row.calculation.volumeLitres),
                                                ),
                                              )
                                              .map(([, index]) => [
                                                `& > .MuiTableCell-root:nth-of-type(${index})`,
                                                {
                                                  bgcolor: 'rgba(255, 171, 0, 0.08)',
                                                  boxShadow: 'inset 0 0 0 1px rgba(255, 171, 0, 0.35)',
                                                },
                                              ]),
                                          ),
                                        }
                                      : undefined
                                }
                              >
                                <TableCell>
                                  {rowPending(row).length > 0 && (
                                    <Typography color="text.primary"
                                      variant="body2"
                                      fontWeight={700}
                                    >
                                      {rowPending(row).every(p=>p.fields.every(f=>f==='decision')) || methodAdaptation(row) ? 'Avaliação sugerida — confirmar e salvar' : 'Resolver pendência técnica'}
                                    </Typography>
                                  )}
                                  {rowPending(row).length > 0 && (
                                    <Stack spacing={2}>
                                      <Box component="details">
                                        <Box component="summary" sx={{ cursor: 'pointer', fontSize: '0.75rem' }}>
                                          {rowPending(row).every(p=>p.fields.every(f=>f==='decision')) || methodAdaptation(row) ? 'Confirmação do planejamento' : 'Por que está pendente?'}
                                        </Box>
                                        {rowPending(row).flatMap((p) => p.reasons).map((reason) => (
                                          <Typography color="text.primary" variant="caption" component="div" key={reason}>
                                            {reason}
                                          </Typography>
                                        ))}
                                      </Box>
                                      {shortRows.includes(row) && (
                                        <Button
                                          size="small"
                                          component="a"
                                          href={`#peak-${collectionRowId(row.exposureId, row.evaluationType)}`}
                                          onClick={() => { setPeakOpen(true); onResolve(4); }}
                                        >
                                          {rowPending(row).every(p=>p.fields.every(f=>f==='decision')) || methodAdaptation(row) ? 'Revisar sugestão da coleta' : 'Revisar parâmetros da coleta'}
                                        </Button>
                                      )}
                                      {!methodAdaptation(row) && rowPending(row).some((p) =>
                                        p.fields.includes('method'),
                                      ) && (
                                        <Button
                                          size="small"
                                          onClick={() => onResolve(2)}
                                        >
                                          Rever ou substituir método na 3.2
                                        </Button>
                                      )}
                                    </Stack>
                                  )}
                                  <Chip
                                    size="small"
                                    label={
                                      types[row.evaluationType] ||
                                      row.evaluationType
                                    }
                                  />
                                  {row.limits.map((limit) => (
                                    <Typography color="text.primary" variant="body2" key={limit}>
                                      {limit}
                                    </Typography>
                                  ))}
                                </TableCell>
                                <TableCell>
                                  {['TWA', 'TWA_CMPT'].includes(
                                    row.evaluationType,
                                  ) && (
                                    <Tooltip
                                      title={
                                        covered.has(row.exposureId)
                                          ? 'TWA contemplado pela coleta combinada selecionada.'
                                          : 'Selecionar coleta TWA individual'
                                      }
                                    >
                                      <span>
                                        <Checkbox icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleIcon />} indeterminateIcon={<RemoveCircleOutlineIcon />}
                                          checked={
                                            !covered.has(row.exposureId) &&
                                            selected.individualExposureIds.includes(
                                              row.exposureId,
                                            )
                                          }
                                          disabled={
                                            phase === 'review' || selectionBusy ||
                                            covered.has(row.exposureId)
                                          }
                                          onChange={(_, checked) => {
                                            setSelectionDirty(true);
                                            setSelected((old) => ({
                                              ...old,
                                              individualExposureIds: checked
                                                ? [
                                                    ...new Set([
                                                      ...old.individualExposureIds,
                                                      row.exposureId,
                                                    ]),
                                                  ]
                                                : old.individualExposureIds.filter(
                                                    (id) =>
                                                      id !== row.exposureId,
                                                  ),
                                            }));
                                          }}
                                          inputProps={{
                                            'aria-label': `Selecionar TWA individual — ${row.agent} — ${row.group}`,
                                          }}
                                        />
                                      </span>
                                    </Tooltip>
                                  )}
                                  {[
                                    'STEL',
                                    'CEILING',
                                    'ACGIH_CEILING',
                                    'NR15_TETO',
                                    'VMP',
                                  ].includes(row.evaluationType) && (
                                    <Checkbox icon={<RadioButtonUncheckedIcon />} checkedIcon={<CheckCircleIcon />} indeterminateIcon={<RemoveCircleOutlineIcon />}
                                      checked={decisions.some(
                                        (d) =>
                                          d.exposureId === row.exposureId &&
                                          d.evaluationType ===
                                            row.evaluationType &&
                                          d.planned,
                                      )}
                                      disabled={phase === 'review' || busy}
                                      onChange={(_, checked) => {
                                        if (checked)
                                          update(row, { planned: true });
                                        else
                                          setDecisions((old) =>
                                            old.filter(
                                              (d) =>
                                                !(
                                                  d.exposureId ===
                                                    row.exposureId &&
                                                  d.evaluationType ===
                                                    row.evaluationType
                                                ),
                                            ),
                                          );
                                        setPeakOpen(true);
                                      }}
                                      inputProps={{
                                        'aria-label': `Programar ${row.evaluationType} — ${row.agent} — ${row.group}`,
                                      }}
                                    />
                                  )}
                                  <Tooltip
                                    arrow
                                    title={
                                      row.suggestedMinimum == null
                                        ? ''
                                        : `${row.shortReference?.reference === 'fundacentro' ? 'Referência Fundacentro: seis ou mais resultados e análise estatística por atividade crítica repetitiva.' : `Quantidade inicial sugerida: ${row.suggestedMinimum} por exposição na campanha. Distribuir entre as condições críticas pertinentes; não é exigência dessa quantidade para cada atividade.`} ${row.shortSuggestion ? 'Sugestão do sistema — confirmar e salvar.' : ''}`
                                    }
                                  >
                                    <Box
                                      component="span"
                                      tabIndex={
                                        row.suggestedMinimum != null
                                          ? 0
                                          : undefined
                                      }
                                      sx={{
                                        borderBottom:
                                          row.suggestedMinimum != null
                                            ? '1px dotted'
                                            : undefined,
                                      }}
                                    >
                                      {number(
                                        row.resultCount ??
                                          decisions.find(
                                            (d) =>
                                              d.exposureId === row.exposureId &&
                                              d.evaluationType ===
                                                row.evaluationType &&
                                              d.planned,
                                          )?.resultCount,
                                      )}
                                    </Box>
                                  </Tooltip>
                                  {row.suggestedMinimum != null && (
                                    <Typography color="text.primary" variant="body2">
                                      {activities.find(
                                        (a) => a.exposureId === row.exposureId,
                                      )?.activities.length
                                        ? activities
                                            .find(
                                              (a) =>
                                                a.exposureId === row.exposureId,
                                            )!
                                            .activities.map((a) => a.name)
                                            .join('; ')
                                        : 'Pendente de definir as atividades de pico de exposição'}
                                    </Typography>
                                  )}
                                  {['TWA', 'TWA_CMPT'].includes(
                                    row.evaluationType,
                                  ) &&
                                    covered.has(row.exposureId) && (
                                      <Typography color="text.primary" variant="body2">
                                        Contemplado na coleta combinada
                                      </Typography>
                                    )}
                                </TableCell>
                                <TableCell sx={methodAdaptation(row)?.field === 'flow' ? {bgcolor: 'transparent', boxShadow:'inset 0 0 0 1px rgba(244,67,54,0.25) !important'} : undefined}>
                                  {methodAdaptation(row)?.field === 'flow' ? <Tooltip title={<MethodAdaptationTooltip row={row} />}><Box component="span" sx={{fontWeight:700, color:'error.main', bgcolor:'rgba(244,67,54,0.08)', p:1, cursor:'help'}}>{number(methodAdaptation(row)!.flow)}*</Box></Tooltip> : number(methodAdaptation(row)?.flow ?? row.calculation.flowLMin)}
                                  <Typography variant="caption" component="div" color="text.secondary">
                                    Método: mín. {number(row.bounds?.minimumFlowRate)} · máx. {number(row.bounds?.maximumFlowRate)} {row.bounds?.flowRateUnit || '(unidade não informada)'}
                                  </Typography>
                                  {rowPending(row).some((p) =>
                                    p.fields.includes('flow'),
                                  ) && (
                                    <Typography color="text.primary" variant="caption" component="div">
                                      {methodAdaptation(row)?.field === 'flow' ? (row.adaptationAssumed ? 'Adaptação assumida no planejamento' : 'Adaptação sugerida — confirmar estratégia') : 'Revisar vazão do método'}
                                    </Typography>
                                  )}
                                </TableCell>
                                <TableCell sx={row.calculation.note.includes('Coleta ampliada') ? { bgcolor: 'transparent', boxShadow: 'inset 0 0 0 1px rgba(33, 150, 243, 0.25) !important' } : undefined}>
                                  {row.coveragePercent != null && (
                                    <Typography color="text.primary" variant="body2">
                                      {number(row.coveragePercent, '%')} da jornada
                                    </Typography>
                                  )}
                                  {row.calculation.note.includes('Coleta ampliada') ? (
                                    <Tooltip title={`Ajuste automático resolvido: ${row.calculation.note}`}>
                                      <Typography color="text.primary" component="span" variant="body2" sx={{ cursor: 'help', borderBottom: '1px dotted', borderColor: 'info.main' }}>
                                        {number(row.plannedMinutes, ' min')}
                                      </Typography>
                                    </Tooltip>
                                  ) : number(methodAdaptation(row)?.minutes ?? row.plannedMinutes, ' min')}
                                  {row.coverageDecision?.confirmed && <Tooltip title={`Decisão salva na 3.3: ${row.coverageDecision.justification}`}><Typography variant="caption" component="div" color="info.main" sx={{mt:2,cursor:'help'}}>Cobertura personalizada confirmada na 3.3</Typography></Tooltip>}
                                  {row.evaluationType === 'STEL' && (
                                    <Typography color="text.primary" variant="body2">
                                      Referência padrão de 15 min; confirmar
                                      duração real.
                                    </Typography>
                                  )}
                                </TableCell>
                                <TableCell sx={methodAdaptation(row)?.field === 'volume' ? {bgcolor: 'transparent', boxShadow:'inset 0 0 0 1px rgba(244,67,54,0.25) !important'} : undefined}>
                                  <HoVolumeCalculation
                                    flow={methodAdaptation(row)?.flow ?? row.calculation.flowLMin}
                                    minutes={methodAdaptation(row) ? methodAdaptation(row)!.minutes / methodAdaptation(row)!.samplers : row.calculation.minutesPerSampler}
                                    totalMinutes={methodAdaptation(row)?.minutes ?? row.plannedMinutes}
                                    samplers={methodAdaptation(row)?.samplers ?? row.calculation.samplersPerResult}
                                    volume={methodAdaptation(row)?.volume ?? row.calculation.volumeLitres}
                                    result={methodAdaptation(row)?.field === 'volume' ? <Tooltip title={<MethodAdaptationTooltip row={row} />}><Box component="span" sx={{fontWeight:700,color:'error.main',cursor:'help'}}>{number(methodAdaptation(row)!.volume, ' L')}*</Box></Tooltip> : undefined}
                                  />
                                  <Typography variant="caption" component="div" color="text.secondary" sx={{mt:4,mb:3}}>
                                    <Box component="strong">Método:</Box> mín. {number(row.bounds?.minimumVolume)} · máx. {number(row.bounds?.maximumVolume)} {row.bounds?.volumeUnit || '(unidade não informada)'}
                                  </Typography>
                                  <Typography color="text.primary" variant="body2">
                                    Alvo:{' '}
                                    {number(
                                      row.calculation.targetVolumeLitres,
                                      ' L',
                                    )}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  {number(row.calculation.samplersPerResult)}{' '}
                                  por resultado
                                  <br />
                                  {number(row.totalSamplers)} no conjunto
                                </TableCell>
                                <TableCell>
                                  {number(
                                    row.calculation.minutesPerSampler,
                                    ' min/tubo',
                                  )}
                                  <Typography color="text.primary" variant="body2">
                                    {row.coverageDecision?.confirmed ? 'Distribuir as coletas conforme a estratégia registrada na 3.3.' : row.calculation.changesAtMinutes.length
                                      ? `Trocar aos ${row.calculation.changesAtMinutes.map((v) => number(v)).join('; ')} minutos desde o início.`
                                      : row.calculation.samplersPerResult === 1
                                        ? 'Sem troca durante o resultado.'
                                        : 'Trocas pendentes.'}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  {shortLaboratory(row.laboratory)} ({row.method})
                                </TableCell>
                                <TableCell>
                                  {row.sampler || 'Não informado'}
                                  <Typography color="text.primary" variant="body2">
                                    {row.samplerType || 'Tipo não informado'}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  {row.analyticalMethod ||
                                    'Técnica não informada'}
                                  <br />
                                  Extração:{' '}
                                  {row.extractionSolvent ||
                                    'Não informado / confirmar aplicabilidade'}
                                </TableCell>
                                <TableCell>
                                  {number(
                                    row.stabilityDays,
                                    ' dias após coleta',
                                  )}
                                  <br />
                                  {row.storageTemperature == null
                                    ? 'Temperatura não informada'
                                    : `${number(row.storageTemperature)} ${row.storageTemperatureUnit || '(unidade pendente)'}`}
                                </TableCell>
                                <TableCell
                                  sx={{ minWidth: '320px !important' }}
                                >
                                  <Typography color="text.primary" variant="body2" component="div">
                                    {row.calculation.note}
                                  {methodAdaptation(row) && <Box sx={{mt:2, p:2, bgcolor:'rgba(244,67,54,0.08)'}}><Typography color="text.primary" variant="caption" component="div">{methodAdaptation(row)!.note}</Typography><a href={skcBreakthroughReference} target="_blank" rel="noreferrer">Referência SKC</a>{methodAdaptation(row)!.threshold === 10 && <a href="https://www.cdc.gov/niosh/docs/2003-154/pdfs/1603.pdf" target="_blank" rel="noreferrer"> · NIOSH 1603, item 13</a>}</Box>}
                                  </Typography>
                                  {row.shortAssessment && (
                                    <Typography color="text.primary" variant="body2">
                                      {row.shortAssessment.startsWith('Pendente de decisão') && (rowPending(row).every(p=>p.fields.every(f=>f==='decision')) || methodAdaptation(row)) ? 'Avaliação sugerida e dimensionada; confirme e salve a decisão do planejamento.' : row.shortAssessment}
                                    </Typography>
                                  )}
                                  {row.notes.length > 0 && (
                                    <Box component="details" sx={{ mt: 4 }}>
                                      <Typography color="text.primary"
                                        component="summary"
                                        variant="body2"
                                        sx={{ cursor: 'pointer' }}
                                      >
                                        Condições e observações (
                                        {row.notes.length})
                                      </Typography>
                                      {row.notes.map((note, i) => (
                                        <Typography color="text.primary"
                                          variant="body2"
                                          key={i}
                                          sx={{ mt: 4 }}
                                        >
                                          • {note}
                                        </Typography>
                                      ))}
                                    </Box>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Stack>
          </AccordionDetails>
        </Accordion>
      ))}
      <Box>
        <Typography color="text.primary" variant="body2">
          Agrupamento conforme o GSE/origem registrado no snapshot da campanha.
          Tempos iguais por tubo; vazão e volume exibidos com até quatro casas
          decimais, cálculo feito sem arredondamento intermediário. Ajustes
          práticos de bomba exigem recalcular os volumes.
        </Typography>
      </Box>
      <Stack direction="row" spacing={4} useFlexGap flexWrap="wrap">
      <Button onClick={()=>onResolve(4)}>Voltar para 3.4</Button>
      <Button variant="contained" disabled={!readiness.ready || planDirty} onClick={onContinue}>Avançar para 3.6 — Dimensionamento</Button>
      </Stack>
      <Typography color="text.primary" variant="caption">Conferência dos dados salvos; esta etapa não exige nova gravação.</Typography>
      </Box>
    </Stack>
  );
}

export function HoAdaptationDocumentActions({rows,campaignId}:{rows:CollectionSummaryRow[];campaignId:string}) {
 const [target,setTarget]=useState<HTMLElement|null>(null);
 const [error,setError]=useState('');
 useEffect(()=>{setTarget(document.getElementById(`ho-campaign-documents-${campaignId}`));},[campaignId]);
 const download=async(kind:'complete'|'laboratory')=>{try{setError('');await downloadHoAdaptationsPdf(rows,campaignId,kind);}catch{setError('Não foi possível gerar o PDF. Tente novamente.');}};
 return target && rows.some(row=>methodAdaptation(row)) ? createPortal(<>
  <Button variant="outlined" onClick={()=>download('complete')}>Baixar relatório completo da campanha</Button>
  <Button variant="outlined" onClick={()=>download('laboratory')}>Baixar consulta simplificada ao laboratório</Button>
  {error && <Alert severity="error">{error}</Alert>}
 </>,target):null;
}
