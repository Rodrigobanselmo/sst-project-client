import { Theme } from '@mui/material';
import { PopulationPriorityEnum } from './compute-population-priority.helper';

export const populationPriorityLabels: Record<PopulationPriorityEnum, string> =
  {
    HIGH: 'Alta',
    MEDIUM: 'Média',
    LOW: 'Baixa',
  };

export function populationPriorityColors(
  theme: Theme,
  priority?: PopulationPriorityEnum | null,
) {
  const dark = theme.palette.mode === 'dark';
  return {
    color:
      priority === PopulationPriorityEnum.HIGH
        ? dark
          ? theme.palette.error.light
          : theme.palette.error.dark
        : priority === PopulationPriorityEnum.MEDIUM
          ? dark
            ? theme.palette.warning.light
            : '#786000'
          : theme.palette.text.secondary,
    borderColor:
      priority === PopulationPriorityEnum.HIGH
        ? theme.palette.error.main
        : priority === PopulationPriorityEnum.MEDIUM
          ? theme.palette.warning.main
          : theme.palette.text.secondary,
  };
}
