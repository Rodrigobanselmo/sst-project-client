import { Box, ButtonProps } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
export function MetricOptions<T>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { label: string; value: T }[];
  onChange: (option: { label: string; value: T }) => void;
  buttonProps?: ButtonProps;
}) {
  return (
    <Box
      role="group"
      aria-label="Opções da métrica"
      sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, minWidth: 0 }}
    >
      {options.map((option) => (
        <SActionButton
          key={option.label}
          appearance={value === option.value ? 'brand-light' : 'glass'}
          aria-pressed={value === option.value}
          onClick={() => onChange(option)}
          sx={{ fontSize: 12, minHeight: 32 }}
        >
          {option.label}
        </SActionButton>
      ))}
    </Box>
  );
}
