import type { SxProps, Theme } from '@mui/material';

export const riskFactorAiResultPaperSx: SxProps<Theme> = {
  borderRadius: '24px',
  m: '12px',
  width: 'calc(100% - 24px)',
  maxHeight: 'calc(100dvh - 24px)',
  bgcolor: 'background.paper',
  color: 'text.main',
  border: '1px solid',
  borderColor: 'divider',
  '& .MuiAlert-root': { borderRadius: '16px' },
  '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
};

export const riskFactorAiResultTitleSx: SxProps<Theme> = {
  p: { xs: 8, sm: 12 },
  color: 'text.main',
  fontSize: { xs: 20, sm: 24 },
  fontWeight: 600,
  lineHeight: 1.4,
  overflowWrap: 'anywhere',
};

export const riskFactorAiResultContentSx: SxProps<Theme> = {
  p: { xs: 8, sm: 12 },
  borderColor: 'divider',
  color: 'text.main',
};

export const riskFactorAiResultActionsSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'flex-end',
  flexWrap: 'wrap',
  gap: 4,
  mt: 8,
  pt: 8,
  borderTop: '1px solid',
  borderColor: 'divider',
};
