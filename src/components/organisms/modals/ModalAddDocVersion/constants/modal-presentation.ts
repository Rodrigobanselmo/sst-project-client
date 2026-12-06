import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';

export const documentVersionModalSx = {
  ...hierarchyEditorFieldsSx,
  borderRadius: '28px',
  color: 'text.primary',
  '& .MuiTypography-root': { color: 'text.primary' },
  '& .MuiFormLabel-root': { color: 'text.secondary' },
  '& .MuiAlert-root': { borderRadius: '24px' },
};

export const documentVersionTagSx = {
  borderRadius: '999px',
  borderColor: 'divider',
  color: 'text.primary',
  backgroundColor: 'background.paper',
  px: '12px',
  py: '4px',
  gap: '4px',
  flexShrink: 0,
  '& .MuiSvgIcon-root': { color: 'inherit' },
};
