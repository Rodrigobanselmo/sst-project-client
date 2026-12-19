import PercentIcon from '@mui/icons-material/Percent';
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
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
      sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
    >
      {options.map((option) => (
        <SActionButton
          key={option.label}
          appearance={value === option.value ? 'brand-icon' : 'command'}
          startIcon={
            option.label.includes('Taxa') ? (
              <PercentIcon />
            ) : option.label.includes('Dias') ? (
              <EventBusyOutlinedIcon />
            ) : option.label.includes('Atestados') ? (
              <DescriptionOutlinedIcon />
            ) : (
              <CalendarMonthOutlinedIcon />
            )
          }
          aria-pressed={value === option.value}
          onClick={() => onChange(option)}
          sx={{
            fontSize: 12,
            minHeight: 32,
            fontWeight: value === option.value ? 600 : 400,
          }}
        >
          {option.label}
        </SActionButton>
      ))}
    </Box>
  );
}
