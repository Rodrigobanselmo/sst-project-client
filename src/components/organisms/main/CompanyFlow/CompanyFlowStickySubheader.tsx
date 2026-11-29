import { ReactNode } from 'react';

import { Box } from '@mui/material';

import {
  COMPANY_FLOW_MODULE_TABS_HEIGHT,
  COMPANY_FLOW_STICKY_SUBHEADER_Z_INDEX,
} from './company-flow-layout.constants';

type Props = {
  children: ReactNode;
  /** Cola abaixo das abas do módulo (Caracterização, Documentos, etc.). */
  belowModuleTabs?: boolean;
  shieldRows?: boolean;
  dividerWidth?: number;
  dividerColor?: string;
};

export function CompanyFlowStickySubheader({
  children,
  belowModuleTabs = false,
  shieldRows = false,
  dividerWidth = 1,
  dividerColor = 'divider',
}: Props): JSX.Element {
  return (
    <Box
      sx={{
        position: 'sticky',
        top: belowModuleTabs ? COMPANY_FLOW_MODULE_TABS_HEIGHT : 0,
        zIndex: COMPANY_FLOW_STICKY_SUBHEADER_Z_INDEX,
        bgcolor: 'background.default',
        pb: belowModuleTabs ? 1 : 0,
        ...(shieldRows && {
          isolation: 'isolate',
          pb: '8px',
          mb: '8px',
          '&::after': {
            content: '""',
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: '8px',
            bgcolor: 'background.default',
            borderBottom: `${dividerWidth}px solid`,
            borderColor: dividerColor,
            pointerEvents: 'none',
          },
        }),
        ...(belowModuleTabs && !shieldRows && {
          boxShadow: (theme) => `0 1px 0 ${theme.palette.divider}`,
        }),
      }}
    >
      {children}
    </Box>
  );
}
