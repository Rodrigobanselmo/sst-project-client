import { Box } from '@mui/material';
import { PropsWithChildren } from 'react';

/** Acabamento local dos formulários de troca de status. */
export const ActionPlanStatusFormContent = ({
  children,
}: PropsWithChildren) => (
  <Box
    sx={{
      minHeight: 0,
      overflowY: 'auto',
      maxHeight: '60dvh',
      px: 1,
      py: 4,
      '& .MuiOutlinedInput-root': {
        borderRadius: '999px',
        color: 'text.primary',
        backgroundColor: 'transparent',
        '& fieldset': { borderColor: 'divider' },
        '&:hover fieldset': { borderColor: 'text.secondary' },
      },
      '& .MuiOutlinedInput-root.MuiInputBase-multiline': {
        borderRadius: '20px',
      },
      '& .MuiInputLabel-root': { color: 'text.secondary' },
      '& .MuiInputLabel-root.Mui-focused': { color: 'text.primary' },
      '& .MuiInputLabel-root.Mui-error, & .MuiFormHelperText-root.Mui-error': {
        color: 'error.main',
      },
      '& input::placeholder, & textarea::placeholder': {
        color: 'text.secondary',
        opacity: 1,
      },
      '&& .MuiButton-root, && .MuiButton-root > div': {
        borderRadius: '999px',
        color: 'text.primary',
        borderColor: 'divider',
      },
      '& [data-status-photo-section] > div > div:first-of-type': {
        flexWrap: 'wrap',
        gap: 6,
        '& > p': { color: 'text.primary', fontSize: 15 },
      },
      '& [data-status-photo-section] [data-empty-photos]': {
        backgroundColor: 'transparent',
        borderColor: 'divider',
        borderRadius: '20px',
        height: 140,
        '& svg': { color: 'text.secondary' },
      },
    }}
  >
    {children}
  </Box>
);
