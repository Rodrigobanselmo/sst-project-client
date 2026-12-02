import type { Theme } from '@mui/material/styles';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';

/** Consistent local finish for application creation and editing. */
export const formApplicationFieldsSx = {
  ...hierarchyEditorFieldsSx,
  color: 'text.primary',
  '& .MuiButton-root': { borderRadius: '999px' },
  '& .MuiFormControlLabel-label': { color: 'text.primary' },
  '& .MuiFormControlLabel-label.Mui-disabled': { color: 'text.secondary' },
  '& .MuiInputBase-input.Mui-disabled': {
    WebkitTextFillColor: (theme: Theme) => theme.palette.text.secondary,
  },
  '& .MuiAccordion-root': { borderRadius: '24px !important' },
  '& [data-form-editor] > .MuiBox-root': { borderRadius: '24px' },
  '& .MuiInput-root': {
    borderRadius: '999px',
    border: '1px solid',
    borderColor: 'divider',
    backgroundColor: 'background.paper',
    px: 6,
    minHeight: 36,
    '&:before, &:after': { display: 'none' },
    '&.Mui-focused': { borderColor: 'primary.main' },
    '&.MuiInputBase-multiline': { borderRadius: '24px' },
  },
  '& [data-form-markdown] > .MuiBox-root:first-of-type': {
    borderRadius: '24px 24px 0 0',
    px: 6,
  },
  '& [data-form-markdown] .MuiOutlinedInput-root.MuiInputBase-multiline': {
    borderRadius: '0 0 24px 24px',
  },
};
