import { CompanySettingsSection } from '../CompanySettingsSection';
import React from 'react';

import { Box, Button, styled } from '@mui/material';
import { SDeleteIcon } from 'assets/icons/SDeleteIcon';
import SFlex from 'components/atoms/SFlex';
import SIconButton from 'components/atoms/SIconButton';
import { SSwitch } from 'components/atoms/SSwitch';
import SText from 'components/atoms/SText';
import { InputForm } from 'components/molecules/form/input';
import { RadioFormText } from 'components/molecules/form/radio-text';
import { CompanyModalButtons as SModalButtons } from '../CompanyModalButtons';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import AnimatedStep from 'components/organisms/main/Wizard/components/AnimatedStep/AnimatedStep';

import { IUseAddCompany } from '../../hooks/useEditCompany';
import { ColorHexInputForm } from './ColorHexInputForm';
import { useCompanyEdit } from './hooks/useCompanyThirdEdit';

const StyledImage = styled('img')`
  height: 150px;
  max-width: 100%;
  width: min(240px, 100%);
  border: 2px solid ${({ theme }) => theme.palette.divider};
  background-color: transparent;
  box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);
  margin-bottom: 8px;
  border-radius: 20px;
  object-fit: contain;
  cursor: pointer;

  &:hover {
    opacity: 0.8;
  }
  &:active {
    opacity: 0.5;
  }
`;

export const FourthModalCompanyStep = (props: IUseAddCompany) => {
  const {
    control,
    onSubmit,
    loading,
    onCloseUnsaved,
    handleApplyInstitutionalPreset,
    handleAddPhoto,
    handleAddCustomLogo,
    handleAddLightLogo,
    handleAddDarkLogo,
    handleRemovePhoto,
    handleRemoveCustomLogo,
    handleRemoveLightLogo,
    handleRemoveDarkLogo,
    previousStep,
    setValue,
  } = useCompanyEdit(props);
  const { companyData, setCompanyData, isEdit } = props;

  const buttons = [
    {
      variant: 'outlined',
      text: 'Voltar',
      arrowBack: true,
      onClick: () => previousStep(),
    },
    {
      text: isEdit ? 'Salvar' : 'Proximo',
      arrowNext: !isEdit,
      variant: 'contained',
      onClick: () => onSubmit(),
    },
  ] as IModalButton[];

  return (
    <>
      <AnimatedStep>
        <CompanySettingsSection
          title="Logo da empresa"
          description="Imagem de identificação da empresa nos documentos e cadastros."
        >
          <SFlex gap={8} direction="column">
            <SFlex align="center" gap={4}>
              <StyledImage
                alt={companyData.name}
                src={companyData.logoUrl || '/images/placeholder-image.png'}
                onClick={handleAddPhoto}
              />
              {companyData.logoUrl && (
                <SIconButton
                  tooltip="Remover logo"
                  onClick={handleRemovePhoto}
                  size="small"
                >
                  <SDeleteIcon />
                </SIconButton>
              )}
            </SFlex>
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Funcionamento e observações"
          description="Horário de trabalho e informações complementares sobre a empresa."
        >
          <SFlex gap={8} direction="column">
            <InputForm
              setValue={setValue}
              defaultValue={companyData.operationTime}
              label="Horário de Trabalho"
              control={control}
              labelPosition="center"
              sx={{ minWidth: ['100%', 600] }}
              placeholder={'horário de funcionamento da empresa...'}
              name="operationTime"
              helperText="Exemplo: De segunda a sexta-feira, das 08:00 às 12:00 e das 13:00 às 17:24 (42 horas semanais)."
              size="small"
            />

            <InputForm
              setValue={setValue}
              multiline
              defaultValue={companyData.description}
              minRows={2}
              maxRows={4}
              labelPosition="center"
              label="Observação"
              control={control}
              sx={{ minWidth: ['100%', 600] }}
              placeholder={'observação opcional sobre a empresa...'}
              textActions
              name="description"
              size="small"
            />
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Informações institucionais"
          description="Missão, visão e valores que orientam a empresa."
        >
          <SFlex gap={8} direction="column">
            <SFlex
              align="center"
              justify="flex-end"
              flexWrap="wrap"
              gap={2}
              mt={2}
              mb={-1}
            >
              <Button
                type="button"
                size="small"
                variant="text"
                onClick={handleApplyInstitutionalPreset}
                sx={{ textTransform: 'none', px: 1, minWidth: 0 }}
              >
                Usar sugestão do SimpleSST
              </Button>
            </SFlex>
            <InputForm
              setValue={setValue}
              multiline
              defaultValue={companyData.mission || ''}
              minRows={3}
              maxRows={8}
              labelPosition="center"
              label="Missão"
              control={control}
              sx={{ minWidth: ['100%', 600] }}
              placeholder={'missão da empresa...'}
              name="mission"
              size="small"
            />
            <InputForm
              setValue={setValue}
              multiline
              defaultValue={companyData.vision || ''}
              minRows={3}
              maxRows={8}
              labelPosition="center"
              label="Visão"
              control={control}
              sx={{ minWidth: ['100%', 600] }}
              placeholder={'visão da empresa...'}
              name="vision"
              size="small"
            />
            <InputForm
              setValue={setValue}
              multiline
              defaultValue={companyData.values || ''}
              minRows={3}
              maxRows={8}
              labelPosition="center"
              label="Valores"
              control={control}
              sx={{ minWidth: ['100%', 600] }}
              placeholder={'valores da empresa...'}
              name="values"
              size="small"
            />
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Identidade visual"
          description="Personalização do tema, nome, cores e logos da interface."
        >
          <SFlex gap={8} direction="column">
            <Box>
              <SSwitch
                onChange={() => {
                  setCompanyData((oldData) => ({
                    ...oldData,
                    metadata: {
                      ...oldData.metadata,
                      visualIdentityEnabled:
                        !oldData.metadata?.visualIdentityEnabled,
                    },
                  }));
                }}
                checked={!!companyData.metadata?.visualIdentityEnabled}
                label="Ativado"
                sx={{ mr: 4 }}
                color="text.light"
              />
            </Box>

            <RadioFormText
              inputProps={{
                itemProps: { sx: { borderRadius: '999px', boxShadow: 'none' } },
              }}
              type="radio"
              setValue={setValue}
              control={control}
              label="Tema da interface"
              defaultValue={
                companyData.metadata?.interfaceTheme === 'dark'
                  ? 'dark'
                  : 'light'
              }
              onChange={(e) =>
                setCompanyData((oldData) => ({
                  ...oldData,
                  metadata: {
                    ...oldData.metadata,
                    interfaceTheme: (e as any).target.value,
                  },
                }))
              }
              options={[
                { content: 'Claro', value: 'light' },
                { content: 'Escuro', value: 'dark' },
              ]}
              name="metadata.interfaceTheme"
              columns={2}
              sx={{ maxWidth: 600 }}
            />

            <InputForm
              setValue={setValue}
              defaultValue={companyData.metadata?.shortName}
              label="Nome Encurtado"
              control={control}
              labelPosition="center"
              sx={{ minWidth: ['100%', 600] }}
              placeholder={'Nome curto da empresa para personalização...'}
              name="metadata.shortName"
              helperText="Nome curto que será usado para personalizar a interface do sistema"
              size="small"
            />

            <ColorHexInputForm
              setValue={setValue}
              defaultValue={companyData.metadata?.primaryColor}
              label="Cor Principal"
              control={control}
              name="metadata.primaryColor"
              helperText="Cor principal que será usada na identidade visual do sistema"
            />

            <ColorHexInputForm
              setValue={setValue}
              defaultValue={companyData.metadata?.lowContrastColor}
              label="Cor alternativa para baixo contraste"
              control={control}
              allowEmpty
              name="metadata.lowContrastColor"
              helperText="Opcional. Usada nos destaques quando a cor principal não contrasta com o fundo. Se ficar vazia ou também tiver pouco contraste, o sistema ajustará o tom automaticamente."
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  md: 'repeat(3, minmax(0, 1fr))',
                },
                gap: 8,
                alignItems: 'start',
              }}
            >
              <SFlex direction="column" gap={4} minWidth={0}>
                <SText color="text.label" fontSize={14} mb={0} mt={0}>
                  Logo padrão da interface
                </SText>
                <SFlex align="center" gap={4}>
                  <StyledImage
                    alt="Logo padrão da interface"
                    src={
                      companyData.metadata?.customLogoUrl ||
                      '/images/placeholder-image.png'
                    }
                    onClick={handleAddCustomLogo}
                  />
                  {companyData.metadata?.customLogoUrl && (
                    <SIconButton
                      tooltip="Remover logo padrão"
                      onClick={handleRemoveCustomLogo}
                      size="small"
                    >
                      <SDeleteIcon />
                    </SIconButton>
                  )}
                </SFlex>
                <SText color="text.light" fontSize={12} mt={-2}>
                  Fallback quando o modo Claro ou Escuro não tiver logo própria.
                  PNG com transparência.
                </SText>
              </SFlex>
              <SFlex direction="column" gap={4} minWidth={0}>
                <SText color="text.label" fontSize={14} mb={0} mt={0}>
                  Logo para modo Claro
                </SText>
                <SFlex align="center" gap={4}>
                  <StyledImage
                    alt="Logo modo claro"
                    src={
                      companyData.metadata?.logoLightUrl ||
                      '/images/placeholder-image.png'
                    }
                    onClick={handleAddLightLogo}
                  />
                  {companyData.metadata?.logoLightUrl && (
                    <SIconButton
                      tooltip="Remover logo do modo claro"
                      onClick={handleRemoveLightLogo}
                      size="small"
                    >
                      <SDeleteIcon />
                    </SIconButton>
                  )}
                </SFlex>
              </SFlex>
              <SFlex direction="column" gap={4} minWidth={0}>
                <SText color="text.label" fontSize={14} mb={0} mt={0}>
                  Logo para modo Escuro
                </SText>
                <SFlex align="center" gap={4}>
                  <StyledImage
                    alt="Logo modo escuro"
                    src={
                      companyData.metadata?.logoDarkUrl ||
                      '/images/placeholder-image.png'
                    }
                    onClick={handleAddDarkLogo}
                  />
                  {companyData.metadata?.logoDarkUrl && (
                    <SIconButton
                      tooltip="Remover logo do modo escuro"
                      onClick={handleRemoveDarkLogo}
                      size="small"
                    >
                      <SDeleteIcon />
                    </SIconButton>
                  )}
                </SFlex>
              </SFlex>
            </Box>
            <ColorHexInputForm
              setValue={setValue}
              defaultValue={
                companyData.metadata?.sidebarBackgroundColor || '#1A202C'
              }
              label="Cor de Fundo da Sidebar"
              control={control}
              name="metadata.sidebarBackgroundColor"
              helperText="Cor de fundo da sidebar"
            />
          </SFlex>
        </CompanySettingsSection>
      </AnimatedStep>
      <SModalButtons
        loading={loading}
        onClose={onCloseUnsaved}
        buttons={buttons}
      />
    </>
  );
};
