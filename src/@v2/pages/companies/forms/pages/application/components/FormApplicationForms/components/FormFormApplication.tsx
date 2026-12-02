import { isOrganizationalClimateForm } from '../../../pages/view/components/FormApplicationView/components/FormCampaignBanner/campaignBannerContent';
import { Typography } from '@mui/material';
import { SInputForm } from '@v2/components/forms/controlled/SInputForm/SInputForm';
import { SInputMultilineForm } from '@v2/components/forms/controlled/SInputMultilineForm/SInputMultilineForm';
import { SInputMarkdownForm } from '@v2/components/forms/controlled/SInputMarkdownForm/SInputMarkdownForm';
import { SInputNumberLimitedForm } from '@v2/components/forms/controlled/SInputNumberLimitedForm';
import { InputFormModelSelectForm } from '../inputs/InputFormModelSelect/InputFormModelSelectForm';
import { InputWorkspaceSelectMultipleForm } from '../inputs/InputWorkspaceSelect/InputWorkspaceSelectMultipleForm';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SSwitchForm } from '@v2/components/forms/controlled/SSwitchForm/SSwitchForm';
import { SPaper } from '@v2/components/atoms/SPaper/SPaper';
import { SRadioForm } from '@v2/components/forms/controlled/SRadioForm/SRadioForm';
import { SText } from '@v2/components/atoms/SText/SText';
import { useEffect } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import {
  FORM_APPLICATION_SCOPE_TYPE_OPTIONS,
  IFormApplicationFormFields,
  resolveFormApplicationScopeType,
} from '../../../schema/form-application.schema';
import { FormTypeEnum } from '@v2/models/form/enums/form-type.enum';
import { FormApplicationScopeTypeEnum } from '@v2/models/form/enums/form-application-scope-type.enum';
import { InputCompanyGroupSelectForm } from '../inputs/InputCompanyGroupSelect/InputCompanyGroupSelectForm';
import { InputCompanyGroupCompaniesSelectMultipleForm } from '../inputs/InputCompanyGroupCompaniesSelect/InputCompanyGroupCompaniesSelectMultipleForm';

type Props = {
  companyId: string;
  disabled?: boolean;
};

export const FormFormApplication = ({ companyId, disabled }: Props) => {
  const form = useFormContext<IFormApplicationFormFields>();

  const formModel = useWatch({
    name: 'form',
    control: form.control,
  });

  const shareableLink = useWatch({
    name: 'shareableLink',
    control: form.control,
  });

  const scopeType = useWatch({
    name: 'scopeType',
    control: form.control,
  });

  const resolvedScopeType = resolveFormApplicationScopeType(scopeType);

  const isBusinessGroupScope =
    resolvedScopeType === FormApplicationScopeTypeEnum.BUSINESS_GROUP_COMPANIES;

  const hasBannerTexts =
    formModel?.type === FormTypeEnum.PSYCHOSOCIAL ||
    isOrganizationalClimateForm(formModel?.name);

  useEffect(() => {
    if (resolvedScopeType === FormApplicationScopeTypeEnum.COMPANY_WORKSPACES) {
      form.setValue('companyGroup', null);
      form.setValue('companyIds', []);
      return;
    }

    form.setValue('workspaceIds', []);
  }, [form, resolvedScopeType]);

  return (
    <>
      <SInputForm
        label="Nome para identificação"
        labelShrink="Nome"
        placeholder="nome para identificação"
        fullWidth
        name="name"
      />
      <InputFormModelSelectForm
        companyId={companyId}
        name="form"
        disabled={disabled}
        onSelectValue={(value) => {
          if (!value) return;

          form.setValue('anonymous', value.anonymous);
        }}
      />
      <SPaper shadow={false} sx={{ p: 8, borderRadius: '24px' }}>
        <SRadioForm
          disabled={disabled}
          label="Aplicação para"
          name="scopeType"
          options={[...FORM_APPLICATION_SCOPE_TYPE_OPTIONS]}
          getOptionLabel={(option) => option.label}
          getOptionValue={(option) => option.value}
        />
      </SPaper>
      {isBusinessGroupScope ? (
        <>
          <InputCompanyGroupSelectForm companyId={companyId} />
          <InputCompanyGroupCompaniesSelectMultipleForm companyId={companyId} />
        </>
      ) : (
        <InputWorkspaceSelectMultipleForm
          companyId={companyId}
          name="workspaceIds"
        />
      )}
      {shareableLink?.value === 'true' && (
        <SInputNumberLimitedForm
          label="Estimativa de participantes"
          placeholder="Ex.: 1780"
          fullWidth
          name="estimatedParticipants"
          min={1}
          max={2147483647}
          helperText="Público previsto desta campanha. Usado para calcular a meta e a taxa geral de respostas, independentemente do cadastro de empregados."
        />
      )}
      <SInputNumberLimitedForm
        label="Meta de Participação (%)"
        placeholder="Ex: 50"
        fullWidth
        name="participationGoal"
        min={0}
        max={100}
        helperText="Defina a meta de participação em porcentagem (1-100%)"
      />
      <SInputMultilineForm
        label="Descrição"
        placeholder="descrição"
        fullWidth
        name="description"
      />
      {Boolean(formModel?.id) && (
        <>
          <SPaper shadow={false} sx={{ p: 8, borderRadius: '24px' }}>
            <SRadioForm
              disabled={disabled}
              label="Forma de acesso"
              name="shareableLink"
              options={[
                {
                  value: 'false',
                  label: 'Com identificação',
                  description:
                    'Divulgue um único link ou QR Code para todos. Antes de responder, o funcionário se identifica na tela de acesso. Também é possível enviar um link individual por funcionário (e-mail e WhatsApp), que abre diretamente o questionário, sem necessidade de se identificar na tela de acesso.',
                },
                {
                  value: 'true',
                  label: 'Sem identificação',
                  description: (
                    <>
                      Divulgue um único link ou QR Code para todos. O
                      participante acessa o formulário diretamente, sem precisar
                      se identificar na tela de acesso. É obrigatório selecionar
                      o setor ao qual pertence entre os setores da empresa
                      cadastrados no sistema. Essa escolha é o único vínculo
                      informado pelo participante com a estrutura da empresa e
                      permite agrupar e calcular os resultados por setor.
                      <Typography
                        component="strong"
                        display="block"
                        fontSize="inherit"
                        fontWeight={700}
                        color="text.primary"
                        sx={{ mt: 3 }}
                      >
                        <Typography
                          component="span"
                          fontSize="inherit"
                          fontWeight="inherit"
                          sx={{
                            color: (theme) =>
                              theme.palette.mode === 'dark'
                                ? 'warning.light'
                                : 'error.dark',
                          }}
                        >
                          Atenção:
                        </Typography>{' '}
                        qualquer pessoa com acesso ao link ou QR Code poderá
                        responder, e o sistema não consegue garantir que ela
                        pertença ao público-alvo da empresa.
                      </Typography>
                    </>
                  ),
                },
              ]}
              getOptionLabel={(option) => option.label}
              getOptionDescription={(option) => option.description}
              getOptionValue={(option) => option.value}
            />
            <SText color="text.secondary" fontSize={13} mt={3}>
              A identificação no acesso é diferente do anonimato das respostas,
              que segue a configuração do modelo selecionado.
            </SText>
          </SPaper>
          <SFlex>
            <SSwitchForm label="Anônimo" name="anonymous" disabled />
          </SFlex>
        </>
      )}
      {hasBannerTexts && (
        <SPaper shadow={false} sx={{ p: 8, borderRadius: '24px', mt: 4 }}>
          <SText color="text.primary" fontSize={16} fontWeight={600} mb={6}>
            Textos do Banner de Campanha
          </SText>
          <SText color="text.secondary" fontSize={13} mb={6}>
            Os textos padrão já estão sugeridos abaixo. Edite se quiser
            personalizar o banner. Campos deixados em branco usam o texto padrão
            do sistema.
          </SText>
          <SFlex direction="column" gap={6}>
            <SInputMarkdownForm
              label="Texto introdutório"
              placeholder="Texto exibido abaixo de 'Participe da Pesquisa'. Deixe em branco para usar o padrão."
              fullWidth
              name="bannerIntroText"
            />
            <SInputMarkdownForm
              label="Por que participar?"
              placeholder="Texto do bloco 'Por que participar?'. Deixe em branco para usar o padrão."
              fullWidth
              name="bannerWhyText"
            />
            <SInputMarkdownForm
              label="Dúvidas / Contato"
              placeholder="Texto do bloco 'Dúvidas?'. Deixe em branco para usar o padrão."
              fullWidth
              name="bannerContactText"
            />
          </SFlex>
        </SPaper>
      )}
    </>
  );
};
