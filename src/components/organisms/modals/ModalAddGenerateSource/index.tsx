import React from 'react';

import { Box, Chip, IconButton, Typography } from '@mui/material';
import CloseRounded from '@mui/icons-material/CloseRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import SFlex from 'components/atoms/SFlex';
import { InputForm } from 'components/molecules/form/input';
import { RadioFormText } from 'components/molecules/form/radio-text';
import SModal, {
  SModalButtons,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { MedTypeEnum } from 'project/enum/medType.enum';

import { ModalEnum } from 'core/enums/modal.enums';

import { EditGenerateSourceSelects } from './components/EditGenerateSourceSelects';
import { useAddGenerateSource } from './hooks/useAddGenerateSource';

export const ModalAddGenerateSource = () => {
  const {
    registerModal,
    onCloseUnsaved,
    onSubmit,
    loading,
    generateSourceData,
    setGenerateSourceData,
    control,
    handleSubmit,
    onRemove,
    reset,
    showRecMed,
    setValue,
  } = useAddGenerateSource();

  const buttons = [
    {},
    {
      text: generateSourceData.edit ? 'Salvar' : 'Criar',
      variant: 'contained',
      type: 'submit',
      onClick: () =>
        setGenerateSourceData({ ...generateSourceData, hasSubmit: true }),
    },
  ] as IModalButton[];

  return (
    <SModal
      {...registerModal(ModalEnum.GENERATE_SOURCE_ADD)}
      keepMounted={false}
      onClose={onCloseUnsaved}
    >
      <SModalPaper
        component="form"
        onSubmit={(handleSubmit as any)(onSubmit)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="source-catalogue-title"
        sx={{
          width: '720px',
          minWidth: '0 !important',
          maxWidth: 'calc(100vw - 24px) !important',
          maxHeight: 'calc(100dvh - 24px)',
          overflowY: 'auto',
          borderRadius: '28px',
          p: { xs: 8, sm: 12 },
          color: 'text.primary',
          '& .MuiButton-root, & button, & [role="button"], & .MuiChip-root': {
            borderRadius: '999px',
          },
          '& .MuiButton-root': { textTransform: 'none', minHeight: '42px' },
          '& .MuiOutlinedInput-root': {
            borderRadius: '20px',
            color: 'text.primary',
          },
          '& .MuiInputLabel-root, & [data-field-label]': {
            color: 'text.secondary',
          },
        }}
      >
        <Box
          display="flex"
          alignItems="flex-start"
          justifyContent="space-between"
          gap={6}
        >
          <Box>
            <Chip
              size="small"
              label={
                generateSourceData.edit ? 'Editar cadastro' : 'Novo cadastro'
              }
              sx={{ mb: 4, bgcolor: 'action.hover', fontWeight: 600 }}
            />
            <Typography
              id="source-catalogue-title"
              component="h2"
              color="text.main"
              fontSize={{ xs: 20, sm: 24 }}
              fontWeight={600}
            >
              Fonte geradora
            </Typography>
            <Typography color="text.secondary" variant="body2" mt={3}>
              Descreva a origem da exposição ao fator de risco.
            </Typography>
          </Box>
          <Box display="flex">
            {generateSourceData.edit && (
              <IconButton
                type="button"
                aria-label="Excluir cadastro"
                onClick={onRemove}
                sx={{ color: 'text.primary' }}
              >
                <DeleteOutlineRounded />
              </IconButton>
            )}
            <IconButton
              type="button"
              aria-label="Fechar cadastro"
              onClick={onCloseUnsaved}
              sx={{ color: 'text.primary' }}
            >
              <CloseRounded />
            </IconButton>
          </Box>
        </Box>
        <SFlex
          sx={{ minWidth: 0, width: '100%' }}
          gap={8}
          direction="column"
          mt={8}
        >
          <InputForm
            labelPosition="center"
            autoFocus
            defaultValue={generateSourceData.name}
            multiline
            minRows={2}
            setValue={setValue}
            maxRows={8}
            label="Fonte geradora"
            control={control}
            placeholder={'descrição da fonte geradora...'}
            name="name"
            size="small"
            firstLetterCapitalize
          />

          {!showRecMed && showRecMed && !generateSourceData.edit && (
            <>
              <InputForm
                labelPosition="center"
                multiline
                minRows={2}
                maxRows={4}
                setValue={setValue}
                label="Recomendação"
                control={control}
                placeholder={'descrição da recomendação...'}
                name="recName"
                size="small"
                firstLetterCapitalize
              />
              <Box position="relative">
                <InputForm
                  labelPosition="center"
                  multiline
                  minRows={3}
                  maxRows={3}
                  setValue={setValue}
                  label="Medida de controle"
                  control={control}
                  placeholder={'descrição da medida de controle...'}
                  name="medName"
                  size="small"
                  firstLetterCapitalize
                  sx={{
                    minWidth: ['100%', 600],
                    '& .MuiOutlinedInput-root': { pb: 30 },
                  }}
                />
                <RadioFormText
                  type="radio"
                  reset={reset}
                  control={control}
                  options={[
                    {
                      content: 'Medidas administrativas',
                      value: MedTypeEnum.ADM,
                    },
                    {
                      content: 'Medidas de engenharia (EPC)',
                      value: MedTypeEnum.ENG,
                    },
                  ]}
                  name="medType"
                  pr={8}
                  pl={11}
                  columns={2}
                  zIndex={2}
                  position="absolute"
                  top={115}
                  width="100%"
                  setValue={setValue}
                />
              </Box>
            </>
          )}
        </SFlex>
        <Box
          sx={{
            '& > *': { flexWrap: 'wrap' },
            '& button, & [role="button"], & .MuiBox-root': {
              borderRadius: '999px',
            },
          }}
        >
          <EditGenerateSourceSelects
            generateSourceData={generateSourceData}
            setGenerateSourceData={setGenerateSourceData}
          />
        </Box>
        <SModalButtons
          loading={loading}
          onClose={onCloseUnsaved}
          buttons={buttons}
          sx={{
            pt: 8,
            mt: 8,
            borderTop: '1px solid',
            borderColor: 'divider',
            flexWrap: 'wrap',
          }}
        />
      </SModalPaper>
    </SModal>
  );
};
