import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';

/** Shared presentation for the question and question-set library pickers. */
export const preliminaryLibraryDialogSx = {
  ...hierarchyEditorFieldsSx,
  borderRadius: '24px',
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'background.paper',
  backgroundImage: 'none',
  color: 'text.primary',
  m: { xs: 4, sm: 16 },
  width: { xs: 'calc(100% - 16px)', sm: 'calc(100% - 64px)' },
  '& .MuiDialogTitle-root': { color: 'text.primary', fontWeight: 700, fontSize: 18 },
  '& .MuiDialogContent-root': { px: { xs: 8, sm: 12 } },
  '& .MuiDialogActions-root': { px: 12, py: 8 },
  '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
  '& .MuiInputBase-root': { color: 'text.primary' },
  '& .MuiTableContainer-root': { overflowX: 'auto' },
  '& .MuiTable-root': {
    minWidth: 640,
    borderCollapse: 'separate',
    borderSpacing: '0 8px',
  },
  '& .MuiTableCell-root': { color: 'text.primary', borderColor: 'divider', py: 5 },
  '& .MuiTableCell-head': { fontWeight: 600 },
  '& .MuiTableBody-root .MuiTableCell-root': {
    borderTop: '1px solid',
    borderColor: 'divider',
    backgroundColor: 'background.default',
    '&:first-of-type': {
      borderLeft: '1px solid',
      borderColor: 'divider',
      borderRadius: '18px 0 0 18px',
    },
    '&:last-of-type': {
      borderRight: '1px solid',
      borderColor: 'divider',
      borderRadius: '0 18px 18px 0',
    },
  },
  '& .MuiChip-root': {
    borderRadius: '999px',
    color: 'text.secondary',
    borderColor: 'divider',
  },
  '& .MuiTablePagination-root': { color: 'text.primary' },
  '& .MuiTablePagination-displayedRows': { color: 'text.secondary' },
  '& .MuiTablePagination-actions .MuiIconButton-root': { color: 'text.primary' },
  '& .MuiTablePagination-actions .MuiIconButton-root.Mui-disabled': { color: 'text.disabled' },
};
