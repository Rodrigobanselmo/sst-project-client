import type { Theme } from '@mui/material';

/** Empty field labels are quiet; populated/focused labels remain clearly identifiable. */
export const floatingFieldSx = {
  '& .MuiInputLabel-root.MuiInputLabel-shrink:not(.Mui-error)': {
    color: (theme: Theme) => theme.palette.mode === 'dark' ? theme.palette.common.white : theme.palette.text.primary,
    fontWeight: 400,
  },
  '& input::placeholder, & textarea::placeholder': { color: 'text.secondary', opacity: 1 },
};
