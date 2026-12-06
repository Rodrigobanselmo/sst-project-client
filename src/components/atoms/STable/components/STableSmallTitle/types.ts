import { ReactNode } from 'react';

import { BoxProps } from '@mui/material';

export type STableSmallTitleProps = BoxProps & {
  glassAddButton?: boolean;
  content?: ReactNode;
  text?: ReactNode;
  onAddClick?: () => void;
};
