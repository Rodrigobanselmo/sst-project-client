import {
  TextField,
  Switch,
  FormControlLabel,
  Stack,
  Box,
  MenuItem,
} from '@mui/material';
import type { Fields } from 'core/utils/impact-assessment';
export const defaults = {
  class: '',
  min: '',
  max: '',
  linear: '0',
  fast: '0',
  peak: '0',
};
export function ImpactSpecs({
  value,
  change,
}: {
  value: Fields;
  change: (v: Fields) => void;
}) {
  const x = { ...defaults, ...value };
  return (
    <Box sx={{ gridColumn: '1 / -1' }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={4}>
        <TextField
          fullWidth
          select
          label="Classe / tipo"
          value={x.class}
          onChange={(e) => change({ ...x, class: e.target.value })}
        >
          {['1', '2', '3'].map((k) => (
            <MenuItem key={k} value={k}>
              {k}
            </MenuItem>
          ))}
        </TextField>
        {(['min', 'max'] as const).map((k) => (
          <TextField
            fullWidth
            key={k}
            label={k === 'min' ? 'Faixa mínima (dB)' : 'Faixa máxima (dB)'}
            value={x[k]}
            onChange={(e) => change({ ...x, [k]: e.target.value })}
          />
        ))}
      </Stack>
      {(['linear', 'fast', 'peak'] as const).map((k, i) => (
        <FormControlLabel
          key={k}
          label={['Linear · Impacto', 'C · Fast', 'Linear · Peak'][i]}
          control={
            <Switch
              checked={x[k] === '1'}
              onChange={(_, v) => change({ ...x, [k]: v ? '1' : '0' })}
            />
          }
        />
      ))}
    </Box>
  );
}
