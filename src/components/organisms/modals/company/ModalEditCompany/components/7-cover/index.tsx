import { CompanySettingsSection } from '../CompanySettingsSection';
import React from 'react';
import { useDropzone } from 'react-dropzone';

import { Box, styled } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { InputForm } from 'components/molecules/form/input';
import { CompanyModalButtons as SModalButtons } from '../CompanyModalButtons';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import AnimatedStep from 'components/organisms/main/Wizard/components/AnimatedStep/AnimatedStep';
import { FormProvider } from 'react-hook-form';

import { IUseAddCompany } from '../../hooks/useEditCompany';
import { useCoverEdit } from './hooks/useCoverEdit';
import { StandardCoverGenerator } from './StandardCoverGenerator';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

const DropzoneContainer = styled(Box)`
  position: relative;
  display: inline-block;
`;

const StyledImage = styled('img')<{ isDragActive?: boolean }>`
  height: 200px;
  width: min(320px, 100%);
  max-width: 100%;
  border: 2px ${({ isDragActive }) => (isDragActive ? 'dashed' : 'solid')}
    ${({ isDragActive, theme }) =>
      isDragActive ? theme.palette.primary.main : theme.palette.grey[300]};
  box-shadow: 0px 0px 10px rgba(0, 0, 0, 0.1);
  border-radius: 20px;
  object-fit: contain;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    opacity: 0.8;
    border-color: ${({ theme }) => theme.palette.grey[400]};
  }
  &:active {
    opacity: 0.5;
  }
`;

const DragOverlay = styled(Box)`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.85);
  border-radius: 20px;
  z-index: 1;
  pointer-events: none;
`;

export const CoverModalCompanyStep = (props: IUseAddCompany) => {
  const {
    form,
    onSubmit,
    loading,
    onCloseUnsaved,
    previousStep,
    handleAddBackgroundImage,
    handleFileDrop,
    backgroundImagePath,
    handlePreview,
    isPreviewLoading,
    showGenerator,
    toggleGenerator,
    generatorOpened,
    downloadCurrentCover,
    downloadingCover,
    applyGeneratedCover,
    hasGeneratedCover,
  } = useCoverEdit(props);

  const { control, setValue } = form;

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleFileDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'image/heic': ['.heic'],
    },
    maxFiles: 1,
    noClick: true,
  });

  const buttons = [
    {
      variant: 'outlined',
      text: 'Voltar',
      arrowBack: true,
      onClick: () => previousStep(),
    },
    {
      variant: 'outlined',
      text: 'Visualizar prévia',
      onClick: handlePreview,
      loading: isPreviewLoading,
    },
    {
      text: 'Salvar',
      variant: 'contained',
      onClick: () => onSubmit(),
    },
  ] as IModalButton[];

  return (
    <FormProvider {...form}>
      <AnimatedStep>
        <CompanySettingsSection
          title="Imagem de fundo da capa"
          description="Envie a imagem usada como fundo na capa dos documentos."
        >
          <SFlex gap={4} direction="column">
            <DropzoneContainer {...getRootProps()}>
              <input {...getInputProps()} />
              {isDragActive && (
                <DragOverlay>
                  <SText color="primary.main" fontWeight={600}>
                    Solte a imagem aqui
                  </SText>
                </DragOverlay>
              )}
              <StyledImage
                alt="Capa do documento"
                src={backgroundImagePath || '/images/placeholder-image.png'}
                onClick={handleAddBackgroundImage}
                isDragActive={isDragActive}
              />
            </DropzoneContainer>
            <SText color="text.secondary" fontSize={12}>
              Clique na imagem ou arraste e solte para fazer upload de uma nova
              capa
            </SText>
            {backgroundImagePath && (
              <SActionButton
                appearance="glass"
                loading={downloadingCover}
                onClick={downloadCurrentCover}
              >
                Baixar capa atual
              </SActionButton>
            )}
            <SActionButton
              appearance="glass"
              onClick={toggleGenerator}
              aria-expanded={showGenerator}
            >
              {showGenerator
                ? 'Recolher criador de capa'
                : 'Criar capa com a logomarca'}
            </SActionButton>
            {hasGeneratedCover && (
              <SText fontSize={12} color="text.secondary">
                Nova capa preparada. Clique em Salvar para aplicar à empresa.
              </SText>
            )}
            {generatorOpened && (
              <Box hidden={!showGenerator} sx={{ width: '100%' }}>
                <StandardCoverGenerator
                  companyId={props.companyData.id}
                  companyName={
                    props.companyData.name || props.companyData.fantasy || ''
                  }
                  logoUrl={props.companyData.logoUrl || undefined}
                  onApply={applyGeneratedCover}
                />
              </Box>
            )}
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Posição do Logo da Empresa"
          description="Localização e dimensões máximas da logo da empresa na capa."
        >
          <SFlex
            gap={6}
            flexWrap="wrap"
            sx={{
              '& > .MuiFormControl-root': {
                width: { xs: 'calc(50% - 6px)', sm: 120 },
                minWidth: 0,
              },
            }}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="X"
              control={control}
              name="logoX"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Y"
              control={control}
              name="logoY"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Largura Máx"
              control={control}
              name="maxLogoWidth"
              type="number"
              size="small"
              sx={{ width: 120 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Altura Máx"
              control={control}
              name="maxLogoHeight"
              type="number"
              size="small"
              sx={{ width: 120 }}
            />
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Posição do Logo do Estabelecimento"
          description="Localização e dimensões máximas da logo do estabelecimento."
        >
          <SFlex
            gap={6}
            flexWrap="wrap"
            sx={{
              '& > .MuiFormControl-root': {
                width: { xs: 'calc(50% - 6px)', sm: 120 },
                minWidth: 0,
              },
            }}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="X"
              control={control}
              name="establishmentLogoX"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Y"
              control={control}
              name="establishmentLogoY"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Largura Máx"
              control={control}
              name="maxEstablishmentLogoWidth"
              type="number"
              size="small"
              sx={{ width: 120 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Altura Máx"
              control={control}
              name="maxEstablishmentLogoHeight"
              type="number"
              size="small"
              sx={{ width: 120 }}
            />
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Posição do Título"
          description="Localização, área de texto, tamanho e cor do título do documento."
        >
          <SFlex
            gap={6}
            flexWrap="wrap"
            sx={{
              '& > .MuiFormControl-root': {
                width: { xs: 'calc(50% - 6px)', sm: 120 },
                minWidth: 0,
              },
            }}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="X"
              control={control}
              name="titleX"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Y"
              control={control}
              name="titleY"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Box X"
              control={control}
              name="titleBoxX"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Box Y"
              control={control}
              name="titleBoxY"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Tamanho"
              control={control}
              name="titleSize"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Cor"
              control={control}
              name="titleColor"
              size="small"
              sx={{ width: 120 }}
            />
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Posição da Versão"
          description="Localização, área de texto, tamanho e cor da versão do documento."
        >
          <SFlex
            gap={6}
            flexWrap="wrap"
            sx={{
              '& > .MuiFormControl-root': {
                width: { xs: 'calc(50% - 6px)', sm: 120 },
                minWidth: 0,
              },
            }}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="X"
              control={control}
              name="versionX"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Y"
              control={control}
              name="versionY"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Box X"
              control={control}
              name="versionBoxX"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Box Y"
              control={control}
              name="versionBoxY"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Tamanho"
              control={control}
              name="versionSize"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Cor"
              control={control}
              name="versionColor"
              size="small"
              sx={{ width: 120 }}
            />
          </SFlex>
        </CompanySettingsSection>
        <CompanySettingsSection
          title="Posição da Empresa"
          description="Localização, área de texto, tamanho e cor do nome da empresa."
        >
          <SFlex
            gap={6}
            flexWrap="wrap"
            sx={{
              '& > .MuiFormControl-root': {
                width: { xs: 'calc(50% - 6px)', sm: 120 },
                minWidth: 0,
              },
            }}
          >
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="X"
              control={control}
              name="companyX"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Y"
              control={control}
              name="companyY"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Box X"
              control={control}
              name="companyBoxX"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Box Y"
              control={control}
              name="companyBoxY"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Tamanho"
              control={control}
              name="companySize"
              type="number"
              size="small"
              sx={{ width: 100 }}
            />
            <InputForm
              labelPosition="center"
              setValue={setValue}
              label="Cor"
              control={control}
              name="companyColor"
              size="small"
              sx={{ width: 120 }}
            />
          </SFlex>
        </CompanySettingsSection>
      </AnimatedStep>
      <SModalButtons
        loading={loading}
        onClose={onCloseUnsaved}
        buttons={buttons}
      />
    </FormProvider>
  );
};
