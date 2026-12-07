import React, { useId, useState } from 'react';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { Box, ButtonBase, Collapse, Typography } from '@mui/material';

/** Compact disclosure; children stay mounted so drafts and open tools survive. */
export function RiskEditorSection({
  title,
  description,
  variant = 'pill',
  children,
  toolbar,
  toolbarBelowTitle = false,
  toolbarInline = false,
  defaultExpanded = false,
  expanded: controlledExpanded,
  onExpandedChange,
}: {
  title: string;
  description?: string;
  variant?: 'pill' | 'line';
  children?: React.ReactNode;
  /** Tools remain accessible in both disclosure layouts. */
  toolbar?: React.ReactNode;
  toolbarBelowTitle?: boolean;
  toolbarInline?: boolean;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}) {
  const [internalExpanded, setExpanded] = useState(defaultExpanded);
  const expanded = controlledExpanded ?? internalExpanded;
  const id = useId();
  return (
    <Box sx={{ width: '100%', minWidth: 0 }}>
      <Box
        sx={
          toolbar
            ? {
                display: 'flex',
                flexWrap: toolbarInline ? { xs: 'wrap', sm: 'nowrap' } : 'wrap',
                alignItems: 'center',
                border: expanded ? 0 : '1px solid',
                borderColor: 'divider',
                borderRadius: expanded
                  ? 0
                  : toolbarInline
                    ? { xs: '24px', sm: '999px' }
                    : '999px',
                px: expanded ? 0 : 6,
                py: expanded ? 0 : 3,
                gap: 4,
              }
            : undefined
        }
      >
        <ButtonBase
          type="button"
          aria-expanded={expanded}
          aria-controls={children ? id : undefined}
          onClick={() => {
            setExpanded(!expanded);
            onExpandedChange?.(!expanded);
          }}
          sx={{
            width: toolbarInline
              ? 'auto'
              : toolbar && !expanded && !toolbarBelowTitle
                ? 'auto'
                : '100%',
            ...(toolbarInline ? { flex: '1 1 auto', minWidth: 0 } : {}),
            justifyContent: 'flex-start',
            textAlign: 'left',
            gap: 3,
            py: 5,
            px: 8,
            color: 'text.primary',
            border: toolbar || variant === 'line' ? 0 : '1px solid',
            borderBottom:
              variant === 'line'
                ? '3px solid'
                : toolbar && expanded
                  ? '1px solid'
                  : undefined,
            borderColor: expanded ? 'transparent' : 'divider',
            borderBottomColor: variant === 'line' ? 'text.primary' : 'divider',
            borderRadius: variant === 'line' || expanded ? 0 : '999px',
            transition: 'background-color 180ms ease, border-color 180ms ease',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
            '&:hover': {
              bgcolor: 'transparent',
              borderColor: expanded ? 'transparent' : 'text.secondary',
              borderBottomColor:
                variant === 'line'
                  ? 'text.primary'
                  : expanded
                    ? 'text.secondary'
                    : undefined,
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
        {toolbar && (
          <Box
            sx={{
              flex: toolbarInline
                ? '0 1 auto'
                : toolbarBelowTitle
                  ? '1 1 auto'
                  : '1 1 700px',
              minWidth: 0,
              width: toolbarInline ? 'auto' : '100%',
              py: toolbarInline ? 0 : expanded ? 6 : 0,
            }}
          >
            {toolbar}
          </Box>
        )}
      </Box>
      {children && (
        <Collapse in={expanded}>
          <Box id={id} sx={{ py: 6, pl: { xs: 2, sm: 12 }, pr: 2 }}>
            {children}
          </Box>
        </Collapse>
      )}
    </Box>
  );
}
