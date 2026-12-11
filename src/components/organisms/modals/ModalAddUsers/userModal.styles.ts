import type { SystemStyleObject } from '@mui/system';
import { Theme } from '@mui/material';

export const userModalSx: SystemStyleObject<Theme> = {
  bgcolor: 'background.paper',
  backgroundImage: 'none',
  '& .MuiTypography-root, & .MuiFormLabel-root, & .MuiFormLabel-root.Mui-focused': { color: 'text.primary' },
  '& .MuiTypography-caption, & .MuiFormHelperText-root': { color: 'text.secondary' },
  '& .MuiTypography-subtitle1, & .MuiTypography-subtitle2, & legend': { color: 'text.primary', fontWeight: 400 },
  '& .MuiInputLabel-root': { color: 'text.primary' },
  '& .MuiCheckbox-root': { borderRadius: '50%' },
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
