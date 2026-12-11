import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material';
import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';
export const frpsLibraryPresentationSx: SystemStyleObject<Theme> = {
  ...outlinedMaterialTableSx,
  '& .MuiTableContainer-root': { bgcolor: 'transparent', boxShadow: 'none', border: 0, borderRadius: 0, '@media (max-width: 1800px)': { overflowX: 'auto' } },
  '& .MuiChip-root': { bgcolor: 'transparent', border: 0, borderRadius: 0, height: 'auto', color: 'text.secondary', whiteSpace: 'normal', '& .MuiChip-label': { px: 0, color: 'inherit !important', whiteSpace: 'normal' } },
  '& .MuiChip-colorSuccess': { color: 'success.main' },
  '& .MuiChip-colorWarning': { color: 'warning.main' },
  '& .MuiChip-colorError': { color: 'error.main' },
  '& .MuiTableHead-root .MuiTableCell-root': { bgcolor: 'background.default', color: 'text.primary', fontWeight: 700, borderBottom: '2px solid', borderColor: 'text.primary', '@media (max-width: 1800px)': { position: 'static' } },
  '& .MuiTableCell-root': { overflowWrap: 'break-word' },
  '& .MuiPagination-root .MuiPaginationItem-root': { borderRadius: '50%', width: '32px', height: '32px', minWidth: '32px', maxWidth: '32px', p: 0 },
};

export const frpsLibraryDialogSx: SystemStyleObject<Theme> = { '& .MuiButton-root.Mui-disabled': { opacity: 0.5 }, '& .MuiDialogTitle-root': { px: 12, py: 10, fontWeight: 400 }, '& .MuiDialogContent-root': { px: 12, py: 10, display: 'flex', flexDirection: 'column', gap: '16px' }, '& .MuiTypography-subtitle1, & .MuiTypography-subtitle2': { fontWeight: 400 }, '& .MuiChip-root': { borderRadius: 0, bgcolor: 'transparent', border: 0 } };
