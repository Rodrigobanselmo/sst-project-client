import { PropsWithChildren } from 'react';
import { Box } from '@mui/material';

/** Native disclosures keep drafts and child state mounted when collapsed. */
export function ExecutionDisclosure({
  title,
  fontSize,
  children,
}: PropsWithChildren<{ title: string; fontSize: number }>) {
  return (
    <Box
      component="details"
      open
      sx={{
        ml: { xs: '8px', sm: '16px' },
        pl: { xs: '4px', sm: '8px' },
        minWidth: 0,
        '& > summary': {
          cursor: 'pointer',
          fontSize: `${fontSize}px`,
          fontWeight: 700,
          lineHeight: 1.45,
          color: 'text.primary',
          overflowWrap: 'anywhere',
          py: '8px',
          borderBottom: '1px solid',
          borderColor: 'divider',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: '3px',
          },
        },
      }}
    >
      <Box component="summary">{title}</Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          pt: '8px',
          pb: '12px',
          minWidth: 0,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
