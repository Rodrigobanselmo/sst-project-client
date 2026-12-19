import { Box, BoxProps } from '@mui/material';
import { ReactNode } from 'react';

import { toolbarOpticalGlassSx } from 'configs/theme/toolbar-glass';

type SToolbarBarProps = BoxProps & {
  search?: ReactNode;
  searchSx?: BoxProps['sx'];
};

/** Official optical-glass container for operational toolbar controls. */
export function SToolbarBar({
  search,
  searchSx,
  children,
  sx,
  ...props
}: SToolbarBarProps) {
  return (
    <Box
      data-toolbar-glass="true"
      data-toolbar-finish="optical"
      sx={[toolbarOpticalGlassSx, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}
      {...props}
    >
      {search ? (
        <Box
          data-toolbar-glass-search="true"
          sx={[
            {
              flex: '1 1 340px',
              minWidth: { xs: '100%', sm: 340 },
              maxWidth: { xs: '100%', md: 420 },
            },
            ...(Array.isArray(searchSx)
              ? searchSx
              : searchSx
                ? [searchSx]
                : []),
          ]}
        >
          {search}
        </Box>
      ) : null}
      {search && children ? (
        <Box
          data-toolbar-glass-actions="true"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
            flex: '1 1 480px',
            ml: 'auto',
            minWidth: 0,
            maxWidth: '100%',
            gap: 4,
          }}
        >
          {children}
        </Box>
      ) : (
        children
      )}
    </Box>
  );
}
