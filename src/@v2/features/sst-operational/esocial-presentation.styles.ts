import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';

/** Scoped to the eSocial screens and their portaled dialogs. */
export const esocialContentSx = {
  ...hierarchyEditorFieldsSx,
  color: 'text.primary',
  '& .MuiButton-root': { minHeight: '40px', borderRadius: '999px', textTransform: 'none', whiteSpace: 'normal' },
  '& .MuiAlert-root': { borderRadius: '24px' },
  '& .MuiTypography-h6, & .MuiTypography-subtitle1': { fontWeight: 400, color: 'text.primary' },
  '& .MuiAccordion-root': { borderRadius: '24px !important', border: '1px solid', borderColor: 'divider', boxShadow: 'none', backgroundImage: 'none', overflow: 'hidden' },
  '& .MuiAccordion-root::before': { display: 'none' },
  '& .MuiLinearProgress-root': { borderRadius: '999px' },
  '& .MuiTableContainer-root': { borderRadius: '24px' },
  '& .MuiTab-root': { borderRadius: '999px', textTransform: 'none', minHeight: '40px', '&.Mui-selected': { backgroundColor: 'primary.softBackground', color: 'primary.onSoftBackground' } },
  '& .MuiTabs-flexContainer': { gap: '8px', paddingBlock: '4px' },
  '& .MuiTabs-indicator': { display: 'none' },
};

export const esocialDialogSx = {
  ...esocialContentSx,
  borderRadius: '28px',
  backgroundImage: 'none',
};
