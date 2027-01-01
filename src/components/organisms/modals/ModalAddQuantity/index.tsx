import { HeatMeasurementWizard } from './components/HeatForm/HeatMeasurementWizard';
import type { Theme } from '@mui/material/styles';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import { SModalHeader } from '@v2/components/organisms/SModal/components/SModalHeader/SModalHeader';
import {
  SstDateField,
  useSstDateValidity,
} from '@v2/features/sst-operational/SstDateField';
import {
  TextField,
  Stack,
  MenuItem,
  Alert,
  Box,
  Chip,
  Typography,
} from '@mui/material';
import { Controller } from 'react-hook-form';
/* eslint-disable @typescript-eslint/no-empty-function */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

import SModal, {
  SModalButtons,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

import { QuantityTypeEnum } from 'core/constants/maps/quantity-risks';

import { HeatForm } from './components/HeatForm';
import { NoiseForm } from './components/NoiseForm';
import { Annex11MeasurementWizard } from './components/QuiForm/Annex11MeasurementWizard';
import { QuiForm } from './components/QuiForm';
import { RadiationForm } from './components/RadiationForm';
import { VibrationForm } from './components/VibrationForm';
import { useModalAddQuantity } from './hooks/useModalAddQuantity';
import { measurementOptions } from '@v2/features/sst-operational/measurement-model';

export const ModalAddQuantity = () => {
  const props = useModalAddQuantity();
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  const {
    onSubmit,
    registerModal,
    handleSubmit,
    onCloseUnsaved,
    loading,
    modalName,
    data,
  } = props;
  const heatView =
    data.type === QuantityTypeEnum.HEAT && data.heatFieldOperation === 'VIEW';
  const heatOperationTitle =
    data.heatFieldOperation === 'NEW_MEASUREMENT'
      ? 'Nova coleta de calor'
      : data.heatFieldOperation === 'CORRECTION'
        ? 'Corrigir coleta de calor'
        : heatView
          ? 'Consultar ficha de calor'
          : '';
  const hasMeasurement =
    Object.keys(data.chemicalResults || {}).length > 0 ||
    [
      'nr15ltValue',
      'twaValue',
      'stelValue',
      'vmpValue',
      'nr15q5',
      'ltcatq3',
      'ltcatq5',
      'impactPeak',
      'ibtug',
      'aren',
      'vdvr',
      'doseFB',
      'doseEye',
      'doseSkin',
      'doseHand',
    ].some((key) => !!(data as any)[key]);
  const resultOptions = measurementOptions(data.type, data.risk);

  const buttons = heatView
    ? ([
        { text: 'Fechar', appearance: 'glass', onClick: onCloseUnsaved },
      ] as IModalButton[])
    : ([
        {},
        {
          text: 'Salvar',
          variant: 'contained',
          type: 'submit',
          disabled: !datesValid || props.catalogLoading,
          onClick: () => {},
        },
      ] as IModalButton[]);

  return (
    <SModal
      {...registerModal(modalName)}
      keepMounted={false}
      onClose={onCloseUnsaved}
    >
      {data.type === QuantityTypeEnum.HEAT ? (
        data.heatSelection ? (
          <SModalPaper center p={8} sx={{width:'min(1040px, calc(100vw - 24px))', maxHeight:'90dvh', overflowY:'auto', borderRadius:'24px'}}>
            <SModalHeader onClose={onCloseUnsaved} title={data.heatFieldSourceName || 'Medições da ficha'} />
            {data.heatSelection()}
            <SModalButtons onClose={onCloseUnsaved} buttons={[{text:'Fechar', onClick:onCloseUnsaved}]} />
          </SModalPaper>
        ) : <HeatMeasurementWizard key={data.heatFieldOperation} {...props} />
      ) : data.type === QuantityTypeEnum.QUI &&
        String(data.risk?.appendix) === '11' ? (
        <Annex11MeasurementWizard {...props} />
      ) : (
        <SModalPaper
          p={8}
          center
          component="form"
          sx={{
            ...hierarchyEditorFieldsSx,
            ...([QuantityTypeEnum.RADIATION, QuantityTypeEnum.HEAT].includes(
              data.type as QuantityTypeEnum,
            )
              ? {
                  color: 'text.primary',
                  '&& [data-field-label]': { color: 'text.secondary' },
                  '&& .MuiInputLabel-root:not(.Mui-error)': {
                    color: 'text.secondary',
                  },
                  '&& .MuiFormHelperText-root:not(.Mui-error)': {
                    color: 'text.secondary',
                  },
                  '&& .MuiFormHelperText-root.Mui-error, && .MuiInputLabel-root.Mui-error':
                    {
                      color: (theme: Theme) =>
                        theme.palette.mode === 'dark'
                          ? theme.palette.error.light
                          : theme.palette.error.dark,
                    },
                  '&& .MuiInputBase-input:not(.Mui-disabled)': {
                    color: 'text.primary',
                  },
                  '&& .MuiInputBase-input::placeholder': {
                    color: 'text.secondary',
                    opacity: 1,
                  },
                  '&& .MuiInputAdornment-root': { color: 'text.secondary' },
                  '&& .MuiAlert-root': {
                    color: 'text.primary',
                    backgroundColor: 'action.hover',
                    border: '1px solid',
                    borderColor: 'divider',
                  },
                  '&& .MuiAlert-message, && .MuiAlert-message .MuiTypography-root':
                    { color: 'text.primary' },
                  '&& .MuiAlert-standardInfo .MuiAlert-icon': {
                    color: (theme: Theme) =>
                      theme.palette.mode === 'dark'
                        ? theme.palette.info.light
                        : theme.palette.info.dark,
                  },
                  '&& .MuiAlert-standardWarning .MuiAlert-icon': {
                    color: (theme: Theme) =>
                      theme.palette.mode === 'dark'
                        ? theme.palette.warning.light
                        : theme.palette.warning.dark,
                  },
                  '&& .MuiAlert-standardError .MuiAlert-icon': {
                    color: (theme: Theme) =>
                      theme.palette.mode === 'dark'
                        ? theme.palette.error.light
                        : theme.palette.error.dark,
                  },
                }
              : {}),
            borderRadius: '24px',
            '& .MuiAlert-root': { borderRadius: '24px' },
            maxWidth: ['95%', '95%', 1300],
            maxHeight: 'calc(100dvh - 32px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
          onSubmit={(e: any) => {
            if (!datesValid) {
              e.preventDefault();
              return;
            }
            if (heatView) {
              e.preventDefault();
              return;
            }
            return (handleSubmit as any)(onSubmit)(e);
          }}
        >
          <SModalHeader
            onClose={onCloseUnsaved}
            title={
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  pr: 18,
                  flexWrap: 'wrap',
                }}
              >
                <Chip
                  variant="outlined"
                  label={
                    heatView
                      ? 'Consulta'
                      : data.heatFieldOperation === 'NEW_MEASUREMENT'
                        ? 'Nova coleta'
                        : hasMeasurement
                          ? 'Edição'
                          : 'Registro'
                  }
                  size="small"
                  sx={{
                    borderRadius: '999px',
                    color: 'text.primary',
                    borderColor: 'divider',
                  }}
                />
                <Typography
                  component="h2"
                  sx={{
                    fontSize: { xs: 16, sm: 20 },
                    fontWeight: 400,
                    color: 'text.primary',
                  }}
                >
                  {heatOperationTitle ||
                    (hasMeasurement ? 'Editar medição' : 'Adicionar medição')}
                </Typography>
              </Box>
            }
          />

          {data.heatFieldSourceName && (
            <Typography sx={{ mb: 6, color: 'text.primary' }}>
              {data.heatFieldSourceName}
            </Typography>
          )}
          {data.heatIndependent && (
            <Alert severity="info" sx={{ mb: 6 }}>
              O vínculo pode ser definido depois. Esta ficha não altera
              automaticamente a avaliação de risco.
            </Alert>
          )}
          {data.heatFieldOperation === 'CORRECTION' && (
            <Alert severity="info" sx={{ mb: 6 }}>
              Correção da coleta atual. A versão anterior e as alterações serão
              preservadas no histórico.
            </Alert>
          )}
          {data.heatFieldOperation === 'NEW_MEASUREMENT' && (
            <Alert severity="info" sx={{ mb: 6 }}>
              Nova coleta. Salvar acrescentará outro lançamento e preservará as
              coletas anteriores.
            </Alert>
          )}
          <Box
            sx={{
              minHeight: 0,
              overflowY: 'auto',
              overflowX: 'hidden',
              px: 1,
              pb: 2,
            }}
          >
            <Box
              component="fieldset"
              disabled={heatView}
              sx={{
                border: 0,
                p: 0,
                m: 0,
                minWidth: 0,
                ...(heatView
                  ? {
                      '& input, & button, & [role=combobox], & .MuiFormControlLabel-root':
                        { pointerEvents: 'none' },
                      '& .Mui-disabled': { WebkitTextFillColor: 'inherit' },
                    }
                  : {}),
              }}
            >
              {data.type === QuantityTypeEnum.QUI &&
                (props.catalogLoading ? (
                  <Alert severity={props.catalogError ? 'error' : 'info'}>
                    {props.catalogError
                      ? 'Não foi possível carregar os limites. Feche e tente novamente.'
                      : 'Carregando os limites cadastrados…'}
                  </Alert>
                ) : (
                  <QuiForm {...props} />
                ))}
              {data.type === QuantityTypeEnum.NOISE && <NoiseForm {...props} />}
              {data.type === QuantityTypeEnum.HEAT && <HeatForm {...props} />}
              {data.type === QuantityTypeEnum.RADIATION && (
                <RadiationForm {...props} />
              )}
              {data.type === QuantityTypeEnum.VFB && (
                <VibrationForm {...props} />
              )}
              {data.type === QuantityTypeEnum.VL && (
                <VibrationForm vl {...props} />
              )}

              <Stack spacing={2} sx={{ my: 2 }}>
                <Controller
                  name="measuredOn"
                  control={props.control}
                  defaultValue={data.measuredOn}
                  render={({ field }) => (
                    <SstDateField
                      value={field.value || ''}
                      onChange={(value) => {
                        field.onChange(value);
                        if (
                          value !== field.value &&
                          data.heatAssessment?.reviewed
                        )
                          props.setData((old) => ({
                            ...old,
                            heatAssessment: {
                              ...old.heatAssessment!,
                              reviewed: false,
                            },
                          }));
                      }}
                      onValidityChange={dateFieldValidity('measuredOn')}
                      label="Data da medição"
                    />
                  )}
                />
                {!(
                  data.type === QuantityTypeEnum.HEAT && data.heatAssessment
                ) &&
                  ![QuantityTypeEnum.QUI, QuantityTypeEnum.RADIATION].includes(
                    data.type as QuantityTypeEnum,
                  ) && (
                    <Controller
                      name="selectedMeasurement"
                      control={props.control}
                      defaultValue={data.selectedMeasurement}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          select
                          label="Resultado que fundamenta a exposição"
                        >
                          <MenuItem value="">Não selecionado</MenuItem>
                          {!!field.value &&
                            !resultOptions.some(
                              (option) => option.value === field.value,
                            ) && (
                              <MenuItem value={field.value} disabled>
                                Resultado anterior incompatível — confira a
                                seleção
                              </MenuItem>
                            )}
                          {resultOptions.map(({ value, label }) => (
                            <MenuItem key={value} value={value}>
                              {label}
                            </MenuItem>
                          ))}
                        </TextField>
                      )}
                    />
                  )}
                <Controller
                  name="selectionReason"
                  control={props.control}
                  defaultValue={data.selectionReason}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label={
                        data.heatFieldOperation
                          ? 'Observações da coleta'
                          : [
                                QuantityTypeEnum.QUI,
                                QuantityTypeEnum.RADIATION,
                              ].includes(data.type as QuantityTypeEnum)
                            ? 'Observações gerais da avaliação'
                            : 'Fundamento da medição selecionada'
                      }
                    />
                  )}
                />
              </Stack>
            </Box>
          </Box>
          {!!props.measurementError && (
            <Alert severity="error" sx={{ my: 8 }}>
              {props.measurementError}
            </Alert>
          )}
          <SModalButtons
            sx={{ flexShrink: 0 }}
            loading={loading}
            onClose={onCloseUnsaved}
            buttons={buttons}
          />
        </SModalPaper>
      )}
    </SModal>
  );
};
