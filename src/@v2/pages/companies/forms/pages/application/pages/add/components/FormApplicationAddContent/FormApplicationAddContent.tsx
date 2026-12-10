import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { useFormsConsultation } from 'core/constants/useCommercialModuleAccess';
import {
  defaultCampaignBannerTexts,
  isOrganizationalClimateForm,
} from '../../../view/components/FormApplicationView/components/FormCampaignBanner/campaignBannerContent';
import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { ContinueCampaign } from '@v2/pages/companies/forms/pages/application/components/CampaignCycles/ContinueCampaign';
import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { SFormSection } from '@v2/components/forms/components/SFormSection/SFormSection';
import { SForm } from '@v2/components/forms/providers/SFormProvide';
import { FORM_TAB_ENUM, PageRoutes } from '@v2/constants/pages/routes';
import { useAppRouter } from '@v2/hooks/useAppRouter';
import { FormIdentifierTypeEnum } from '@v2/models/form/enums/form-identifier-type.enum';
import { FormTypeEnum } from '@v2/models/form/enums/form-type.enum';
import { FormQuestionsButtons } from '@v2/pages/companies/forms/components/FormQuestionsButtons/FormQuestionsButtons';
import { FormApplicationQuestionSection } from '../../../../components/FormApplicationForms/components/FormApplicationQuestionSection';
import { useMutateAddFormApplication } from '@v2/services/forms/form-application/add-form-application/hooks/useMutateAddFormApplication';
import {
  FormPreliminaryLibraryBlockDetailApi,
  FormPreliminaryLibraryQuestionListItemApi,
} from '@v2/services/forms/form-preliminary-library/types/form-preliminary-library-api.types';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { AddLibraryBlockDialog } from '../../../../components/AddLibraryBlockDialog/AddLibraryBlockDialog';
import { AddLibraryQuestionDialog } from '../../../../components/AddLibraryQuestionDialog/AddLibraryQuestionDialog';
import { getInsertIndexForLibraryQuestion } from '../../../../helpers/get-insert-index-for-library-question';
import { mapLibraryBlockToFormIdentifierItems } from '../../../../helpers/map-library-block-to-form-identifier-items';
import { mapLibraryQuestionToFormIdentifierItem } from '../../../../helpers/map-library-question-to-form-identifier-item';
import { FormFormApplication } from '../../../../components/FormApplicationForms/components/FormFormApplication';
import { getFormIdentifierTypeList } from '../../../../components/FormApplicationForms/constants/form-Identifier-type.map';
import { transformFormApplicationDataToApiFormat } from '../../../../helpers/transform-form-application-data';
import {
  formApplicationFormInitialValues,
  getFormApplicationInitialValues,
  getFormApplicationInitialValuesRisk,
  IFormApplicationFormFields,
  resolveFormApplicationScopeType,
  schemaFormApplicationForm,
} from '../../../../schema/form-application.schema';
import { FormApplicationScopeTypeEnum } from '@v2/models/form/enums/form-application-scope-type.enum';

const IndependentFormApplicationAddContent = ({
  companyId,
}: {
  companyId: string;
}) => {
  const router = useAppRouter();
  const formsConsultation = useFormsConsultation(companyId);
  const form = useForm<IFormApplicationFormFields>({
    resolver: yupResolver(schemaFormApplicationForm),
    defaultValues: formApplicationFormInitialValues,
  });

  const formModel = useWatch({ name: 'form', control: form.control });
  const { data: company } = useQueryCompany(companyId);
  const companyName = company.fantasy || company.name || 'empresa';
  const previousBannerDefaults = useRef<Record<string, string> | null>(null);

  useEffect(() => {
    if (
      formModel?.type !== FormTypeEnum.PSYCHOSOCIAL &&
      !isOrganizationalClimateForm(formModel?.name)
    )
      return;
    const defaults = defaultCampaignBannerTexts(
      {
        name: formModel.name || '',
        description: '',
        form: { name: formModel.name },
      },
      companyName,
    );
    const next = {
      bannerIntroText: defaults.intro,
      bannerWhyText: defaults.why,
      bannerContactText: defaults.contact,
    };
    for (const field of Object.keys(next) as (keyof typeof next)[]) {
      const current = form.getValues(field);
      const previous = previousBannerDefaults.current;
      // Update generated suggestions when the company name arrives, preserving edits.
      if (previous ? current === previous[field] : !current) {
        form.setValue(field, next[field]);
      }
    }
    previousBannerDefaults.current = next;
  }, [companyName, formModel?.type, formModel?.name, form]);

  const [libraryDialogOpen, setLibraryDialogOpen] = useState(false);
  const [libraryBlockDialogOpen, setLibraryBlockDialogOpen] = useState(false);

  const addFormMutation = useMutateAddFormApplication();

  const handlePickLibraryQuestion = useCallback(
    (libraryQuestion: FormPreliminaryLibraryQuestionListItemApi) => {
      const mapped = mapLibraryQuestionToFormIdentifierItem(libraryQuestion);
      const items = form.getValues('sections.0.items') ?? [];
      const insertAt = getInsertIndexForLibraryQuestion(items, formModel?.type);
      const next = [...items];
      next.splice(insertAt, 0, mapped);
      form.setValue('sections.0.items', next);
      setLibraryDialogOpen(false);
    },
    [form, formModel?.type],
  );

  const handlePickLibraryBlock = useCallback(
    (block: FormPreliminaryLibraryBlockDetailApi) => {
      const mappedItems = mapLibraryBlockToFormIdentifierItems(block);
      const items = form.getValues('sections.0.items') ?? [];
      const insertAt = getInsertIndexForLibraryQuestion(items, formModel?.type);
      const next = [...items];
      next.splice(insertAt, 0, ...mappedItems);
      form.setValue('sections.0.items', next);
      setLibraryBlockDialogOpen(false);
    },
    [form, formModel?.type],
  );

  const onSubmit = async (data: IFormApplicationFormFields) => {
    form.clearErrors();

    if (data.sections.length === 0) {
      form.setError('sections', {
        message: 'Não há seções para aplicar o questionário',
      });
      return;
    }

    const identifier = transformFormApplicationDataToApiFormat(data);

    const resolvedScopeType = resolveFormApplicationScopeType(data.scopeType);
    const isBusinessGroupScope =
      resolvedScopeType ===
      FormApplicationScopeTypeEnum.BUSINESS_GROUP_COMPANIES;

    await addFormMutation.mutateAsync({
      companyId,
      name: data.name,
      description: data.description,
      participationGoal: data.participationGoal,
      estimatedParticipants: data.estimatedParticipants,
      bannerIntroText: data.bannerIntroText?.trim() || '',
      bannerWhyText: data.bannerWhyText?.trim() || '',
      bannerContactText: data.bannerContactText?.trim() || '',
      formId: data.form.id,
      hierarchyIds: [],
      shareableLink: data.shareableLink.value === 'true',
      anonymous: data.anonymous,
      scopeType: resolvedScopeType,
      companyGroupId: isBusinessGroupScope ? data.companyGroup?.id : undefined,
      companyIds: isBusinessGroupScope
        ? data.companyIds.map((company) => company.id)
        : [],
      workspaceIds: isBusinessGroupScope
        ? []
        : data.workspaceIds.map((workspace) => workspace.id),
      identifier,
    });

    router.push(PageRoutes.FORMS.FORMS_APPLICATION.LIST, {
      pathParams: { companyId, formTab: FORM_TAB_ENUM.APPLIED },
    });
  };

  const handleSubmit = form.handleSubmit(onSubmit);

  const onCancel = () => {
    router.push(PageRoutes.FORMS.FORMS_APPLICATION.LIST, {
      pathParams: { companyId, formTab: FORM_TAB_ENUM.APPLIED },
    });
  };

  useEffect(() => {
    if (formModel?.type === FormTypeEnum.PSYCHOSOCIAL) {
      form.setValue('sections', [
        getFormApplicationInitialValuesRisk({
          disabledEdition: true,
          disableDuplication: true,
          required: true,
          type: FormIdentifierTypeEnum.SECTOR,
          content: 'Qual setor da empresa você faz parte?',
          description: `<p>
        Formulário de caracterização de riscos psicossociais no ambiente de
        trabalho.
      </p>
      <p>
        <strong>Instruções:</strong>
      </p>
      <ul>
        <li>
          <p>
            Sua participação é <strong>anônima</strong> e seus dados não serão
            compartilhados individualmente.
          </p>
        </li>
        <li>
          <p>
            As informações coletadas serão utilizadas exclusivamente para
            identificar e compreender riscos psicossociais.
          </p>
        </li>
        <li>
          <p>
            Os resultados apoiarão ações de melhoria voltadas à saúde, segurança
            e bem-estar no ambiente de trabalho.
          </p>
        </li>
        <li>
          <p>
            Responda com sinceridade para podermos promover um ambiente mais
            seguro e saudável.
          </p>
        </li>
      </ul>
      <p>
        Para esta seção de perguntas gerais, informamos que somente o campo
        “Setor” é requerido — e já foi configurado para agrupar equipes com
        número mínimo de pessoas, preservando o anonimato. As demais questões
        são opcionais: se você entender que alguma resposta (por exemplo, uma
        faixa etária rara no seu setor) pode, direta ou indiretamente, indicar a
        sua identidade, fique à vontade para não responder. As informações serão
        analisadas coletivamente, visando orientar melhor as ações de prevenção
        e controle.
      </p>`,
        }),
      ]);
    }

    if (formModel?.type === FormTypeEnum.NORMAL) {
      form.setValue('sections', [
        getFormApplicationInitialValuesRisk({
          type: FormIdentifierTypeEnum.CUSTOM,
        }),
      ]);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formModel]);

  const questionsTypeOptions = getFormIdentifierTypeList(formModel?.type);

  return (
    <SForm form={form}>
      <SFormSection mb={8}>
        <FormFormApplication companyId={companyId} />
      </SFormSection>

      {!!formModel?.id && (
        <FormApplicationQuestionSection
          questionTypeOptions={questionsTypeOptions}
          sectionIndex={0}
          sectionNumber={1}
          isMinimized={false}
          hideInputTitle={true}
          companyId={companyId}
          title={() => 'Dados Gerais'}
          descriptionPlaceholder="Instruções do questionário (opcional)"
          initialValues={getFormApplicationInitialValues({})}
          onAddFromLibrary={() => setLibraryDialogOpen(true)}
          onAddBlockFromLibrary={() => setLibraryBlockDialogOpen(true)}
        />
      )}

      <AddLibraryQuestionDialog
        open={libraryDialogOpen}
        onClose={() => setLibraryDialogOpen(false)}
        companyId={companyId}
        onPick={handlePickLibraryQuestion}
      />

      <AddLibraryBlockDialog
        open={libraryBlockDialogOpen}
        onClose={() => setLibraryBlockDialogOpen(false)}
        companyId={companyId}
        onPick={handlePickLibraryBlock}
      />

      <FormQuestionsButtons
        onSubmit={handleSubmit}
        onCancel={onCancel}
        errors={form.formState.errors}
        loading={addFormMutation.isPending}
        saveLocked={formsConsultation}
      />
    </SForm>
  );
};

export const FormApplicationAddContent = ({
  companyId,
}: {
  companyId: string;
}) => {
  const [mode, setMode] = useState('independent');
  return (
    <Box>
      <ToggleButtonGroup
        exclusive
        value={mode}
        onChange={(_, value) => value && setMode(value)}
        aria-label="Tipo de criação da pesquisa"
        sx={{
          mb: '20px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          '& .MuiToggleButtonGroup-grouped': {
            m: 0,
            px: 8,
            py: 4,
            flex: { xs: '1 1 100%', sm: '0 1 auto' },
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '999px !important',
            textTransform: 'none',
            color: 'text.primary',
            backgroundColor: 'background.paper',
            '&:hover': { backgroundColor: 'action.hover' },
            '&.Mui-selected': {
              color: 'primary.identityOn',
              backgroundColor: 'primary.identityBackground',
              borderColor: 'primary.border',
              '&:hover': {
                backgroundColor: 'primary.identityBackgroundHover',
              },
            },
            '&.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: 2,
            },
          },
        }}
      >
        <ToggleButton value="independent">
          Nova pesquisa independente
        </ToggleButton>
        <ToggleButton value="cycle">
          Novo ciclo de pesquisa existente
        </ToggleButton>
      </ToggleButtonGroup>
      {mode === 'cycle' ? (
        <ContinueCampaign companyId={companyId} />
      ) : (
        <IndependentFormApplicationAddContent companyId={companyId} />
      )}
    </Box>
  );
};
