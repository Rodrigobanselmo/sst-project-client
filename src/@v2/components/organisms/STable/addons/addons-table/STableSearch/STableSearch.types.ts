import { BoxProps } from '@mui/material';
import { SInputProps } from 'components/atoms/SInput/types';

export type STableSearchProps = {
  inputProps?: SInputProps;
  onSearch: (value: string) => void;
  search?: string;
  autoFocus?: boolean;
  mb?: BoxProps['mb'];
  /** Opt-in optical glass shell. Default false; protected form routes always retain the previous finish. */
  glass?: boolean;
};
