import { Box } from '@mui/material';
import { ReactNode } from 'react';

export function SummaryDisclosure({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <Box component="details" open={defaultOpen} sx={{ mb: 6, minWidth: 0 }}>
      <Box
        component="summary"
        sx={{
          cursor: 'pointer',
          color: 'text.primary',
          fontSize: 15,
          fontWeight: 600,
          lineHeight: 1.5,
          borderRadius: '4px',
          '&:hover': { color: 'primary.main' },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: '3px',
          },
        }}
      >
        {title}
      </Box>
      <Box sx={{ pl: 8, pt: 4, minWidth: 0 }}>{children}</Box>
    </Box>
  );
}
