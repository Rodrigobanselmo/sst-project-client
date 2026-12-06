import type { ActionButtonAppearance } from '@v2/components/atoms/SActionButton/SActionButton.styles';
import { ReactNode } from 'react';

import { BoxProps } from '@mui/material';

import { SButtonProps } from '../../../../atoms/SButton/types';

export interface IModalButton extends Omit<SButtonProps, 'variant'> {
  appearance?: ActionButtonAppearance;
  text?: ReactNode;
  arrowNext?: boolean;
  arrowBack?: boolean;
  variant?: 'contained' | 'outlined' | 'text';
}

export interface SModalHeaderProps extends BoxProps {
  modalName?: string;
  loading?: boolean;
  buttons?: IModalButton[];
  onClose?: () => void;
}
