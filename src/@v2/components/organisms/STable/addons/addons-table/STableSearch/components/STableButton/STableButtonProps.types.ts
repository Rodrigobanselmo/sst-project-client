import { BoxProps } from '@mui/material';
import { SButtonProps } from '@v2/components/atoms/SButton/SButton.types';
import { SInputProps } from 'components/atoms/SInput/types';
import { ReactNode } from 'react';

export type STableButtonProps = SButtonProps & { command?: boolean };
