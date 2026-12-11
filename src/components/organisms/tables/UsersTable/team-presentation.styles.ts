import type { SystemStyleObject } from '@mui/system';
import type { Theme } from '@mui/material';
import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';

export const teamSurfaceSx: SystemStyleObject<Theme> = {
  ...outlinedMaterialTableSx,
  color: 'text.primary', bgcolor: 'transparent', backgroundImage: 'none', boxShadow: 'none',
  '& .MuiTypography-root, & .MuiFormLabel-root, & .MuiInputBase-root': { color: 'text.primary' },
  '& .MuiTypography-caption, & .MuiFormHelperText-root': { color: 'text.secondary' },
  '&& [data-table-pagination] [data-pagination-item]': {
    borderRadius: '50%', width: 30, minWidth: 30, maxWidth: 30, height: 30, minHeight: 30, maxHeight: 30, p: 0, boxShadow: 'none',
  },
};
