import { isAnnex10Risk } from 'core/utils/annex10-assessment';
import { AiSuggestionSteps } from './AiSuggestionSteps';
import { isAnnex1Risk } from 'core/utils/annex1-review';
import { RealActivitySuggestion } from './RealActivitySuggestion';
import { BenzeneAssessmentForm } from './BenzeneAssessmentForm';
import { isBenzeneRisk, BENZENE_OTHER } from 'core/utils/benzene-assessment';
import {
  biologicalCodes,
  biologicalScenarioActivity,
  biologicalHypothesis,
} from 'core/utils/biological-annex14';
import { BiologicalAnnex14Form } from './BiologicalAnnex14Form';
import { RadiationConditionsForm } from './RadiationConditionsForm';
import { TrafficAgentConditionsForm } from './TrafficAgentConditionsForm';
import { MotorcycleConditionsForm } from './MotorcycleConditionsForm';
import { RobberyConditionsForm } from './RobberyConditionsForm';
import { FlammablesConditionsForm } from './FlammablesConditionsForm';
import { ExplosivesOperationForm } from './ExplosivesOperationForm';
import { ExplosivesLoadingForm } from './ExplosivesLoadingForm';
import { ExplosivesPrimingForm } from './ExplosivesPrimingForm';
import { ExplosivesTransportForm } from './ExplosivesTransportForm';
import { ExplosivesStorageForm } from './ExplosivesStorageForm';
import {
  ElectricalExposureDefinition,
  ExposureTypeEnum,
  ExposureTypeMap,
} from 'core/enums/exposure.enum';
import {
  isElectricalPericulosidadeRisk,
  selectedElectricalHypotheses,
} from 'core/utils/electricity-conditions';
import { ElectricityConditionsForm } from './ElectricityConditionsForm';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Stack,
  TextField,
  Typography,
  createFilterOptions,
} from '@mui/material';
import { InputForm } from 'components/molecules/form/input';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { esocialFormFieldsSx } from '@v2/features/sst-operational/EsocialFormSection';
import { ActivityTypeEnum } from 'core/interfaces/api/IRiskFactors';
import {
  optionalBiologicalReferences,
  scenarioActivityChoice,
} from 'core/utils/biological-optional-references';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { api } from 'core/services/apiClient';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import {
  activityPresentation,
  sameActivityChoice,
} from './activity-presentation';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';

type Choice = ReturnType<typeof scenarioActivityChoice>;
type Proposal = {
  summary: string;
  unresolvedQuestions: string[];
  suggestions: {
    candidateId: string;
    reason: string;
    missingInformation: string[];
    activity: Choice;
  }[];
};
const sameChoice = sameActivityChoice;
const filterOptions = createFilterOptions<Choice>({
  stringify: (a) =>
    `${activityPresentation(a).reference} ${activityPresentation(a).label} ${a.description} ${a.subActivity || ''} ${a.normativeReference || ''}`,
});
const activityLabel = (a: Choice) => activityPresentation(a).label;
function ActivityText({
  activity,
  prominent = false,
}: {
  activity: Choice;
  prominent?: boolean;
}) {
  const presentation = activityPresentation(activity);
  const ownCriterion = activity.normativeCode === BENZENE_OTHER;
  if (prominent)
    return (
      <Stack spacing={3} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
        {!ownCriterion && (
          <Typography variant="body2" color="text.secondary">
            {presentation.reference}
          </Typography>
        )}
        <Typography
          component="strong"
          sx={(theme) => ({
            fontWeight: 700,
            fontSize: '1.05rem',
            lineHeight: 1.5,
            color:
              theme.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
          })}
        >
          {ownCriterion ? presentation.reference : presentation.label}
        </Typography>
        {ownCriterion && (
          <Typography variant="body2" color="text.secondary">
            {presentation.label}
          </Typography>
        )}
        {presentation.detail && (
          <Typography variant="body2" color="text.secondary">
            {presentation.detail}
          </Typography>
        )}
        {activity.grauInsalubridade && (
          <Typography variant="caption" color="text.secondary">
            Grau de referência:{' '}
            {activity.grauInsalubridade === 'MAX'
              ? '40%'
              : activity.grauInsalubridade === 'MED'
                ? '20%'
                : activity.grauInsalubridade === 'MIN'
                  ? '10%'
                  : activity.grauInsalubridade}
          </Typography>
        )}
        {activity.condition && (
          <Typography variant="body2" color="text.secondary">
            {activity.condition}
          </Typography>
        )}
      </Stack>
    );
  return (
    <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ whiteSpace: 'normal' }}
      >
        {presentation.reference}
      </Typography>
      <Typography
        variant="body2"
        color="text.primary"
        sx={{ whiteSpace: 'normal', mt: 2 }}
      >
        {activityLabel(activity)}
      </Typography>
      {presentation.detail && (
        <Typography variant="caption" color="text.secondary">
          {presentation.detail}
        </Typography>
      )}
      {activity.grauInsalubridade && (
        <Typography variant="caption" display="block">
          Grau de referência:{' '}
          {activity.grauInsalubridade === 'MAX'
            ? '40%'
            : activity.grauInsalubridade === 'MED'
              ? '20%'
              : activity.grauInsalubridade === 'MIN'
                ? '10%'
                : activity.grauInsalubridade}
        </Typography>
      )}
      {activity.condition && (
        <Typography variant="caption" display="block" color="text.secondary">
          {activity.condition}
        </Typography>
      )}
    </Box>
  );
}
function ActivitySelector({
  label,
  options,
  selected,
  onAdd,
}: {
  label: string;
  options: Choice[];
  selected: Choice[];
  onAdd: (choice: Choice) => void;
}) {
  const [search, setSearch] = useState('');
  return (
    <Autocomplete<Choice>
      options={[
        ...options,
        ...selected.filter(
          (a) =>
            a.activityType === options[0]?.activityType &&
            !options.some((option) => sameChoice(option, a)),
        ),
      ]}
      value={null}
      inputValue={search}
      onInputChange={(_, text) => setSearch(text)}
      onChange={(_, choice) => {
        if (choice) {
          onAdd(choice);
          setSearch('');
        }
      }}
      filterOptions={filterOptions}
      getOptionLabel={(a) => activityLabel(a) || ''}
      isOptionEqualToValue={sameChoice}
      getOptionDisabled={(a) => selected.some((s) => sameChoice(a, s))}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder="Pesquise pela atividade ou referência normativa"
          size="small"
        />
      )}
      renderOption={(props, activity) => (
        <li
          {...props}
          key={`${activity.activityType}:${activity.id}`}
          style={{
            ...props.style,
            alignItems: 'flex-start',
            padding: '12px 16px',
          }}
        >
          <ActivityText activity={activity} />
        </li>
      )}
      noOptionsText="Nenhuma atividade encontrada"
      fullWidth
    />
  );
}
export const ActivityForm = (
  props: IUseModalActivity & {
    benzeneStep?: number;
    activityStep?: number;
    annex13Substep?: string;
    biologicalSubstep?: string;
    biologicalSelectionPanel?: string;
    onHypothesisPendingChange?: (pending: boolean) => void;
    onAiPendingChange?: (pending: boolean) => void;
    selectionRequired?: boolean;
    selectionType?: string;
    selectionAttempt?: number;
  },
) => {
  const [hypothesisStage, setHypothesisStage] = useState<'generate' | 'review'>(
    'generate',
  );
  const [hypothesisDecided, setHypothesisDecided] = useState(false);
  const requiredType = props.selectionType || ActivityTypeEnum.INSALUBRIDADE;
  const activeStep = props.activityStep ?? props.benzeneStep;
  const wizard = activeStep !== undefined;
  const stage = (step: number) => ({
    display: !wizard || activeStep === step ? undefined : 'none',
  });
  const { control, data, setValue, setFocus, watch } = props;
  const { companyId } = useGetCompanyId();
  const activities: Choice[] = watch('activities') || [];
  const selectionPanel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!props.selectionRequired) return;
    const frame = requestAnimationFrame(() => {
      const target =
        selectionPanel.current?.querySelector<HTMLElement>(
          '[data-pending-selection="true"]:not(:disabled)',
        ) ||
        selectionPanel.current?.querySelector<HTMLElement>(
          '[data-required-activity="true"] input[role="combobox"]',
        );
      target?.focus();
      target?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(frame);
  }, [props.selectionRequired, props.selectionAttempt]);
  const realActivity: string = watch('realActivity') || '';
  const existingOptions = [
    ...(data.risk.activities || []),
    ...optionalBiologicalReferences(data.risk),
  ];
  // Reviewed IDs remain selectable when a legacy assessment snapshot lacks catalogue metadata.
  // This presents an option only; no exposure or catalogue identity is inferred or rewritten.
  const fallbackOptions = biologicalCodes(data.risk)
    .filter((code) => !existingOptions.some((a) => a.normativeCode === code))
    .map((code) => {
      const h = biologicalHypothesis(code)!;
      return {
        description: h.title,
        normativeCode: code,
        normativeReference:
          code === 'NR15_14_SANITARY_448_II'
            ? 'NR-15 · Anexo 14 · Súmula 448, II, do TST — análise de sanitários'
            : 'NR-15 · Anexo 14 · Agentes biológicos',
        activityType: ActivityTypeEnum.INSALUBRIDADE,
        grauInsalubridade: h.degree,
        subActivities: [
          {
            description:
              code === 'NR15_14_SANITARY_448_II'
                ? 'Higienização de instalações sanitárias de uso público ou coletivo de grande circulação e respectiva coleta de lixo.'
                : h.condition,
          },
        ],
      } as any;
    });
  const available = [...existingOptions, ...fallbackOptions].flatMap((a) =>
    a.subActivities?.length
      ? a.subActivities.map((sub) => scenarioActivityChoice(a, sub.description))
      : [scenarioActivityChoice(a)],
  );
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);
  const latestText = useRef(realActivity);
  latestText.current = realActivity;
  useEffect(() => {
    setProposal(null);
    setHypothesisDecided(false);
    setHypothesisStage('generate');
    setError('');
    request.current?.abort();
    setLoading(false);
  }, [realActivity, data.risk.id, data.exposure]);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    props.onHypothesisPendingChange?.(loading || (!!proposal && !hypothesisDecided));
  }, [proposal, hypothesisDecided, loading]);
  const add = (choice: Choice) => {
    setHypothesisDecided(true);
    if (!activities.some((a) => sameChoice(a, choice))) {
      const retained =
        isBenzeneRisk(data.risk) &&
        choice.activityType === ActivityTypeEnum.INSALUBRIDADE
          ? activities.filter(
              (a) =>
                a.activityType !== ActivityTypeEnum.INSALUBRIDADE ||
                (choice.normativeCode !== BENZENE_OTHER &&
                  a.normativeCode !== BENZENE_OTHER),
            )
          : activities;
      setValue('activities', [...retained, choice], { shouldDirty: true });
    }
  };
  const suggest = async () => {
    if (!companyId || loading) return;
    const controller = new AbortController();
    request.current?.abort();
    request.current = controller;
    const input = realActivity;
    setHypothesisDecided(false);
    setLoading(true);
    setError('');
    setProposal(null);
    try {
      const { data: result } = await api.post<Proposal>(
        `${ApiRoutesEnum.RISK_DATA}/${companyId}/activity-suggestions`,
        { riskId: data.risk.id, realActivity: input, exposure: data.exposure },
        { signal: controller.signal, timeout: 310000 },
      );
      if (controller.signal.aborted || latestText.current !== input) return;
      // Accept only options still available in this editor, retaining canonical local values.
      if (
        !Array.isArray(result.suggestions) ||
        result.suggestions.some(
          (s) =>
            !available.some((a) =>
              sameChoice(a, {
                ...s.activity,
                subActivity: s.activity.subActivity || undefined,
              }),
            ),
        )
      )
        throw new Error(
          'O catálogo mudou ou a resposta não corresponde às opções disponíveis. Reabra o editor e tente novamente.',
        );
      setHypothesisStage('review');
      setProposal({
        ...result,
        suggestions: result.suggestions.map((s) => ({
          ...s,
          activity: available.find((a) =>
            sameChoice(a, {
              ...s.activity,
              subActivity: s.activity.subActivity || undefined,
            }),
          )!,
        })),
      });
    } catch (err: any) {
      if (!controller.signal.aborted)
        setError(
          err.response?.data?.message ||
            err.message ||
            'Não foi possível obter a sugestão. Nenhuma seleção foi alterada.',
        );
    } finally {
      if (request.current === controller) setLoading(false);
    }
  };
  const groups = [
    {
      type: ActivityTypeEnum.PERICULOSIDADE,
      label: 'Atividades de periculosidade',
    },
    {
      type: ActivityTypeEnum.INSALUBRIDADE,
      label: 'Atividades de insalubridade',
    },
    {
      type: ActivityTypeEnum.NOCIVIDADE_PREVIDENCIARIA,
      label: 'Referências previdenciárias — LTCAT',
    },
  ];
  return (
    <Stack
      spacing={10}
      sx={{
        ...esocialFormFieldsSx,
        '& textarea.MuiInputBase-input': { borderRadius: 0 },
        width: '100%',
        minWidth: 0,
        mt: 10,
      }}
    >
      <Stack spacing={10} sx={stage(0)} hidden={wizard && activeStep !== 0}>
        <Box
          sx={{
            display:
              props.annex13Substep && props.annex13Substep !== 'activity'
                ? 'none'
                : undefined,
          }}
        >
          <InputForm
            multiline
            minRows={4}
            maxRows={10}
            defaultValue={data.realActivity}
            setValue={setValue}
            label="Atividade real"
            control={control}
            placeholder={isAnnex10Risk(data.risk) ? "Descreva objetivamente o trabalho executado. Não é necessário antecipar o enquadramento." : "Descreva o trabalho executado, as instalações e as condições de exposição."}
            name="realActivity"
            size="small"
            inputProps={{ maxLength: 8000 }}
          />
        </Box>
        <Box
          sx={{
            display:
              props.annex13Substep && props.annex13Substep !== 'suggestion'
                ? 'none'
                : undefined,
          }}
        >
          <RealActivitySuggestion
            nestedSteps={!!props.annex13Substep}
            onPendingChange={props.onAiPendingChange}
            key={`${data.risk.id}:${data.occupationalRiskData?.id || ''}`}
            risk={data.risk}
            row={data.occupationalRiskData || { epis: data.epis }}
            exposure={data.exposure}
            currentText={realActivity}
            onGenerate={async (signal) => {
              if (!companyId || !data.occupationalRiskData?.id)
                throw new Error(
                  'Salve a caracterização antes de gerar a sugestão.',
                );
              const response = await api.post<{ paragraph: string }>(
                `${ApiRoutesEnum.RISK_DATA}/${companyId}/real-activity-suggestion`,
                {
                  riskDataId: data.occupationalRiskData.id,
                  realActivity: watch('realActivity') || '',
                  exposure: data.exposure || undefined,
                },
                { signal, timeout: 310000 },
              );
              return response.data;
            }}
            onAdopt={(text) => {
              setValue('realActivity', text, {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: true,
              });
              setFocus('realActivity');
            }}
          />
        </Box>
        {isBenzeneRisk(data.risk) &&
          realActivity !== (data.realActivity || '') && (
            <Typography variant="body2" color="text.primary">
              A atividade foi alterada. Revise o enquadramento e a fundamentação
              antes de concluir a avaliação.
            </Typography>
          )}
        {isElectricalPericulosidadeRisk(data.risk) && data.exposure && (
          <Typography variant="caption" color="text.secondary">
            Exposição:{' '}
            {ExposureTypeMap[data.exposure as ExposureTypeEnum]?.name}.{' '}
            {ElectricalExposureDefinition[data.exposure as ExposureTypeEnum]}
          </Typography>
        )}
      </Stack>
      <Stack
        ref={selectionPanel}
        spacing={10}
        sx={stage(1)}
        hidden={wizard && activeStep !== 1}
      >
        <Box
          sx={{
            display:
              props.biologicalSelectionPanel === 'hypothesis-ai'
                ? 'none'
                : undefined,
          }}
        >
          {groups.map(({ type, label }) => {
            const options = available.filter((a) => a.activityType === type);
            const selected = activities.filter((a) => a.activityType === type);
            if (!options.length && !selected.length) return null;
            return (
              <Stack
                key={type}
                spacing={6}
                role="region"
                data-required-activity={
                  type === requiredType ? 'true' : undefined
                }
                sx={
                  props.selectionRequired && type === requiredType
                    ? {
                        outline: '2px solid',
                        outlineColor: 'primary.main',
                        outlineOffset: '4px',
                        borderRadius: '16px',
                      }
                    : undefined
                }
                aria-label={
                  selected.length
                    ? `Enquadramento selecionado — ${label}`
                    : label
                }
              >
                <Typography variant="body2" color="text.primary">
                  {selected.length ? 'Enquadramento selecionado' : label}
                </Typography>
                {selected.map((activity, index) => (
                  <Stack
                    key={`${activity.id || index}:${activity.activityType}`}
                    direction={{ xs: 'column', sm: 'row' }}
                    alignItems="flex-start"
                    spacing={4}
                    sx={{
                      p: 8,
                      border: '1px solid',
                      borderColor: 'primary.main',
                      borderLeftWidth: '4px',
                      borderRadius: '20px',
                      minWidth: 0,
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <ActivityText
                        prominent
                        activity={biologicalScenarioActivity(
                          activity,
                          watch('biologicalConditions'),
                          data.risk,
                        )}
                      />
                    </Box>
                    <SActionButton
                      aria-label={`Remover atividade ${activityLabel(activity)}`}
                      onClick={() =>
                        setValue(
                          'activities',
                          activities.filter((a) => a !== activity),
                          { shouldDirty: true },
                        )
                      }
                      sx={{ flexShrink: 0 }}
                    >
                      Remover
                    </SActionButton>
                  </Stack>
                ))}
                {options.length > 0 && (
                  <ActivitySelector
                    label={`Selecionar ${label.toLowerCase()}`}
                    options={[
                      ...options,
                      ...selected.filter(
                        (a) =>
                          a.activityType === options[0]?.activityType &&
                          !options.some((option) => sameChoice(option, a)),
                      ),
                    ]}
                    selected={activities}
                    onAdd={add}
                  />
                )}
              </Stack>
            );
          })}
        </Box>
        <Box sx={{display: props.biologicalSelectionPanel && props.biologicalSelectionPanel !== 'hypothesis-ai' ? 'none' : undefined}}>
          <Stack component="section" aria-label="Sugestão de hipótese com IA" spacing={6}
            sx={{p: 8, border: '1px solid', borderColor: 'divider', borderRadius: '20px', minWidth: 0}}>
            <Typography color="text.primary" fontWeight={400}>Sugestão de hipótese com IA</Typography>
            <AiSuggestionSteps prefix="2.2" step={hypothesisStage === 'generate' ? 0 : 1}
              generated={!!proposal} decided={hypothesisDecided} loading={loading}
              onSelect={(step) => setHypothesisStage(step === 0 ? 'generate' : 'review')} />
            <Stack component="section" aria-label="Como funciona o apoio da IA para hipóteses" spacing={3}>
              <Typography component="h3" color="text.primary" fontWeight={600}>Como funciona o apoio da IA</Typography>
              <Typography variant="body2" color="text.secondary">
                A IA compara a atividade real descrita com as hipóteses disponíveis no catálogo.
                Confira a correspondência antes de usar ou ignore a sugestão. Ela não define a conclusão automaticamente.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                A seleção atual é mantida durante a geração. Ao usar uma sugestão, ela será adicionada à seleção;
                a alteração só será gravada ao salvar a avaliação. Sem correspondência, você pode concluir a revisão sem alterar a seleção.
              </Typography>
            </Stack>
            {hypothesisStage === 'generate' && <Stack direction="row" gap={4} flexWrap="wrap">
              <SActionButton type="button" loading={loading}
                disabled={!companyId || realActivity.trim().length < 20 || !available.length}
                onClick={suggest}>
                {loading ? 'Gerando sugestão…' : proposal ? 'Gerar nova sugestão com IA' : 'Gerar sugestão com IA'}
              </SActionButton>
              {!!proposal && <SActionButton type="button" onClick={() => setHypothesisStage('review')}>Revisar sugestão existente</SActionButton>}
            </Stack>}
            {error && <Alert severity="error">{error}</Alert>}
            {hypothesisStage === 'review' && proposal && <>
              <Stack component="section" aria-label="Hipótese sugerida pela IA" spacing={4}
                sx={{p: 8, border: '1px solid', borderColor: 'primary.main', borderLeftWidth: '4px', borderRadius: '16px'}}>
                <Typography component="h3" sx={(theme) => ({color: theme.palette.mode === 'dark' ? 'primary.main' : 'text.primary', fontWeight: 700, fontSize: '1rem', m: 0})}>
                  {proposal.suggestions.length ? 'Hipótese sugerida pela IA:' : 'Resultado da análise da IA:'}
                </Typography>
                <Typography variant="body2" color="text.primary">{proposal.summary}</Typography>
                {!proposal.suggestions.length && <Typography variant="body2" color="text.primary">
                  Nenhuma correspondência suficientemente sustentada foi identificada. A seleção atual foi mantida.
                </Typography>}
                {proposal.suggestions.map((suggestion) => <Stack key={suggestion.candidateId} spacing={4}
                  sx={{p: 6, border: '1px solid', borderColor: 'divider', borderRadius: '16px'}}>
                  <Typography variant="caption" color="text.secondary">
                    {activities.some((a) => sameChoice(a, suggestion.activity)) ? 'Corresponde ao enquadramento já selecionado' : 'Aguardando sua decisão'}
                  </Typography>
                  <ActivityText prominent activity={suggestion.activity} />
                  <Typography variant="body2" color="text.primary">{suggestion.reason}</Typography>
                  {selectedElectricalHypotheses([suggestion.activity]).some((h) => h !== 'HIGH_VOLTAGE') &&
                    <Typography variant="caption" color="text.secondary">Ao usar esta sugestão, revise as condições específicas. Dados já informados são mantidos.</Typography>}
                  <SActionButton type="button" disabled={hypothesisDecided || loading} onClick={() => add(suggestion.activity)}
                    data-pending-selection={suggestion.activity.activityType === requiredType ? 'true' : undefined}
                    sx={{alignSelf: 'flex-start', ...(props.selectionRequired && suggestion.activity.activityType === requiredType ? {outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '4px'} : {})}}>
                    Usar sugestão
                  </SActionButton>
                </Stack>)}
                {!proposal.suggestions.length && proposal.unresolvedQuestions.length > 0 && <Alert severity="info">
                  Para identificar a atividade: {proposal.unresolvedQuestions.join(' ')}
                </Alert>}
              </Stack>
              <Stack direction="row" gap={4} flexWrap="wrap">
                <SActionButton type="button" onClick={() => setHypothesisDecided(true)} disabled={hypothesisDecided || loading}>
                  {proposal.suggestions.length ? 'Ignorar sugestão' : 'Concluir revisão sem alterar seleção'}
                </SActionButton>
              </Stack>
              {hypothesisDecided && <Typography color="text.primary" variant="body2" role="status">
                Decisão concluída. {proposal.suggestions.length ? 'Confira a seleção antes de salvar a avaliação.' : 'A seleção atual foi mantida; a ausência de correspondência não define a conclusão da avaliação.'}
              </Typography>}
            </>}
          </Stack>
        </Box>
      </Stack>
      {isBenzeneRisk(data.risk) && (
        <Stack spacing={10} sx={stage(2)} hidden={wizard && activeStep !== 2}>
          <BenzeneAssessmentForm
            {...props}
            section={wizard ? 'assessment' : 'all'}
            showDiagnostic={!wizard}
          />
        </Stack>
      )}
      {!isAnnex1Risk(data.risk) && <Stack sx={stage(2)} hidden={wizard && activeStep !== 2}>
        <BiologicalAnnex14Form
          {...props}
          section={props.biologicalSubstep}
          showDiagnostic={!wizard}
        />
      </Stack>}
      <Stack sx={stage(2)} hidden={wizard && activeStep !== 2}>
        <RadiationConditionsForm {...props} reviewRequired={wizard} />
      </Stack>
      <Stack sx={stage(2)} hidden={wizard && activeStep !== 2}>
        <TrafficAgentConditionsForm {...props} reviewRequired={wizard} />
      </Stack>
      <Stack sx={stage(2)} hidden={wizard && activeStep !== 2}>
        <MotorcycleConditionsForm {...props} reviewRequired={wizard} />
      </Stack>
      <Stack sx={stage(2)} hidden={wizard && activeStep !== 2}>
        <RobberyConditionsForm {...props} />
      </Stack>
      <Stack sx={stage(2)} hidden={wizard && activeStep !== 2}>
        <FlammablesConditionsForm {...props} />
      </Stack>
      {!isAnnex1Risk(data.risk) && <Stack sx={stage(2)} hidden={wizard && activeStep !== 2}>
        <ElectricityConditionsForm {...props} reviewRequired={wizard} />
      </Stack>}
      <Stack sx={stage(2)} hidden={wizard && activeStep !== 2}>
      <ExplosivesStorageForm {...props} />
      <ExplosivesTransportForm {...props} />
      <ExplosivesPrimingForm {...props} />
      <ExplosivesLoadingForm {...props} />
      <ExplosivesOperationForm {...props} />
      </Stack>
    </Stack>
  );
};
