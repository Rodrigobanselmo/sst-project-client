import { Box, styled, SxProps, Theme } from '@mui/material';

export const profilePanelSx: SxProps<Theme> = {
  bgcolor: 'transparent',
  color: 'text.primary',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '24px',
  p: { xs: 5, md: 8 },
};

export const profileListSx: SxProps<Theme> = {
  bgcolor: 'transparent',
  borderRadius: '20px',
  borderWidth: '1px',
  borderColor: 'divider',
  '& > div + div > div': {
    backgroundColor: 'transparent',
    borderRadius: '16px',
    borderColor: 'divider',
    py: 2,
  },
  '& .MuiTypography-root': { color: 'text.primary' },
};

export const STBox = styled(Box)(({ theme }) => ({
  color: theme.palette.text.primary,
  '& .MuiFormLabel-root, & .MuiFormControlLabel-label': {
    color: theme.palette.text.primary,
  },
  '& .MuiTypography-root': { color: theme.palette.text.primary },
  '&&&& .MuiOutlinedInput-root': {
    backgroundColor: 'transparent',
    borderRadius: '20px',
    boxShadow: 'none',
  },
  '&&&& .MuiOutlinedInput-notchedOutline': {
    border: `1px solid ${theme.palette.divider} !important`,
  },
  '&&&& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.text.secondary,
  },
  '&&&& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main,
    borderWidth: '2px',
  },
  '&& .MuiInputBase-input': { color: theme.palette.text.primary },
  '&& .MuiInputBase-input.Mui-disabled': {
    WebkitTextFillColor: theme.palette.text.secondary,
  },
  '&& input:disabled, && input[readonly]': {
    color: theme.palette.text.secondary,
    WebkitTextFillColor: theme.palette.text.secondary,
    opacity: 1,
  },
  '&& input::placeholder': { color: theme.palette.text.secondary, opacity: 1 },
  '&& input[name="email"]': {
    color: `${theme.palette.text.primary} !important`,
    WebkitTextFillColor: theme.palette.text.primary,
  },
  ...(theme.palette.mode === 'dark' && {
    '&&&& input:disabled, &&&& input[readonly], &&&& input[name="email"]': {
      color: `${theme.palette.primary.main} !important`,
      WebkitTextFillColor: `${theme.palette.primary.main} !important`,
      opacity: '1 !important',
    },
  }),
  '&& [data-pagination-item][aria-current="page"], && [data-pagination-item][aria-current="page"] .MuiTypography-root':
    {
      color: '#000',
    },
  '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
}));
