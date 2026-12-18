import { forwardRef, ReactNode } from 'react';
import { Box, BoxProps } from '@mui/material';

/** Search stays at the start; toolbar actions share one wrapping end-aligned group. */
export const SSearchActionBar = forwardRef<
  HTMLDivElement,
  BoxProps & { search?: ReactNode }
>(function SSearchActionBar({ search, children, ...props }, ref) {
  return (
    <Box
      ref={ref}
      display="flex"
      alignItems="center"
      flexWrap="wrap"
      gap={4}
      {...props}
    >
      {search}
      {children && (
        <Box
          data-search-toolbar-actions="true"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
            flex: '0 1 auto',
            ml: 'auto',
            minWidth: 0,
            maxWidth: '100%',
            gap: 4,
          }}
        >
          {children}
        </Box>
      )}
    </Box>
  );
});
