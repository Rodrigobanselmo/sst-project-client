import type { SxProps, Theme } from '@mui/material';

/** Local visual rules for the assistant; semantic status colors remain explicit. */
export const assistantPageSx: SxProps<Theme> = {
  color: 'text.primary',
  '& .MuiButton-root': {
    borderRadius: '999px', textTransform: 'none', boxShadow: 'none', px: 6,
  },
  '& .MuiFormControlLabel-label, & .MuiInputLabel-root, & .MuiFormLabel-root': {
    color: 'text.primary',
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiOutlinedInput-root': {
    borderRadius: '999px', boxShadow: 'none',
    '&.MuiInputBase-multiline': { borderRadius: '24px' },
  },
  '& .MuiOutlinedInput-notchedOutline': { borderRadius: 'inherit' },
  '& .MuiCheckbox-root:not(.Mui-checked):not(.Mui-disabled)': { color: 'text.secondary' },
  '&& .MuiCard-root, && .MuiAccordion-root': {
    borderRadius: '24px', backgroundColor: 'transparent', backgroundImage: 'none',
    boxShadow: 'none', border: '1px solid', borderColor: 'divider',
  },
  '& .MuiCardActionArea-root': { borderRadius: 'inherit' },
  '& .MuiCardActionArea-focusHighlight': { backgroundColor: 'transparent' },
  '& .MuiCardContent-root': { px: 8, py: 6, '&:last-child': { pb: 6 } },
  // The legacy theme forces an 8px radius with !important. Override only here.
  '&&& .MuiAccordion-root.MuiAccordion-rounded': { borderRadius: '24px !important' },
  '& .MuiAlertTitle-root': { color: 'inherit', fontWeight: 700 },
  '& .MuiAccordion-root::before': { display: 'none' },
  '&& .MuiAccordionSummary-root': { px: 8, py: 4 },
  '&& .MuiAccordionDetails-root': { px: 8, pb: 6 },
  '& .MuiAccordionSummary-root .MuiTypography-root': { color: 'text.primary' },
  '& .MuiAlert-root': { borderRadius: '24px', px: 8, py: 4, alignItems: 'center' },
  '& .MuiChip-root': { borderRadius: '999px' },
  '& .MuiTableContainer-root': { backgroundColor: 'transparent', boxShadow: 'none', border: 0 },
  '& .MuiTable-root': { borderCollapse: 'separate', borderSpacing: '0 8px' },
  '& .MuiTableCell-head': {
    color: 'text.primary', fontWeight: 700, borderBottom: '2px solid',
    borderBottomColor: 'text.primary', backgroundColor: 'transparent', pb: 2,
  },
  '& .MuiTableBody-root .MuiTableRow-root': { backgroundColor: 'transparent' },
  '& .MuiTableCell-body': {
    color: 'text.secondary', backgroundColor: 'transparent',
    borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider', py: 5,
    '&:first-of-type': { borderLeft: '1px solid', borderColor: 'divider', borderTopLeftRadius: '32px', borderBottomLeftRadius: '32px' },
    '&:last-child': { borderRight: '1px solid', borderColor: 'divider', borderTopRightRadius: '32px', borderBottomRightRadius: '32px' },
  },
};

export const assistantDialogSx: SxProps<Theme> = {
  ...assistantPageSx,
  '& .MuiDialog-paper': { borderRadius: '24px', backgroundImage: 'none' },
};
