import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, ButtonBase, Collapse, Typography } from '@mui/material';
import { ReactNode, useId, useState } from 'react';

import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';

/** Explicit UI-04 section header. Commands are siblings of the collapse button. */
export function SToolbarAccordion({
  title,
  subtitle,
  icon,
  commands,
  search,
  children,
  defaultExpanded = true,
  expanded: controlledExpanded,
  onExpandedChange,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  commands?: ReactNode;
  search?: ReactNode;
  children: ReactNode;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const expanded = controlledExpanded ?? internalExpanded;
  const id = useId();

  return (
    <Box data-toolbar-accordion="true" color="text.primary">
      <SToolbarBar
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          bgcolor: 'background.default',
          flexWrap: 'nowrap',
          gap: 6,
        }}
      >
        <ButtonBase
          id={`${id}-heading`}
          aria-label={subtitle ? title : undefined}
          aria-expanded={expanded}
          aria-controls={`${id}-content`}
          onClick={() => {
            if (controlledExpanded === undefined) setInternalExpanded(!expanded);
            onExpandedChange?.(!expanded);
          }}
          title={title}
          sx={{
            flexShrink: 0,
            maxWidth: { xs: commands || search ? '40%' : '100%', md: 'none' },
            minHeight: subtitle ? 76 : 36,
            gap: 4,
            color: 'text.primary',
            textAlign: 'left',
            '&.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
            },
          }}
        >
          <ChevronRightIcon
            fontSize="small"
            sx={{
              flexShrink: 0,
              transform: expanded ? 'rotate(90deg)' : 'none',
            }}
          />
          {icon}
          {subtitle ? (
            <Box sx={{ minWidth: 0 }}>
              <Typography
                component="span"
                role="heading"
                aria-level={5}
                variant="h5"
                color="text.primary"
                sx={{
                  display: 'block',
                  fontSize: 22,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {title}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontWeight: 400 }}
              >
                {subtitle}
              </Typography>
            </Box>
          ) : (
            <Typography
              component="span"
              role="heading"
              aria-level={5}
              variant="h5"
              color="text.primary"
              sx={{
                fontSize: 22,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {title}
            </Typography>
          )}
        </ButtonBase>
        {search && <Box sx={{ minWidth: 0, flex: { xs: '0 1 180px', md: '0 1 280px' }, '& input': { minWidth: '0 !important' } }}>{search}</Box>}
        {commands && <Box
          role="toolbar"
          aria-label={`Comandos de ${title}`}
          tabIndex={0}
          sx={{
            ml: 'auto',
            minWidth: 0,
            overflowX: 'auto',
            display: 'flex',
            '& > *': { flexShrink: 0 },
            '& button': { whiteSpace: 'nowrap', flexShrink: 0 },
          }}
        >
          {commands}
        </Box>}
      </SToolbarBar>
      <Collapse in={expanded}>
        <Box
          id={`${id}-content`}
          role="region"
          aria-labelledby={`${id}-heading`}
        >
          {children}
        </Box>
      </Collapse>
    </Box>
  );
}
