import { chemicalMeasurementToday } from 'core/utils/chemical-measurement';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
  RadioGroup,
  Radio,
  FormControlLabel,
  TextField,
  Alert,
} from '@mui/material';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import {
  SstDateField,
  useSstDateValidity,
} from '@v2/features/sst-operational/SstDateField';
import { civilDateDisplay } from '@v2/features/sst-operational/civil-date';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import {
  MeasurementChange,
  MeasurementRecord,
  nextMeasurementDay,
  validMeasurementDay,
} from 'core/utils/chemical-measurement-history';
export function MeasurementChangeDialog({
  current,
  related,
  onClose,
  onChoose,
}: {
  current: MeasurementRecord;
  related?: string[];
  onClose: () => void;
  onChoose: (choice: Omit<MeasurementChange, 'expectedCurrent'>) => void;
}) {
  const scheduled =
    !!current.effectiveFrom &&
    current.effectiveFrom > chemicalMeasurementToday();
  const [intent, setIntent] = useState<'' | MeasurementChange['intent']>('');
  const [end, setEnd] = useState(''),
    [reason, setReason] = useState('');
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  const valid =
    intent === 'CORRECTION' ||
    (intent === 'NEW_MEASUREMENT' &&
      validMeasurementDay(end) &&
      !!nextMeasurementDay(end) &&
      (!current.effectiveFrom || end >= current.effectiveFrom));
  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          ...hierarchyEditorFieldsSx,
          borderRadius: '24px',
          maxHeight: 'calc(100dvh - 32px)',
          '& .MuiAlert-root': { borderRadius: '24px' },
        },
      }}
      aria-labelledby="measurement-change-title"
    >
      <DialogTitle
        id="measurement-change-title"
        sx={{ fontWeight: 400, color: 'text.primary' }}
      >
        Como deseja atualizar este resultado?
      </DialogTitle>
      <DialogContent>
        <Stack spacing={8} sx={{ pt: 4 }}>
          <Typography color="text.primary">
            {current.result.criterion.label} — dado atual:{' '}
            {current.result.value} {current.result.criterion.unit}.
          </Typography>
          {!!related?.length && <Alert severity="info">A mesma escolha de atualização será aplicada a: {related.join(' · ')}. As versões anteriores serão preservadas no histórico.</Alert>}
          <RadioGroup
            aria-label="Tipo de atualização da medição"
            value={intent}
            onChange={(_, v) => setIntent(v as MeasurementChange['intent'])}
          >
            <FormControlLabel
              value="CORRECTION"
              control={<Radio />}
              label={
                scheduled
                  ? 'Corrigir o registro programado'
                  : 'Corrigir o dado atual'
              }
              sx={{ color: 'text.primary', '& .MuiFormControlLabel-label': { color: 'text.primary' } }}
            />
            <Typography
              variant="body2"
              color="text.primary"
              sx={{ ml: 17, mb: 6 }}
            >
              Ajusta o resultado vigente sem encerrar sua vigência. A versão
              corrigida fica registrada para rastreabilidade.
            </Typography>
            <FormControlLabel
              value="NEW_MEASUREMENT"
              control={<Radio />}
              label="Adicionar nova medição e manter o histórico"
              sx={{ color: 'text.primary', '& .MuiFormControlLabel-label': { color: 'text.primary' } }}
            />
            <Typography variant="body2" color="text.primary" sx={{ ml: 17 }}>
              Encerra o dado atual na data informada e registra o novo resultado
              como vigente a partir do dia seguinte.
            </Typography>
          </RadioGroup>
          {intent === 'NEW_MEASUREMENT' && (
            <>
              <SstDateField
                label={
                  scheduled
                    ? 'Último dia de vigência do registro programado'
                    : 'Último dia de vigência do dado atual'
                }
                value={end}
                onChange={setEnd}
                onValidityChange={dateFieldValidity('end')}
              />
              {end && valid && (
                <Alert severity="info">
                  O dado atual será mantido até {civilDateDisplay(end)},
                  inclusive. A nova medição passa a vigorar em{' '}
                  {civilDateDisplay(nextMeasurementDay(end))}.
                </Alert>
              )}
              {end &&
                validMeasurementDay(end) &&
                current.effectiveFrom &&
                end < current.effectiveFrom && (
                  <Alert severity="error">
                    O encerramento não pode anteceder o início vigente:{' '}
                    {civilDateDisplay(current.effectiveFrom)}.
                  </Alert>
                )}
            </>
          )}
          {intent && (
            <TextField
              fullWidth
              label="Observação (opcional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              inputProps={{ maxLength: 2000 }}
            />
          )}
          <Typography variant="body2" color="text.primary">
            Esta escolha prepara a edição. O registro só será alterado ao salvar
            a medição.
          </Typography>
        </Stack>
      </DialogContent>
      <SModalButtons
        sx={{ p: 8, mt: 0 }}
        buttons={[
          { text: 'Cancelar', onClick: onClose },
          {
            text: 'Continuar',
            disabled: !valid || !datesValid,
            onClick: () =>
              onChoose({
                intent: intent as MeasurementChange['intent'],
                ...(intent === 'NEW_MEASUREMENT' && { previousEndOn: end }),
                reason:
                  reason.trim() ||
                  (intent === 'CORRECTION'
                    ? 'Correção do resultado vigente'
                    : 'Registro de nova medição'),
              }),
          },
        ]}
      />
    </Dialog>
  );
}
