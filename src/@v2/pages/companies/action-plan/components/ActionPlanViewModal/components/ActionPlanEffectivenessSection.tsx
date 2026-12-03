import { ActionPlanPlanningAssistant } from './ActionPlanPlanningAssistant';
import { ActionPlanFieldGuidance } from './ActionPlanFieldGuidance';
import { Box } from '@mui/material';
import { SButton } from '@v2/components/atoms/SButton/SButton';
import { SDivider } from '@v2/components/atoms/SDivider/SDivider';
import { SText } from '@v2/components/atoms/SText/SText';
import { SFormRow } from '@v2/components/forms/components/SFormRow/SFormRow';
import { SFormSection } from '@v2/components/forms/components/SFormSection/SFormSection';
import { SInputMultilineForm } from '@v2/components/forms/controlled/SInputMultilineForm/SInputMultilineForm';
import { SSearchSelectForm } from '@v2/components/forms/controlled/SSearchSelectForm/SSearchSelectForm';
import { SForm } from '@v2/components/forms/providers/SFormProvide';
import { ActionPlanStatusEnum } from '@v2/models/security/enums/action-plan-status.enum';
import { EffectivenessStatusEnum } from '@v2/models/security/enums/effectiveness-status.enum';
import { ActionPlanReadModel } from '@v2/models/security/models/action-plan/action-plan-read.model';
import { ActionPlanStatusTypeTranslate } from '@v2/models/security/translations/action-plan-status-type.translaton';
import {
  getEffectivenessOptionsForStatus,
  resolveEffectivenessOption,
} from '@v2/components/organisms/STable/implementation/SActionPlanTable/maps/action-plan-effectiveness-type-map';
import { useMutateEditActionPlanEffectiveness } from '@v2/services/security/action-plan/action-plan/edit-action-plan-effectiveness/hooks/useMutateEditActionPlanEffectiveness';
import { dateUtils } from '@v2/utils/date-utils';
import palette from 'configs/theme/palette';
import { useEffect, useMemo } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import {
  ActionPlanMeasureCorrectionAlert,
  isEffectivenessRequiringCorrection,
} from './ActionPlanMeasureCorrectionAlert';

type EffectivenessFormFields = {
  effectivenessStatus: { label: string; value: EffectivenessStatusEnum };
  effectivenessComment: string;
};

export const ActionPlanEffectivenessSection = ({
  actionPlan,
  companyId,
  evidenceRevision = 0,
  onOpenPlanning,
}: {
  actionPlan: ActionPlanReadModel;
  companyId: string;
  evidenceRevision?: number;
  onOpenPlanning?: () => void;
}) => {
  const editEffectiveness = useMutateEditActionPlanEffectiveness();
  const executionStatus = actionPlan.status;
  const effectivenessStatus =
    actionPlan.effectiveness?.status ?? EffectivenessStatusEnum.NOT_EVALUATED;
  const effectivenessComment = actionPlan.effectiveness?.comment ?? '';

  const options = useMemo(
    () => getEffectivenessOptionsForStatus(executionStatus),
    [executionStatus],
  );

  const currentOption = useMemo(
    () => resolveEffectivenessOption(effectivenessStatus, executionStatus),
    [effectivenessStatus, executionStatus],
  );

  const isEditable =
    executionStatus === ActionPlanStatusEnum.DONE ||
    executionStatus === ActionPlanStatusEnum.CANCELED;

  const itemKey = useMemo(
    () =>
      `${actionPlan.uuid.riskDataId}:${actionPlan.uuid.recommendationId}:${actionPlan.uuid.workspaceId}`,
    [
      actionPlan.uuid.riskDataId,
      actionPlan.uuid.recommendationId,
      actionPlan.uuid.workspaceId,
    ],
  );

  const form = useForm<EffectivenessFormFields>({
    defaultValues: {
      effectivenessStatus: currentOption,
      effectivenessComment,
    },
  });

  useEffect(() => {
    if (editEffectiveness.isPending) return;

    form.reset({
      effectivenessStatus: currentOption,
      effectivenessComment,
    });
  }, [
    itemKey,
    currentOption,
    effectivenessComment,
    editEffectiveness.isPending,
    form,
  ]);

  const selectedOption = useWatch({
    control: form.control,
    name: 'effectivenessStatus',
  });
  const selectedStatus = selectedOption?.value;
  const currentComment =
    useWatch({ control: form.control, name: 'effectivenessComment' }) || '';
  const displayEffectivenessStatus = selectedStatus ?? effectivenessStatus;
  const showCorrectionAlert = isEffectivenessRequiringCorrection(
    displayEffectivenessStatus,
  );

  useEffect(() => {
    if (selectedStatus === EffectivenessStatusEnum.NOT_EVALUATED) {
      form.setValue('effectivenessComment', '');
    }
  }, [selectedStatus, form]);

  const onSubmit = async (data: EffectivenessFormFields) => {
    const status = data.effectivenessStatus?.value;

    if (!status) {
      form.setError('effectivenessStatus', {
        message: 'Selecione o status da eficácia',
      });
      return;
    }

    if (
      (status === EffectivenessStatusEnum.PARTIALLY_EFFECTIVE ||
        status === EffectivenessStatusEnum.INEFFECTIVE) &&
      data.effectivenessComment.trim().length < 10
    ) {
      form.setError('effectivenessComment', {
        message:
          'Descreva o resultado da aferição com pelo menos 10 caracteres',
      });
      return;
    }

    await editEffectiveness.mutateAsync({
      companyId,
      workspaceId: actionPlan.uuid.workspaceId,
      riskDataId: actionPlan.uuid.riskDataId,
      recommendationId: actionPlan.uuid.recommendationId,
      effectivenessStatus: status,
      effectivenessComment:
        status === EffectivenessStatusEnum.NOT_EVALUATED
          ? null
          : data.effectivenessComment.trim() || null,
    });
  };

  const effectivenessDate = actionPlan.effectiveness?.date;
  const formattedDate =
    effectivenessDate && !Number.isNaN(new Date(effectivenessDate).getTime())
      ? dateUtils(effectivenessDate).format('DD/MM/YYYY HH:mm')
      : null;

  const evaluatedBy = actionPlan.effectiveness?.evaluatedBy;
  const executionStatusLabel =
    ActionPlanStatusTypeTranslate[executionStatus] ?? executionStatus;

  return (
    <Box mt={8} mb={12}>
      <SText
        data-detail-heading
        color="text.primary"
        fontSize={15}
        fontWeight={700}
      >
        Verificação de eficácia
      </SText>
      <SDivider data-detail-heading sx={{ mt: 3, mb: 6 }} />
      <SText
        mb={8}
        fontSize={14}
        p={3}
        px={4}
        bgcolor={palette.schema.blueFade}
        borderRadius={1}
      >
        A conclusão indica que a ação foi executada. A eficácia indica se a
        medida funcionou após verificação.
      </SText>
      <SText mb={4} fontSize={14} color="grey.600">
        Status de execução: {executionStatusLabel}
      </SText>
      {isEditable && (
        <ActionPlanPlanningAssistant
          key={evidenceRevision}
          purpose="effectiveness"
          onOpenPlanning={onOpenPlanning}
          companyId={companyId}
          actionPlan={actionPlan}
          disabled={editEffectiveness.isPending}
          current={{
            monitoringMethod: actionPlan.planning.monitoringMethod || '',
            resultCriteria: actionPlan.planning.resultCriteria || '',
            effectivenessStatus: selectedStatus,
            effectivenessComment: currentComment,
          }}
          onApply={(value) => {
            const option = options.find(
              (item) => item.value === value.effectivenessStatus,
            );
            if (
              !option ||
              option.value === EffectivenessStatusEnum.NOT_EVALUATED
            )
              return;
            form.setValue('effectivenessStatus', option, { shouldDirty: true });
            if (value.effectivenessComment)
              form.setValue(
                'effectivenessComment',
                value.effectivenessComment,
                { shouldDirty: true },
              );
          }}
        />
      )}
      <SForm form={form}>
        <SFormSection>
          <SFormRow>
            <ActionPlanFieldGuidance
              label="Status da eficácia"
              help="Registre o resultado da verificação da medida após sua execução. As opções disponíveis acompanham o status de execução. O preenchimento do planejamento não habilita este campo."
              blockedReason={
                !isEditable
                  ? 'Disponível quando a execução estiver Concluída ou Cancelada. Status atual: ' +
                    executionStatusLabel +
                    '.'
                  : undefined
              }
            >
              <SSearchSelectForm
                boxProps={{ flex: 1 }}
                label="Status da eficácia"
                name="effectivenessStatus"
                options={options}
                disabled={!isEditable}
                getOptionLabel={(option) => option?.label ?? ''}
                getOptionValue={(option) => option?.value ?? ''}
              />
            </ActionPlanFieldGuidance>
          </SFormRow>
          <SFormRow>
            <ActionPlanFieldGuidance
              label="Resultado/comentário da aferição"
              help="Descreva o que foi verificado, as evidências e o resultado observado. Para Parcialmente eficaz ou Ineficaz, informe pelo menos 10 caracteres."
              blockedReason={
                !isEditable
                  ? 'Conclua ou cancele a execução para registrar a aferição.'
                  : selectedStatus === EffectivenessStatusEnum.NOT_EVALUATED
                    ? 'Selecione um status de eficácia diferente de Não avaliada para preencher o resultado.'
                    : undefined
              }
            >
              <SInputMultilineForm
                label="Resultado/comentário da aferição"
                name="effectivenessComment"
                fullWidth
                disabled={
                  !isEditable ||
                  selectedStatus === EffectivenessStatusEnum.NOT_EVALUATED
                }
              />
            </ActionPlanFieldGuidance>
          </SFormRow>
        </SFormSection>
        {showCorrectionAlert && <ActionPlanMeasureCorrectionAlert />}
        {(formattedDate || evaluatedBy?.name) && (
          <Box mt={4}>
            {formattedDate && (
              <SText fontSize={14} color="grey.600" mb={2}>
                Avaliado em: {formattedDate}
              </SText>
            )}
            {evaluatedBy?.name && (
              <SText fontSize={14} color="grey.600">
                Avaliado por: {evaluatedBy.name}
              </SText>
            )}
          </Box>
        )}
        {isEditable && (
          <Box display="flex" justifyContent="flex-end" mt={4}>
            <SButton
              color="success"
              text="Salvar Eficácia"
              loading={editEffectiveness.isPending}
              onClick={form.handleSubmit(onSubmit)}
            />
          </Box>
        )}
      </SForm>
    </Box>
  );
};
