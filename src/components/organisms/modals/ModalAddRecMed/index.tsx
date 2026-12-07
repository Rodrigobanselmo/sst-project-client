/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useCallback } from 'react';
import {
  Control,
  Controller,
  UseFormGetValues,
  UseFormSetValue,
} from 'react-hook-form';
import CloseRounded from '@mui/icons-material/CloseRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import {
  Alert,
  Box,
  Chip,
  IconButton,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import SModal, {
  SModalButtons,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { RecTypeEnum } from 'project/enum/recType.enum';
import { ModalEnum } from 'core/enums/modal.enums';
import { EditRecMedSelects } from './components/EditRecMedSelects';
import { NeutralLanguageReview } from './components/NeutralLanguageReview';
import { useAddRecMed } from './hooks/useAddRecMed';
import { catalogControlDisplayName } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/catalog-control-display-name.util';
import { CatalogDescriptionAudioField } from './components/CatalogDescriptionAudioField';

function MeasureClassification({
  name,
  initialValue,
  control,
  setValue,
  getValues,
}: {
  name: 'recType' | 'medType';
  initialValue: string;
  control: Control;
  setValue: UseFormSetValue<any>;
  getValues: UseFormGetValues<any>;
}) {
  useEffect(() => {
    if (initialValue && !getValues(name))
      setValue(name, initialValue, { shouldDirty: false });
  }, [name, initialValue, setValue, getValues]);
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={initialValue}
      render={({ field, fieldState }) => (
        <Box>
          <Typography
            variant="body2"
            color={fieldState.error ? 'error.main' : 'text.secondary'}
            mb={3}
          >
            Classificação da medida
          </Typography>
          <ToggleButtonGroup
            exclusive
            fullWidth
            value={field.value || null}
            onChange={(_, value) => {
              if (value) field.onChange(value);
            }}
            aria-label="Classificação da medida"
            sx={{
              gap: 4,
              '& .MuiToggleButton-root': {
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '999px !important',
                m: '0 !important',
                px: 6,
                color: 'text.main',
                lineHeight: 1.3,
                '&.Mui-selected, &.Mui-selected:hover': {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                },
              },
            }}
          >
            <ToggleButton value="ADM">Administrativa (ADM)</ToggleButton>
            <ToggleButton value="ENG">Engenharia (ENG)</ToggleButton>
            {initialValue === RecTypeEnum.EPI && (
              <ToggleButton value="EPI">EPI (legado)</ToggleButton>
            )}
          </ToggleButtonGroup>
          {fieldState.error?.message && (
            <Typography variant="caption" color="error.main">
              {fieldState.error.message}
            </Typography>
          )}
        </Box>
      )}
    />
  );
}

export const ModalAddRecMed = () => {
  const {
    registerModal,
    onCloseUnsaved,
    onSubmit,
    loading,
    recMedData,
    setRecMedData,
    control,
    handleSubmit,
    onRemove,
    setValue,
    getValues,
    useExisting,
  } = useAddRecMed();
  const [selectionBusy, setSelectionBusy] = useState(false);
  const onSelectionBusyChange = useCallback(
    (busy: boolean) => setSelectionBusy(busy),
    [],
  );
  const [audioBusy, setAudioBusy] = useState({
    recName: false,
    medName: false,
  });
  const onAudioBusyChange = useCallback(
    (field: 'recName' | 'medName', busy: boolean) => {
      setAudioBusy((previous) =>
        previous[field] === busy ? previous : { ...previous, [field]: busy },
      );
    },
    [],
  );
  const anyAudioBusy = audioBusy.recName || audioBusy.medName;
  const buttons = [
    {},
    {
      text: recMedData.edit ? 'Salvar' : 'Criar',
      disabled: anyAudioBusy || selectionBusy,
      variant: 'contained',
      type: 'submit',
      onClick: () => setRecMedData({ ...recMedData, hasSubmit: true }),
    },
  ] as IModalButton[];
  const hasRec = ['rec', ''].includes(recMedData.onlyInput);
  const hasMed = recMedData.onlyInput !== 'rec';
  const context = JSON.stringify([
    recMedData.id,
    recMedData.localId,
    recMedData.risk.id,
    recMedData.riskSubTypeId,
    recMedData.riskScopes,
    recMedData.onlyInput,
  ]);
  const fields = [
    hasRec && {
      name: 'recName',
      type: 'recType',
      value: hasMed
        ? recMedData.recName
        : catalogControlDisplayName(recMedData, 'recommendation'),
      classification: recMedData.recType,
      title: hasMed ? 'Descrição da recomendação' : 'Descrição da medida',
    },
    hasMed && {
      name: 'medName',
      type: 'medType',
      value: hasRec
        ? recMedData.medName
        : catalogControlDisplayName(recMedData, 'measure'),
      classification: recMedData.medType,
      title: hasRec ? 'Descrição do controle' : 'Descrição da medida',
    },
  ].filter(Boolean) as {
    name: 'recName' | 'medName';
    type: 'recType' | 'medType';
    value: string;
    classification: string;
    title: string;
  }[];
  return (
    <SModal
      {...registerModal(ModalEnum.ENG_MED_ADD)}
      keepMounted={false}
      onClose={onCloseUnsaved}
      aria-labelledby="catalogue-measure-title"
    >
      <SModalPaper
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalogue-measure-title"
        component="form"
        onSubmit={(handleSubmit as any)((data: any) => {
          if (!anyAudioBusy && !selectionBusy) return onSubmit(data);
        })}
        sx={{
          width: '720px',
          minWidth: '0 !important',
          maxWidth: 'calc(100vw - 24px) !important',
          maxHeight: 'calc(100dvh - 24px)',
          overflowY: 'auto',
          borderRadius: '24px',
          p: { xs: 8, sm: 12 },
          '& .MuiButton-root, & button, & [role="button"]': {
            borderRadius: '999px',
          },
          '& .MuiButton-root': { textTransform: 'none', minHeight: '38px' },
          '& .MuiOutlinedInput-root': { borderRadius: '16px' },
          '& .MuiChip-root': { borderRadius: '999px' },
          '& input[type="radio"] + .MuiTypography-root': {
            borderRadius: '999px !important',
            minHeight: '38px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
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
              label={recMedData.edit ? 'Editar cadastro' : 'Novo cadastro'}
              sx={{ mb: 4, bgcolor: 'action.hover', fontWeight: 600 }}
            />
            <Typography
              id="catalogue-measure-title"
              component="h2"
              color="text.main"
              fontSize={{ xs: 20, sm: 24 }}
              fontWeight={600}
            >
              Recomendação e controle
            </Typography>
            <Typography color="text.secondary" variant="body2" mt={3}>
              Uma descrição clara para os dois usos do catálogo.
            </Typography>
          </Box>
          <Box display="flex">
            {recMedData.edit && (
              <IconButton
                type="button"
                aria-label="Excluir cadastro"
                onClick={onRemove}
              >
                <DeleteOutlineRounded />
              </IconButton>
            )}
            <IconButton
              type="button"
              aria-label="Fechar cadastro"
              onClick={onCloseUnsaved}
            >
              <CloseRounded />
            </IconButton>
          </Box>
        </Box>
        <Alert
          icon={false}
          severity="info"
          sx={{
            mt: 8,
            borderRadius: '18px',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'action.hover',
            color: 'text.main',
          }}
        >
          <Typography color="text.main" variant="body2" fontWeight={600}>
            Escreva em linguagem neutra
          </Typography>
          <Typography color="text.main" variant="body2" mt={2}>
            Descreva a medida sem afirmar que ela já foi implantada. Exemplo:
            “Instalação de proteção nas máquinas.” em vez de “Instalar proteção
            nas máquinas”. Preserve equipamentos, condições, frequências e
            referências.
          </Typography>
        </Alert>
        {!recMedData.edit && (
          <Typography variant="body2" color="text.secondary" mt={5}>
            Ao salvar no catálogo, o sistema também disponibiliza o
            correspondente como recomendação ou controle, com ID próprio. Isso
            não registra a medida como já implantada na empresa.
          </Typography>
        )}
        <Box display="flex" flexDirection="column" gap={10} mt={10}>
          {fields.map((field) => (
            <Box key={field.name}>
              <NeutralLanguageReview
                renderField={(action) => (
                  <>
                    <CatalogDescriptionAudioField
                      key={`${context}:${field.name}`}
                      endAction={action}
                      name={field.name}
                      label={field.title}
                      initialValue={field.value}
                      control={control}
                      setValue={setValue}
                      getValues={getValues}
                      onBusyChange={onAudioBusyChange}
                    />
                    <Box mt={6}>
                      <MeasureClassification
                        name={field.type}
                        initialValue={field.classification || ''}
                        control={control}
                        setValue={setValue}
                        getValues={getValues}
                      />
                    </Box>
                  </>
                )}
                field={field.name}
                typeField={field.type}
                control={control}
                setValue={setValue}
                getValues={getValues}
                context={context}
                disabled={audioBusy[field.name]}
                riskScopes={
                  recMedData.riskScopes?.length
                    ? recMedData.riskScopes
                    : recMedData.risk.id
                      ? [
                          {
                            riskId: recMedData.risk.id,
                            riskSubTypeId: recMedData.riskSubTypeId ?? null,
                          },
                        ]
                      : []
                }
                onUseExisting={
                  !recMedData.edit &&
                  !recMedData.passDataBack &&
                  !!recMedData.onUseExisting
                    ? useExisting
                    : undefined
                }
                onSelectionBusyChange={onSelectionBusyChange}
              />
            </Box>
          ))}
        </Box>
        <Box
          mt={9}
          sx={{
            '& button, & [role="button"], & .MuiBox-root': {
              borderRadius: '999px',
            },
          }}
        >
          <EditRecMedSelects
            recMedData={recMedData}
            setRecMedData={setRecMedData}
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
            '& .MuiButton-root': { minHeight: '42px' },
          }}
        />
      </SModalPaper>
    </SModal>
  );
};
