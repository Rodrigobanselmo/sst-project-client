import { floatingFieldSx } from 'components/molecules/form/floating-field.styles';

export const employeeModalSx = {
  ...floatingFieldSx,
  borderRadius: '24px',
  color: 'text.primary',
  '& .MuiOutlinedInput-root': { borderRadius: '20px' },
  '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
  '& .MuiFormControlLabel-label': { color: 'text.primary', fontWeight: 400 },
  '& .MuiInputBase-input': { color: 'text.primary' },
  '& .MuiInputBase-input.Mui-disabled': { WebkitTextFillColor: 'text.secondary' },
  '& .table-row-text': { color: 'text.primary', fontWeight: 400 },
  '& .MuiFormHelperText-root:not(.Mui-error)': { color: 'text.secondary' },
  '@media (max-width:600px)': {
    '& .MuiFormControl-root': { minWidth: '0 !important', maxWidth: '100%' },
  },
};

export const employeeModalHeaderSx = {
  '& > div:first-of-type > div:first-of-type': { borderRadius: '999px' },
};
