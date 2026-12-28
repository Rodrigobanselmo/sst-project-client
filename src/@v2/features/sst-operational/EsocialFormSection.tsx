import { ReactNode } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Typography,
} from '@mui/material';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';

/** Scoped to these forms; preserves the application's rounded editor geometry. */
export const esocialFormFieldsSx = {
  ...hierarchyEditorFieldsSx,
  '& .MuiOutlinedInput-root': {
    ...hierarchyEditorFieldsSx['& .MuiOutlinedInput-root'],
    backgroundColor: 'background.paper',
    '&:hover': { backgroundColor: 'background.paper' },
  },
  '& .MuiInputBase-input': {
    backgroundColor: 'transparent',
    borderRadius: 'inherit',
  },
  color: 'text.primary',
  '&& .MuiFormHelperText-root:not(.Mui-error)': { color: 'text.secondary' },
};

export function EsocialFormSection({
  title,
  headerAction,
  children,
  expanded,
  onChange,
  emphasize = false,
}: {
  title: string;
  emphasize?: boolean;
  headerAction?: ReactNode;
  children: ReactNode;
  expanded?: boolean;
  onChange?: (expanded: boolean) => void;
}) {
  const summary = (
    <AccordionSummary
      expandIcon={<ChevronRightRounded />}
      sx={{
        px: 8,
        minHeight: '44px',
        justifyContent: 'flex-start',
        '& .MuiAccordionSummary-content': {
          flexGrow: 0,
          flexShrink: 1,
          minWidth: 0,
          my: 4,
          order: 1,
        },
        '& .MuiAccordionSummary-expandIconWrapper': {
          mr: 3,
          color: emphasize ? 'primary.main' : 'text.primary',
          transform: 'rotate(0deg)',
        },
        '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
          transform: 'rotate(90deg)',
        },
      }}
    >
      <Typography variant="body2" color={emphasize ? "primary.main" : "text.primary"} fontWeight={700}>
        {title}
      </Typography>
    </AccordionSummary>
  );
  return (
    <Accordion
      disableGutters
      elevation={0}
      expanded={expanded}
      onChange={onChange ? (_, open) => onChange(open) : undefined}
      sx={{
        border: 0,
        minWidth: 0,
        width: '100%',
        maxWidth: 'calc(100vw - 32px)',
        backgroundColor: 'transparent',
        color: 'text.primary',
        boxShadow: 'none',
        mt: 4,
        '&::before': { display: 'none' },
      }}
    >
      {headerAction ? (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {summary}
          <Box sx={{ ml: 2 }}>{headerAction}</Box>
        </Box>
      ) : (
        summary
      )}
      <AccordionDetails sx={{ p: 8 }}>
        <Box sx={esocialFormFieldsSx}>{children}</Box>
      </AccordionDetails>
    </Accordion>
  );
}
