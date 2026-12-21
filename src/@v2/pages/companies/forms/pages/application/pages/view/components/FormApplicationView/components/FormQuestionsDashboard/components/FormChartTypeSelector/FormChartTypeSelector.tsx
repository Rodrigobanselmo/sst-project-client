import { formToolbarSelectionColor } from '@v2/pages/companies/forms/pages/application/pages/view/components/FormApplicationView/form-toolbar-colors';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Box } from '@mui/material';
import { ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import BarChartIcon from '@mui/icons-material/BarChart';
import DonutLargeIcon from '@mui/icons-material/DonutLarge';
import PieChartIcon from '@mui/icons-material/PieChart';

import {
  FORM_CHART_TYPE_OPTIONS,
  type FormChartType,
} from '../../helpers/form-chart-type.types';

const CHART_TYPE_ICONS: Record<FormChartType, React.ReactNode> = {
  donut: <DonutLargeIcon fontSize="small" />,
  pie: <PieChartIcon fontSize="small" />,
  bar: <BarChartIcon fontSize="small" />,
};

type FormChartTypeSelectorProps = {
  value: FormChartType;
  onChange: (value: FormChartType) => void;
  label?: string;
  order?: readonly FormChartType[];
  unfilled?: boolean;
};

export const FormChartTypeSelector = ({
  value,
  onChange,
  label = 'Tipo de gráfico',
  order,
  unfilled = false,
}: FormChartTypeSelectorProps) => {
  const options = order
    ? [...FORM_CHART_TYPE_OPTIONS].sort(
        (a, b) => order.indexOf(a.value) - order.indexOf(b.value),
      )
    : FORM_CHART_TYPE_OPTIONS;
  if (unfilled) return (
    <Box role="group" aria-label={label} sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
      {options.map((option) => (
        <SActionButton key={option.value} appearance="command" startIcon={CHART_TYPE_ICONS[option.value]}
          aria-pressed={value === option.value} onClick={() => onChange(option.value)}
          sx={{ '&&&&': { color: (theme) => value === option.value ? (formToolbarSelectionColor(theme)) : theme.palette.text.primary, backgroundColor: 'transparent', border: 0, boxShadow: 'none' } }}>
          {option.label}
        </SActionButton>
      ))}
    </Box>
  );
  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={value}
      onChange={(_, nextValue: FormChartType | null) => {
        if (nextValue) onChange(nextValue);
      }}
      aria-label={label}
      sx={(theme) => ({
        flexWrap: 'wrap',
        '& .MuiToggleButton-root': {
          textTransform: 'none',
          gap: 0.75,
          px: 1.5,
          ...(theme.palette.mode === 'dark' && {
            '& .MuiTypography-root': { color: theme.palette.common.white },
          }),
        },
      })}
    >
      {options.map((option) => (
        <ToggleButton key={option.value} value={option.value}>
          {CHART_TYPE_ICONS[option.value]}
          <Typography component="span" variant="body2">
            {option.label}
          </Typography>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};
