import { FormControlProps } from '@mui/material';
import type { ReactNode } from 'react';

export interface SRadioProps<T = any>
  extends Omit<FormControlProps, 'onChange' | 'error' | 'size'> {
  label?: string;
  options?: T[];
  value?: T | null;
  onChange?: (value: T | null) => void;
  getOptionLabel: (option: T) => string;
  getOptionDescription?: (option: T) => ReactNode;
  getOptionValue: (option: T) => string | number | boolean;
  error?: boolean | string;
  errorMessage?: string;
  size?: 'small' | 'medium';
  /** Enable text-to-speech buttons for each option (accessibility for users who cannot read) */
  enableSpeak?: boolean;
}
