import { Alert, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { civilDateDisplay } from './civil-date';

export function SstEditContextNotice({
  date,
  needsRenewal,
  onRenew,
  onToday,
  onChange,
  onClear,
  disabled = false,
}: {
  date: string;
  needsRenewal: boolean;
  onRenew(): void;
  onToday(): void;
  onChange(): void;
  onClear(): void;
  disabled?: boolean;
}) {
  return (
    <Alert
      severity={needsRenewal ? 'warning' : 'info'}
      sx={{
        '& .MuiAlert-message': { minWidth: 0, width: '100%' },
        '& .MuiTypography-root': { color: 'inherit' },
      }}
    >
      <Stack spacing={4} useFlexGap>
        <Typography variant="body2">
          Novas condições desde{' '}
          {date ? civilDateDisplay(date) : 'a data que você informar'}.
        </Typography>
        <Typography variant="body2">
          {needsRenewal
            ? 'Esta sugestão veio de outro dia. Confirme se a mesma data ainda corresponde às mudanças ou volte para hoje.'
            : 'Sugestão para esta empresa neste aparelho. Confira cada alteração; isso não autoriza gravações futuras nem transmite eventos.'}
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={4} useFlexGap>
          {needsRenewal && (
            <SActionButton disabled={disabled} onClick={onRenew}>
              Renovar contexto com esta data
            </SActionButton>
          )}
          <SActionButton disabled={disabled} onClick={onToday}>
            Usar data de hoje
          </SActionButton>
          <SActionButton disabled={disabled} onClick={onChange}>
            Alterar data
          </SActionButton>
          <SActionButton disabled={disabled} onClick={onClear}>
            Encerrar sugestão salva
          </SActionButton>
        </Stack>
      </Stack>
    </Alert>
  );
}
