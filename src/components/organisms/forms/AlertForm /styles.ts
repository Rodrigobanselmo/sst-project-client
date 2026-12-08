import { Box, styled } from '@mui/material';

export const STBox = styled(Box)(({ theme }) => ({
  color: theme.palette.text.primary,
  '& .MuiSelect-select .MuiTypography-root': {
    color: theme.palette.text.secondary,
  },
  '& .MuiSelect-icon': { color: theme.palette.text.secondary },
}));
