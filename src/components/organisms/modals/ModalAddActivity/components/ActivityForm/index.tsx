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
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded';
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
function ActivityText({ activity }: { activity: Choice }) {
  const presentation = activityPresentation(activity);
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
export const ActivityForm = (props: IUseModalActivity) => {
  const { control, data, setValue, watch } = props;
  const { companyId } = useGetCompanyId();
  const activities: Choice[] = watch('activities') || [];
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
    setError('');
    request.current?.abort();
    setLoading(false);
  }, [realActivity, data.risk.id]);
  useEffect(() => () => request.current?.abort(), []);
  const add = (choice: Choice) => {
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
      <InputForm
        multiline
        minRows={4}
        maxRows={10}
        defaultValue={data.realActivity}
        setValue={setValue}
        label="Atividade real"
        control={control}
        placeholder="Descreva o trabalho executado, as instalações e as condições de exposição."
        name="realActivity"
        size="small"
        inputProps={{ maxLength: 8000 }}
      />
      {isElectricalPericulosidadeRisk(data.risk) && data.exposure && (
        <Typography variant="caption" color="text.secondary">
          Exposição: {ExposureTypeMap[data.exposure as ExposureTypeEnum]?.name}.{' '}
          {ElectricalExposureDefinition[data.exposure as ExposureTypeEnum]}
        </Typography>
      )}
      {available.length > 0 && (
        <Box>
          <SActionButton
            startIcon={<AutoAwesomeRounded />}
            loading={loading}
            disabled={!companyId || realActivity.trim().length < 20}
            onClick={suggest}
          >
            Sugerir atividades com IA
          </SActionButton>
          <Typography
            variant="caption"
            display="block"
            color="text.secondary"
            sx={{ mt: 3 }}
          >
            Compare a descrição e a exposição informada com as opções de
            enquadramento. A análise considera o critério de cada referência.
            Revise as justificativas antes de adicionar à seleção.
          </Typography>
        </Box>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {proposal && (
        <Stack
          spacing={6}
          sx={{
            p: 8,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '20px',
          }}
        >
          <Typography variant="body2" color="text.primary">
            {proposal.summary}
          </Typography>
          {!proposal.suggestions.length && (
            <Typography variant="body2" color="text.primary">
              Nenhuma correspondência suficientemente sustentada foi sugerida.
            </Typography>
          )}
          {proposal.suggestions.map((suggestion) => (
            <Stack
              key={suggestion.candidateId}
              spacing={4}
              sx={{
                p: 6,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '16px',
              }}
            >
              <ActivityText activity={suggestion.activity} />
              <Typography
                variant="body2"
                sx={{ color: 'text.primary', opacity: 1 }}
              >
                {suggestion.reason}
              </Typography>
              {selectedElectricalHypotheses([suggestion.activity]).some(
                (h) => h !== 'HIGH_VOLTAGE',
              ) && (
                <Typography variant="caption" color="text.secondary">
                  Ao adicionar esta atividade, revise as condições específicas
                  no formulário abaixo. Dados já informados são mantidos.
                </Typography>
              )}
              <SActionButton
                sx={{ alignSelf: 'flex-start' }}
                disabled={activities.some((a) =>
                  sameChoice(a, suggestion.activity),
                )}
                onClick={() => add(suggestion.activity)}
              >
                {activities.some((a) => sameChoice(a, suggestion.activity))
                  ? 'Já selecionada'
                  : 'Adicionar à seleção'}
              </SActionButton>
            </Stack>
          ))}
          {!proposal.suggestions.length &&
            proposal.unresolvedQuestions.length > 0 && (
              <Alert severity="info">
                Para identificar a atividade:{' '}
                {proposal.unresolvedQuestions.join(' ')}
              </Alert>
            )}
          <Typography variant="caption" color="text.secondary">
            A sugestão não salva nem substitui as atividades selecionadas. A
            seleção será aplicada ao confirmar este editor.
          </Typography>
        </Stack>
      )}
      {groups.map(({ type, label }) => {
        const options = available.filter((a) => a.activityType === type);
        const selected = activities.filter((a) => a.activityType === type);
        if (!options.length && !selected.length) return null;
        return (
          <Stack key={type} spacing={6}>
            <Typography variant="body2" color="text.primary">
              {label}
            </Typography>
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
            {selected.map((activity, index) => (
              <Stack
                key={`${activity.id || index}:${activity.activityType}`}
                direction="row"
                alignItems="flex-start"
                spacing={4}
                sx={{
                  p: 8,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '20px',
                  minWidth: 0,
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <ActivityText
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
          </Stack>
        );
      })}
      <BenzeneAssessmentForm {...props} />
      <BiologicalAnnex14Form {...props} />
      <RadiationConditionsForm {...props} />
      <TrafficAgentConditionsForm {...props} />
      <MotorcycleConditionsForm {...props} />
      <RobberyConditionsForm {...props} />
      <FlammablesConditionsForm {...props} />
      <ElectricityConditionsForm {...props} />
      <ExplosivesStorageForm {...props} />
      <ExplosivesTransportForm {...props} />
      <ExplosivesPrimingForm {...props} />
      <ExplosivesLoadingForm {...props} />
      <ExplosivesOperationForm {...props} />
    </Stack>
  );
};
