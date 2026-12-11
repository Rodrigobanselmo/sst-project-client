import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';
import type { SxProps, Theme } from '@mui/material';

export const biologicalIndicatorSurfaceSx: SxProps<Theme> = {
  ...outlinedMaterialTableSx,
  '& .MuiDialogTitle-root, & .MuiTypography-h6': { color: 'text.primary', fontWeight: 600 },
  color: 'text.primary',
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

export const biologicalIndicatorDialogSx: SxProps<Theme> = {
  ...biologicalIndicatorSurfaceSx,
  '& .MuiDialog-paper': { color: 'text.primary', bgcolor: 'background.paper', backgroundImage: 'none' },
  '& .MuiDialogContentText-root': { color: 'text.secondary' },
};
