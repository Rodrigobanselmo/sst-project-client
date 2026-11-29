import { SxProps, Theme } from '@mui/material';

export const userModalSx: SxProps<Theme> = {
  bgcolor: 'background.paper',
  color: 'text.primary',
  borderRadius: '24px',
  border: '1px solid',
  borderColor: 'divider',
  boxSizing: 'border-box',
  '& .MuiOutlinedInput-root': { borderRadius: '20px' },
  '& .MuiInputBase-input': { color: 'text.primary' },
  '& .MuiFormControl-root': { minWidth: '0 !important', maxWidth: '100%' },
  '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
  '& .MuiFormControlLabel-label': { color: 'text.primary' },
};
