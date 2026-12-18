import { FC } from 'react';

import { STableSearchContentProps } from './STableSearchContent.types';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';

export const STableSearchContent: FC<STableSearchContentProps> = ({
  children,
}) => {
  return (
    <SFlex
      align="center"
      justify="flex-end"
      gap={4}
      sx={{ flexWrap: 'wrap', minWidth: 0, maxWidth: '100%' }}
    >
      {children}
    </SFlex>
  );
};
