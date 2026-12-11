import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';
import type { SxProps, Theme } from '@mui/material';

export const riskSubTypeSurfaceSx: SxProps<Theme> = {
  ...outlinedMaterialTableSx,
  '& .MuiDialogTitle-root, & .MuiTypography-h6': { color: 'text.primary', fontWeight: 600 },
  color: 'text.primary',
  '& .MuiTypography-h6, & .MuiTypography-h5': { color: 'text.primary', fontWeight: 600 },
  '& table': { borderCollapse: 'separate !important', borderSpacing: '0 6px' },
  '& thead th': { borderBottom: '2px solid', borderColor: 'text.primary', fontWeight: 700, color: 'text.primary' },
  '& tbody td': { borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider', backgroundColor: 'transparent' },
  '& tbody td:first-of-type': { borderLeft: '1px solid', borderLeftColor: 'divider', borderTopLeftRadius: 24, borderBottomLeftRadius: 24 },
  '& tbody td:last-of-type': { borderRight: '1px solid', borderRightColor: 'divider', borderTopRightRadius: 24, borderBottomRightRadius: 24 },
  '& tbody tr:hover td': { borderColor: 'primary.main' },
  '&& .MuiPaginationItem-root.MuiPaginationItem-root': { borderRadius: '50%', width: 30, minWidth: 30, maxWidth: 30, height: 30, boxShadow: 'none' },
  '& .MuiTypography-body1, & .MuiTypography-body2, & .MuiTypography-subtitle1, & .MuiTypography-subtitle2': { color: 'text.primary' },
  '& .MuiTypography-caption': { color: 'text.secondary' },
  '& .MuiInputBase-root, & .MuiInputLabel-root, & .MuiFormControlLabel-label': { color: 'text.primary' },
  '& .MuiFormHelperText-root': { color: 'text.secondary' },
  '& .MuiCheckbox-root:not(.Mui-checked):not(.Mui-disabled)': { color: 'text.secondary' },
  '& .MuiTab-root': { color: 'text.secondary', textTransform: 'none' },
  '& .MuiTab-root.Mui-selected': {
    color: (theme: Theme) =>
      theme.palette.mode === 'dark'
        ? theme.palette.primary.main
        : theme.palette.text.primary,
  },
  '& .MuiAlert-root .MuiTypography-root': { color: 'inherit' },
};

export const riskSubTypeDialogSx: SxProps<Theme> = {
  ...riskSubTypeSurfaceSx,
  '& .MuiDialog-paper': { color: 'text.primary', bgcolor: 'background.paper', backgroundImage: 'none' },
  '& .MuiDialogContentText-root': { color: 'text.secondary' },
};
