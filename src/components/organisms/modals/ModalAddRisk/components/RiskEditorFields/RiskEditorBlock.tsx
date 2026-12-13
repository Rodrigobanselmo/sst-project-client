import { ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Box, Tooltip, Typography } from '@mui/material';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

/** Collapsing hides content without unmounting fields or losing draft values. */
export function RiskEditorBlock({
  title,
  description,
  children,
  toolbar,
  defaultExpanded = false,
  dividerBefore = false,
  dividerAfter = false,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  toolbar?: ReactNode;
  defaultExpanded?: boolean;
  dividerBefore?: boolean;
  dividerAfter?: boolean;
}) {
  const id = useId();
  const contentId = `${id}-content`;
  const [expanded, setExpanded] = useState(defaultExpanded);
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (expanded || !contentRef.current) return;
    const content = contentRef.current;
    const revealErrors = () => {
      if (content.querySelector('[aria-invalid="true"], .Mui-error'))
        setExpanded(true);
    };
    revealErrors();
    const observer = new MutationObserver(revealErrors);
    observer.observe(content, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-invalid', 'class'],
    });
    return () => observer.disconnect();
  }, [expanded]);
  return (
    <Box
      component="section"
      aria-labelledby={id}
      sx={{
        minWidth: 0,
        py: 8,
        ...(dividerBefore && {
          borderTop: '1px solid',
          borderColor: 'divider',
        }),
        ...(dividerAfter && {
          borderBottom: '1px solid',
          borderColor: 'divider',
        }),
        '& + section': { borderTop: '1px solid', borderColor: 'divider' },
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns:
            toolbar && expanded
              ? { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1fr)' }
              : 'minmax(0, 1fr)',
          columnGap: 12,
          rowGap: expanded ? 6 : 0,
          alignItems: 'start',
          mb: expanded ? 8 : 0,
        }}
      >
        <Typography
          id={id}
          component="h2"
          sx={{ minWidth: 0, fontSize: 18, fontWeight: 700, lineHeight: 1.5 }}
        >
          <Tooltip title={description || ''} describeChild>
            <SActionButton
              appearance="command"
              aria-expanded={expanded}
              aria-controls={contentId}
              onClick={() => setExpanded((value) => !value)}
              startIcon={
                expanded ? <ExpandMoreRounded /> : <ChevronRightRounded />
              }
              sx={{
                p: 0,
                minHeight: 32,
                color: 'text.primary',
                fontSize: 'inherit',
                fontWeight: 'inherit',
                textAlign: 'left',
                justifyContent: 'flex-start',
                '& .MuiButton-startIcon': { mr: 2 },
              }}
            >
              {title}
            </SActionButton>
          </Tooltip>
        </Typography>
        {toolbar && (
          <Box sx={{ minWidth: 0, display: expanded ? 'block' : 'none' }}>
            {toolbar}
          </Box>
        )}
      </Box>
      <Box
        ref={contentRef}
        id={contentId}
        hidden={!expanded}
        sx={{ minWidth: 0, display: expanded ? 'block' : 'none' }}
      >
        {children}
      </Box>
    </Box>
  );
}
