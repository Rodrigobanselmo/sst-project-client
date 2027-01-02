import { Stack, Typography } from '@mui/material';
import { unit } from './HeatResultTable';

type State =
  | 'Disponível'
  | 'Preliminar'
  | 'Pendente'
  | 'Inconclusivo'
  | 'Não aplicável';
export function HeatResultHeading({
  state,
  children,
  metrics,
}: {
  state: State;
  children?: React.ReactNode;
  metrics?: {
    value: number | null;
    limit: number | null;
    action?: number | null;
  };
}) {
  return (
    <Stack
      data-heat-target={0}
      data-result-state={state}
      spacing={1}
      role="status"
      sx={{ fontVariantNumeric: 'tabular-nums' }}
    >
      <Typography variant="body2" fontWeight={700} color="text.secondary">
        {state}
      </Typography>
      {metrics && (
        <Typography fontWeight={700}>
          IBUTG considerado — {unit(metrics.value, '°C')} · Limite de exposição
          — {unit(metrics.limit, '°C')}
          {metrics.action != null &&
            ' · Nível de ação — ' + unit(metrics.action, '°C')}
        </Typography>
      )}
      {children}
    </Stack>
  );
}
