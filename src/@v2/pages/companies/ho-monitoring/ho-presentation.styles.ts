import type { SxProps, Theme } from '@mui/material';

export const hoPresentationSx: SxProps<Theme> = {
  color: 'text.primary',
  '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none', boxShadow: 'none', px: 8 },
  '& .MuiFormControlLabel-label, & .MuiFormLabel-root': { color: 'text.primary' },
  '&& .MuiFormHelperText-root': { color: 'text.secondary', lineHeight: 1.5, mt: 3 },
  '&& .MuiFormHelperText-root.Mui-error, && .MuiFormLabel-root.Mui-error': { color: 'error.main' },
  '&& .MuiInputAdornment-root, && .MuiInputAdornment-root .MuiTypography-root': { color: 'text.secondary' },
  '& .MuiOutlinedInput-root': { borderRadius: '999px', '&.MuiInputBase-multiline': { borderRadius: '24px' } },
  '& .MuiOutlinedInput-notchedOutline': { borderRadius: 'inherit' },
  '&& .MuiPaper-outlined': { backgroundColor: 'transparent', backgroundImage: 'none', boxShadow: 'none', borderRadius: '24px' },
  '& .MuiAlert-root': { borderRadius: '24px' },
  '& .MuiChip-root': { borderRadius: '999px' },
  '&& .MuiTableContainer-root, && .MuiTable-root, && .MuiTableRow-root, && .MuiTableCell-root': { backgroundColor: 'transparent' },
  '&& .MuiTableCell-stickyHeader': { position: 'static' },
  '& .MuiCheckbox-root:not(.Mui-checked):not(.Mui-disabled)': { color: 'text.secondary' },
  '& .MuiDialog-paper': { borderRadius: '24px', backgroundImage: 'none', color: 'text.primary' },
  '& .MuiStepLabel-label': { color: 'text.primary' },
  '& .MuiTableCell-root': { color: 'text.primary', borderLeft: 0, borderRight: 0, py: 6 },
  '& .MuiTableCell-head': { fontWeight: 700, borderBottomWidth: '2px' },
};

/** Portal dialogs need their own scope; keep the same presentation as the campaign. */
export const hoDialogSx: SxProps<Theme> = {
  ...hoPresentationSx,
  '& .MuiDialog-paper': {
    borderRadius: '24px', backgroundImage: 'none', color: 'text.primary',
    '&.MuiDialog-paperFullScreen': { borderRadius: 0 },
  },
  '&& .MuiDialogTitle-root': {
    color: 'text.primary', fontWeight: 700, fontSize: { xs: 18, sm: 22 },
    px: { xs: 8, sm: 12 }, py: 10, lineHeight: 1.4,
  },
  '&& .MuiDialogContent-root': {
    px: { xs: 8, sm: 12 }, py: '24px', color: 'text.primary',
    '& > .MuiStack-root': { gap: '20px' },
  },
  '&& .MuiDialogActions-root': {
    px: { xs: 8, sm: 12 }, py: 8, gap: 4, flexWrap: 'wrap',
    borderTop: '1px solid', borderColor: 'divider',
    '& > :not(:first-of-type)': { ml: 0 },
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiButton-root': {
    borderRadius: '999px', textTransform: 'none', boxShadow: 'none',
    px: 8, minHeight: 36,
  },
};
