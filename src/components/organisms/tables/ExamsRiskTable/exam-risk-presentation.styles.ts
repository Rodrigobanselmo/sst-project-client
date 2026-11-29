import type { SxProps, Theme } from '@mui/material';

/** Presentation scoped to Caracterização → Exames, including expanded comparisons. */
export const examRiskPresentationSx: SxProps<Theme> = {
  color: 'text.primary',
  '& .MuiFormControlLabel-label, & .MuiFormLabel-root': { color: 'text.primary' },
  '& .MuiCheckbox-root:not(.Mui-checked)': { color: 'text.secondary' },
  '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
  '& .MuiButton-root.Mui-disabled': { color: 'text.disabled' },
  '&& .MuiTableContainer-root, && .MuiTable-root, && .MuiTableRow-root, && .MuiTableCell-root': {
    backgroundColor: 'transparent', backgroundImage: 'none', boxShadow: 'none',
  },
  '&& .MuiTableCell-root': { color: 'text.primary', borderLeft: 0, borderRight: 0 },
  '& .MuiTableCell-head': { fontWeight: 700, borderBottomWidth: '2px' },
  '&& .MuiAccordion-root': { backgroundColor: 'transparent', backgroundImage: 'none', boxShadow: 'none' },
};
