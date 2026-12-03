import { alpha, SxProps, Theme } from '@mui/material';
import { PopulationPriorityEnum } from './compute-population-priority.helper';
import { populationPriorityColors } from './population-priority-presentation';

export const actionPlanRowSx = (
  riskBorderColor?: string,
  populationPriority?: PopulationPriorityEnum | null,
): SxProps<Theme> => ({
  position: 'relative',
  borderRadius: '999px',
  border: '1px solid',
  borderColor: 'divider',
  // Preserve cell positions while showing only the rounded side contours.
  borderTopColor: 'transparent',
  borderBottomColor: 'transparent',
  // Compensate for the border to retain the existing cell positions.
  px: '11px',
  py: '7px',
  backgroundColor: 'transparent',
  boxShadow: 'none',
  transition: 'border-color 150ms ease, background-color 150ms ease',
  '& .table-row-checkbox': {
    backgroundColor: 'transparent',
  },
  // Selection retains its side outline; the reading guide never selects a row.
  '&:has(input:checked)': {
    borderColor: 'primary.border',
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    backgroundColor: 'transparent',
    '& .table-row-checkbox': {
      backgroundColor: 'transparent',
    },
  },
  '&:not([aria-disabled="true"]):not(.Mui-disabled):hover, &:not([aria-disabled="true"]):not(.Mui-disabled):focus-within':
    {
      backgroundColor: (theme) =>
        alpha('#ccdf52', theme.palette.mode === 'dark' ? 0.12 : 0.18),
      '& .table-row-checkbox': { backgroundColor: 'transparent' },
    },
  ...(riskBorderColor && {
    '&::before': {
      content: '\"\"',
      position: 'absolute',
      inset: '-1px',
      borderRadius: 'inherit',
      border: '3px solid transparent',
      borderLeftColor: riskBorderColor,
      pointerEvents: 'none',
    },
  }),
  ...(populationPriority && {
    '&::after': {
      content: '\"\"',
      position: 'absolute',
      inset: '-1px',
      borderRadius: 'inherit',
      border: '3px solid transparent',
      borderRightColor: (theme) =>
        populationPriorityColors(theme, populationPriority).borderColor,
      pointerEvents: 'none',
    },
  }),
});
