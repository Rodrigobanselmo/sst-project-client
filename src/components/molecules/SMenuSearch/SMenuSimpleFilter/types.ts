import { MouseEvent } from 'react';

import { BoxProps } from '@mui/material';

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface IMenuFilterOptions {
  filter: string;
  label: string;
  activeColor: string;
  /** Texto quando o filtro está ativo (ex.: amarelo psicossocial). */
  activeTextColor?: string;
  /** Texto quando o filtro está inativo. */
  inactiveTextColor?: string;
}

export interface SMenuSimpleFilterSearchProps extends BoxProps {
  options: IMenuFilterOptions[];
  activeFilters: string[];
  onClickFilter: (filter: string, e: MouseEvent<HTMLDivElement>) => void;
  /** Chips compactos, sem quebra de linha — labels longos/customizados. */
  compact?: boolean;
  polished?: boolean;
}
