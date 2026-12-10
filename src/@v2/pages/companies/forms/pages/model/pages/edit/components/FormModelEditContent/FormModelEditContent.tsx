import type { FormDimensionSectionAssignment } from '@v2/models/form/form-indicator-hierarchy';
import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { Box } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SForm } from '@v2/components/forms/providers/SFormProvide';
import { useConfirmationModal } from '@v2/components/organisms/SModal/hooks/useConfirmationModal';
import { validateFormOptions } from '@v2/pages/companies/forms/utils/validate-form-options';
import { useMutateDeleteFormModel } from '@v2/services/forms/form/delete-form-model/hooks/useMutateDeleteFormModel';
import { useMutateEditFormModel } from '@v2/services/forms/form/edit-form-model/hooks/useMutateEditFormModel';
import { useForm } from 'react-hook-form';
import { useEffect, useRef, useState } from 'react';
import {
  IFormModelForms,
  schemaFormModelForms,
} from '../../../../schemas/form-model.schema';
import { useAppRouter } from '@v2/hooks/useAppRouter';
import { PageRoutes } from '@v2/constants/pages/routes';
import { FormTypeTranslate } from '@v2/models/form/translations/form-type.translation';
import { FormQuestionTypeEnumTranslate } from '@v2/models/form/translations/form-question-type.translation';
import { v4 } from 'uuid';
import { FormReadModel } from '@v2/models/form/models/form/form-read.model';
import { transformFormDataToApiFormat } from '../../../../helpers/transform-form-model-data';
import { FormModelInfo } from '@v2/pages/companies/forms/pages/model/components/FormModelInfo/FormModelInfo';
import { FormModelGroup } from '@v2/pages/companies/forms/pages/model/components/FormModelGroup/FormModelGroup';
import { FormQuestionsButtons } from '@v2/pages/companies/forms/components/FormQuestionsButtons/FormQuestionsButtons';
import { questionsIndicatorMapOptions } from '@v2/pages/companies/forms/components/SFormQuestionAccordion/components/SFormQuestionAccordionBody/components/QuestionOptionsManager/QuestionOptionsManager';
import { useAccess } from 'core/hooks/useAccess';
import {
  ConsultationLockedAction,
  useFormsConsultation,
} from 'core/constants/useCommercialModuleAccess';
import {
  getFormModelEditorSnapshot,
  isFormModelEditorDirty,
} from '../../../../schemas/form-model-editor-dirty';

export const FormModelEditContent = ({
  companyId,
  form,
  onDirtyChange,
}: {
  companyId: string;
  form: FormReadModel;
  onDirtyChange?: (dirty: boolean) => void;
}) => {
  const router = useAppRouter();
  const { isMaster } = useAccess();
  const formsConsultation = useFormsConsultation(companyId);

  const formHook = useForm<IFormModelForms>({
    resolver: yupResolver(schemaFormModelForms),
    defaultValues: {
      title: form.name,
      description: form.description || '',
      anonymous: form.anonymous,
      shareableLink: form.shareable_link
        ? { value: 'true', label: 'Sem identificação' }
        : { value: 'false', label: 'Com identificação' },
      type: {
        value: form.type,
        label: FormTypeTranslate[form.type],
      },
      sections: form.questionGroups.map((group) => ({
        id: v4(),
        apiId: group.id,
        title: group.name,
        description: group.description || '',
        items: group.questions.map((question) => ({
          id: v4(),
          apiId: question.id,
          content: question.details.text,
          required: question.required || false,
          type: {
            value: question.details.type,
            label: FormQuestionTypeEnumTranslate[question.details.type],
          },
          options:
            question.options?.map((option) => ({
              id: v4(),
              apiId: option.id,
              value:
                typeof option.value === 'number'
                  ? {
                      value: option.value,
                      ...questionsIndicatorMapOptions[option.value],
                    }
                  : undefined,
              label: option.text,
            })) || [],
          minValue: undefined,
          maxValue: undefined,
          risks: question.details.risks,
        })),
      })),
    },
  });

  const [dimensionNames, setDimensionNames] = useState<Record<string, string>>(
    {},
  );
  const savedDimensionNames = useRef<Record<string, string>>({});
  const canRenameDimensions =
    !!form.indicatorHierarchy && (!form.system || isMaster);
  const [draftSectionAssignments, setDraftSectionAssignments] =
    useState<FormDimensionSectionAssignment[]>();
  const [savedSectionAssignments, setSavedSectionAssignments] = useState(
    form.indicatorHierarchy?.sectionAssignments,
  );
  const sectionAssignments = draftSectionAssignments ?? savedSectionAssignments;
  const changedDimensionNames = Object.entries(dimensionNames)
    .filter(([id, name]) => savedDimensionNames.current[id] !== name)
    .map(([id, name]) => ({ id, name }));

  const editFormMutation = useMutateEditFormModel();
  const deleteFormMutation = useMutateDeleteFormModel();
  const { showConfirmation } = useConfirmationModal();
  const watchedValues = formHook.watch();
  const baselineRef = useRef(getFormModelEditorSnapshot(formHook.getValues()));
  const isFormDirty = isFormModelEditorDirty(
    watchedValues,
    baselineRef.current,
  );
  const isDirty =
    isFormDirty ||
    changedDimensionNames.length > 0 ||
    draftSectionAssignments !== undefined;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const persist = async (data: IFormModelForms) => {
    formHook.clearErrors();

    const hasValidationErrors =
      isFormDirty && validateFormOptions(data, formHook);

    if (
      hasValidationErrors ||
      changedDimensionNames.some(
        ({ name }) => !name.trim() || name.length > 160,
      )
    )
      return false;

    const apiData = transformFormDataToApiFormat(data, companyId);
    await editFormMutation.mutateAsync({
      ...(isFormDirty ? apiData : { companyId, name: form.name }),
      formId: form.id,
      ...(draftSectionAssignments !== undefined
        ? { sectionAssignments: draftSectionAssignments }
        : {}),
      ...(canRenameDimensions && changedDimensionNames.length
        ? {
            dimensionNames: changedDimensionNames.map(({ id, name }) => ({
              id,
              name: name.trim(),
            })),
          }
        : {}),
    });
    if (draftSectionAssignments !== undefined) {
      setSavedSectionAssignments(draftSectionAssignments);
      setDraftSectionAssignments(undefined);
    }
    savedDimensionNames.current = { ...dimensionNames };
    baselineRef.current = getFormModelEditorSnapshot(formHook.getValues());
    return true;
  };

  const onSubmitStay = formHook.handleSubmit(async (data) => {
    await persist(data);
  });

  const onSubmitExit = formHook.handleSubmit(async (data) => {
    const saved = await persist(data);
    if (!saved) return;
    router.push(
      PageRoutes.FORMS.FORMS_MODEL.LIST +
        (router.params.tabWorkspaceId
          ? `?tabWorkspaceId=${encodeURIComponent(router.params.tabWorkspaceId)}`
          : ''),
      {
        pathParams: { companyId },
      },
    );
  });

  const onCancel = () => {
    router.push(
      PageRoutes.FORMS.FORMS_MODEL.LIST +
        (router.params.tabWorkspaceId
          ? `?tabWorkspaceId=${encodeURIComponent(router.params.tabWorkspaceId)}`
          : ''),
      {
        pathParams: { companyId },
      },
    );
  };

  const onDelete = async () => {
    const confirmed = await showConfirmation({
      title: 'Excluir modelo de formulário',
      message: `Tem certeza que deseja excluir o modelo "${form.name}"?`,
      confirmText: 'Excluir',
      cancelText: 'Cancelar',
      variant: 'danger',
    });

    if (!confirmed) return;

    deleteFormMutation.mutate(
      { companyId, formId: form.id },
      {
        onSuccess: () => {
          router.push(
            PageRoutes.FORMS.FORMS_MODEL.LIST +
              (router.params.tabWorkspaceId
                ? `?tabWorkspaceId=${encodeURIComponent(router.params.tabWorkspaceId)}`
                : ''),
            {
              pathParams: { companyId },
            },
          );
        },
      },
    );
  };

  return (
    <SForm form={formHook}>
      <FormModelInfo containerProps={{ mb: 16 }} isEdit={true} />
      <FormModelGroup
        companyId={companyId}
        formId={form.id}
        savedHierarchy={form.indicatorHierarchy}
        dimensionNames={dimensionNames}
        sectionAssignments={sectionAssignments}
        onChangeSectionAssignments={
          canRenameDimensions ? setDraftSectionAssignments : undefined
        }
        onRenameDimension={
          canRenameDimensions
            ? (id, name) => {
                setDimensionNames((current) => ({ ...current, [id]: name }));
              }
            : undefined
        }
        isEdit={true}
      />

      <FormQuestionsButtons
        onCancel={onCancel}
        onSubmit={onSubmitStay}
        onSubmitAndExit={onSubmitExit}
        showSaveAndExit={true}
        isDirty={isDirty}
        errors={formHook.formState.errors}
        loading={editFormMutation.isPending}
        saveLocked={formsConsultation}
      />
      {(form.system ? isMaster : form.companyId === companyId) && (
        <Box mt={4} display="flex" justifyContent="flex-end">
          <ConsultationLockedAction locked={formsConsultation}>
            <SActionButton
              onClick={onDelete}
              loading={deleteFormMutation.isPending}
              disabled={formsConsultation}
              sx={{
                minWidth: '200px',
                color: 'error.main',
                borderColor: 'error.main',
                '&:hover': { color: 'error.main', borderColor: 'error.main' },
              }}
            >
              {deleteFormMutation.isPending ? 'Excluindo...' : 'Excluir modelo'}
            </SActionButton>
          </ConsultationLockedAction>
        </Box>
      )}
    </SForm>
  );
};
