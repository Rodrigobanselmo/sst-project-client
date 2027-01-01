import { replacementReason } from '@v2/pages/companies/ho-monitoring/ho-heat-records';
import {
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  SstDateField,
  useSstDateValidity,
} from '@v2/features/sst-operational/SstDateField';
import { nextMeasurementDay } from 'core/utils/chemical-measurement-history';
import {
  heatDate,
  heatScheduled,
  type HeatChange,
} from 'core/utils/heat-validity';

export function HeatValidity({
  application,
  value,
  onChange,
  start,
  disabled,
}: {
  application?: boolean;
  value: HeatChange;
  onChange: (change: HeatChange) => void;
  start?: string;
  disabled?: boolean;
}) {
  const { dateFieldValidity } = useSstDateValidity();
  const scheduled = heatScheduled({ effectiveFrom: start });
  const replacing = application && value.intent === 'CORRECTION';
  const observation = replacing && value.reason === replacementReason ? '' : value.reason;
  const end = value.previousEndOn;
  const next = end && nextMeasurementDay(end);
  return (
    <Stack spacing={2} sx={{ color: 'text.primary' }}>
      <Typography fontWeight={700}>
        {scheduled ? 'Medição programada' : 'Medição atual'}
        {start && ' · Início em ' + heatDate(start)}
      </Typography>
      <RadioGroup
        value={value.intent || ''}
        onChange={(_, intent) =>
          onChange({
            intent: intent as HeatChange['intent'],
            reason: observation,
          })
        }
      >
        <FormControlLabel
          disabled={disabled}
          control={<Radio />}
          value="CORRECTION"
          label={application ? 'Substituir a medição atual' : 'Corrigir o dado sem alterar a vigência'}
        />
        <FormControlLabel
          disabled={disabled}
          control={<Radio />}
          value="NEW_MEASUREMENT"
          label="Adicionar nova medição e manter o histórico"
        />
      </RadioGroup>
      {replacing && (
        <Typography variant="body2">
          A vigência atual será mantida. As duas medições permanecerão na ficha e a substituição ficará no histórico de aplicações.
        </Typography>
      )}
      {value.intent === 'NEW_MEASUREMENT' && (
        <>
          <SstDateField
            onValidityChange={dateFieldValidity('end')}
            label={
              scheduled
                ? 'Último dia de vigência do registro programado'
                : 'Último dia de vigência do dado atual'
            }
            disabled={disabled}
            value={end || ''}
            onChange={(previousEndOn) => onChange({ ...value, previousEndOn })}
          />
          {end && (
            <Typography variant="body2">
              {next && (!start || end >= start)
                ? 'A nova medição passa a vigorar em ' + heatDate(next) + '.'
                : 'Confira a data de encerramento.'}
            </Typography>
          )}
        </>
      )}
      {value.intent && (
        <TextField
          disabled={disabled}
          label={replacing ? 'Observação (opcional)' : 'Motivo da alteração'}
          value={observation || ''}
          inputProps={{ maxLength: 500 }}
          onChange={(e) => onChange({ ...value, reason: e.target.value })}
        />
      )}
    </Stack>
  );
}
