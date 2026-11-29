import React, { useId, useState } from 'react';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { Box, ButtonBase, Collapse, Typography } from '@mui/material';

/** Compact disclosure; children stay mounted so drafts and open tools survive. */
export function RiskEditorSection({
  title,
  description,
  variant = 'pill',
  children,
  defaultExpanded = false,
  expanded: controlledExpanded,
  onExpandedChange,
}: {
  title: string;
  description?: string;
  variant?: 'pill' | 'line';
  children: React.ReactNode;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}) {
  const [internalExpanded, setExpanded] = useState(defaultExpanded);
  const expanded = controlledExpanded ?? internalExpanded;
  const id = useId();
  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      <ButtonBase
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => {
          setExpanded(!expanded);
          onExpandedChange?.(!expanded);
        }}
        sx={{
          width: '100%',
          justifyContent: 'flex-start',
          textAlign: 'left',
          gap: 3,
          py: 5,
          px: 8,
          color: 'text.primary',
          border: variant === 'line' ? 0 : '1px solid',
          borderBottom: variant === 'line' ? '3px solid' : undefined,
          borderColor: expanded ? 'transparent' : 'divider',
          borderBottomColor: variant === 'line' ? 'text.primary' : 'divider',
          borderRadius: variant === 'line' || expanded ? 0 : '999px',
          transition: 'background-color 180ms ease, border-color 180ms ease',
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          '&:hover': {
            bgcolor: 'transparent',
            borderColor: expanded ? 'transparent' : 'text.secondary',
            borderBottomColor: variant === 'line' ? 'text.primary' : expanded ? 'text.secondary' : undefined,
          },
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
          },
        }}
      >
        <ChevronRightRoundedIcon
          sx={{
            fontSize: 20,
            flexShrink: 0,
            transform: expanded ? 'rotate(90deg)' : 'none',
          }}
        />
        <Box>
          <Typography
            sx={{
              fontSize: 14,
              fontWeight: 600,
              '&&': { color: 'text.primary' },
            }}
          >
            {title}
          </Typography>
          {description && (
            <Typography
              sx={{ fontSize: 12, '&&': { color: 'text.secondary' } }}
            >
              {description}
            </Typography>
          )}
        </Box>
      </ButtonBase>
      <Collapse in={expanded}>
        <Box id={id} sx={{ py: 6, pl: { xs: 2, sm: 12 }, pr: 2 }}>
          {children}
        </Box>
      </Collapse>
    </Box>
  );
}
