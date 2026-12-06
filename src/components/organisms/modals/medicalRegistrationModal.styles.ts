import { floatingFieldSx } from 'components/molecules/form/floating-field.styles';
import { SxProps, Theme } from '@mui/material';

export const medicalRegistrationModalSx: SxProps<Theme> = {
  width: 'min(560px, calc(100vw - 32px))',
  minWidth: '0 !important',
  maxWidth: 'calc(100vw - 32px) !important',
  boxSizing: 'border-box',
  borderRadius: '24px',
  border: '1px solid',
  borderColor: 'divider',
  color: 'text.primary',
  '& .MuiOutlinedInput-root': { borderRadius: '20px' },
  '& .MuiInputBase-input': { color: 'text.primary' },
  '& .MuiInputLabel-root, & label': { color: 'text.secondary' },
  '& .MuiFormControl-root': { minWidth: '0 !important', width: '100%' },
  '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
  ...floatingFieldSx,
};

export const medicalRegistrationHeaderSx: SxProps<Theme> = {
  '& > div:first-of-type > div:first-of-type': {
    borderRadius: '999px',
    flexShrink: 0,
  },
};
