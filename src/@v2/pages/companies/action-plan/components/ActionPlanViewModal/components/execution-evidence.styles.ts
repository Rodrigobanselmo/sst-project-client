import { alpha } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import { riskEditorActionSx } from 'configs/theme/risk-editor-action';

/** Local opt-in; existing risk-editor glass language without a yellow action fill. */
export const executionEvidenceControlsSx = {
  ...hierarchyEditorFieldsSx,
  '&& .MuiButton-root': {
    ...riskEditorActionSx['&&'],
    borderRadius: '999px', textTransform: 'none', minHeight: '30px', px: '12px', py: '4px', fontSize: '12px', lineHeight: 1.4,
    border: '1px solid', borderColor: 'divider', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
    backgroundColor: (theme: Theme) => alpha(theme.palette.background.paper, 0.72),
    '&:hover': {...riskEditorActionSx['&&:hover'],borderColor:'text.secondary'},
    '&:focus-visible': riskEditorActionSx['&&:focus-visible'],
    '&.Mui-disabled': riskEditorActionSx['&&.Mui-disabled'],
  },
  '& .MuiTypography-root': {color:'text.primary'},
};
