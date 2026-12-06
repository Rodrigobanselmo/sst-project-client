import type { SxProps, Theme } from '@mui/material';

export const sectionTableHeaderSx: SxProps<Theme> = (theme) => ({
  borderBottom: '2px solid',
  borderColor: theme.palette.mode === 'dark' ? 'common.white' : 'text.primary',
  '& > *': {
    color: theme.palette.mode === 'dark' ? 'common.white' : 'text.primary',
    fontWeight: 700,
  },
});
