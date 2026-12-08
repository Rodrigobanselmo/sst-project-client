import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';

/** Rounded editor styling scoped to model creation and editing. */
export function FormModelEditorSurface({ children }: { children: ReactNode }) {
  return (
    <Box
      sx={{
        ...hierarchyEditorFieldsSx,
        color: 'text.primary',
        '&& .MuiAccordion-root': {
          // The legacy MuiAccordion theme declares 8px with !important.
          borderRadius: '24px !important',
          '&::before': { display: 'none' },
        },
        '& .form-question-group-header': {
          borderRadius: '999px',
          border: '1px solid',
          borderColor: 'divider',
          py: 3,
        },
        '& [data-form-editor] > .MuiBox-root': { borderRadius: '24px' },
        '& .MuiAlert-root': { borderRadius: '24px' },
      }}
    >
      {children}
    </Box>
  );
}
