import {
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
  Typography,
  TextField,
  MenuItem,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { hasVibrationMeasurement } from 'core/utils/vibration-measurement-history';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { InputForm } from 'components/molecules/form/input';

import { floatMask } from 'core/utils/masks/float.mask';

import { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

export const VibrationForm = (props: IUseModalQuantity & { vl?: boolean }) => {
  const { control, data, setValue } = props;
  return (
    <SFlex width={['100%', 600, 800]} direction="column" mt={8}>
      <SText mb={4} color="text.label" fontSize={14}>
        Resultados quantitativos de vibração
      </SText>
      {hasVibrationMeasurement(data) && (
        <TextField
          select
          fullWidth
          label="Como deseja salvar esta atualização?"
          value={props.vibrationIntent}
          disabled={props.loading}
          sx={{ mb: 6 }}
          onChange={(e) =>
            props.setVibrationIntent(
              e.target.value as typeof props.vibrationIntent,
            )
          }
          helperText="A data da medição é opcional. Não são definidos períodos de vigência nesta atualização."
        >
          <MenuItem value="">Escolha uma opção</MenuItem>
          <MenuItem value="CORRECTION">
            Substituir o registro atual (correção)
          </MenuItem>
          <MenuItem value="NEW_MEASUREMENT">
            Adicionar nova medição e manter o histórico
          </MenuItem>
        </TextField>
      )}
      {props.vibrationIntent && (
        <Alert severity="info" sx={{ mb: 6 }}>
          {props.vibrationIntent === 'NEW_MEASUREMENT'
            ? 'O resultado anterior será guardado no histórico. O novo resultado passará a fundamentar a avaliação atual.'
            : 'O registro atual será corrigido. A versão anterior ficará preservada como revisão para consulta.'}
        </Alert>
      )}
      {!!data.vibrationMeasurementTimeline?.history.length && (
        <Accordion sx={{ mb: 6 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            Histórico de medições e correções (
            {data.vibrationMeasurementTimeline.history.length})
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={5}>
              {[...data.vibrationMeasurementTimeline.history]
                .reverse()
                .map((record, index) => (
                  <Stack key={index} spacing={1}>
                    <Typography color="text.primary">
                      {record.change === 'NEW_MEASUREMENT'
                        ? 'Medição anterior'
                        : 'Versão anterior à correção'}{' '}
                      — aren: {record.measurement.aren || 'não disponível'} m/s²
                      {record.measurement.type === 'VFB' &&
                        ` · VDVR: ${record.measurement.vdvr || 'não disponível'} m/s¹·⁷⁵`}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Data da medição:{' '}
                      {record.measurement.measuredOn
                        ? record.measurement.measuredOn
                            .split('-')
                            .reverse()
                            .join('/')
                        : 'não informada'}{' '}
                      · Arquivada em{' '}
                      {new Date(record.replacedAt).toLocaleString('pt-BR')}
                    </Typography>
                    {!!record.measurement.selectedMeasurement && (
                      <Typography variant="body2">
                        Resultado que fundamentava a exposição:{' '}
                        {record.measurement.selectedMeasurement === 'aren'
                          ? 'aren'
                          : 'VDVR'}
                      </Typography>
                    )}
                    {!!record.measurement.selectionReason && (
                      <Typography variant="body2">
                        {record.measurement.selectionReason}
                      </Typography>
                    )}
                  </Stack>
                ))}
            </Stack>
          </AccordionDetails>
        </Accordion>
      )}
      <SFlex
        sx={{
          display: 'grid',
          gap: '1rem',
          gridTemplateColumns: '1fr',
          mb: 10,
        }}
      >
        <InputForm
          defaultValue={data.aren.replace('.', ',')}
          setValue={setValue}
          label="aren (Aceleração resultante de exposição normalizada)"
          control={control}
          placeholder={'Valor de aren'}
          name="aren"
          size="small"
          endAdornment={'m/s²'}
          mask={floatMask.apply({
            negative: false,
            decimal: 2,
            ltAccept: true,
          })}
        />
        {!props.vl && (
          <InputForm
            defaultValue={data.vdvr.replace('.', ',')}
            label="VDVR (Valor da dose de vibração resultante)"
            control={control}
            placeholder={'valor de VDVR'}
            name="vdvr"
            setValue={setValue}
            size="small"
            endAdornment={
              <span>
                m/s<sup style={{ fontSize: 8 }}>1.75</sup>
              </span>
            }
            mask={floatMask.apply({
              negative: false,
              decimal: 2,
              ltAccept: true,
            })}
          />
        )}
      </SFlex>
    </SFlex>
  );
};
