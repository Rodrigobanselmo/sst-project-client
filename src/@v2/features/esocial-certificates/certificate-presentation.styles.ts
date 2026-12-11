import type { SystemStyleObject, Theme } from '@mui/system';
import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';
export const certificatePageSx: SystemStyleObject<Theme> = {
  ...outlinedMaterialTableSx,
  color: 'text.primary',
  '& .MuiPaper-root:not(.MuiAlert-root)': { bgcolor: 'transparent', backgroundImage: 'none', boxShadow: 'none', borderRadius: '20px' },
  '& .MuiTypography-body2, & .MuiTypography-caption': { color: 'text.secondary' },
  '& .MuiTypography-h6': { color: 'text.primary', fontSize: 16, fontWeight: 400 },
};
