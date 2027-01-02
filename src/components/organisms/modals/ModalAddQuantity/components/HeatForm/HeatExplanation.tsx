import InfoOutlined from '@mui/icons-material/InfoOutlined';
import { useState, type ReactNode } from 'react';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { Box, Stack, Tooltip, Typography } from '@mui/material';

export function Explain({
  title,
  context,
  children,
}: {
  title: string;
  context?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Box
      component="details"
      sx={{
        width: '100%',
        minWidth: 0,
        maxWidth: '100%',
        color: 'text.primary',
        overflowWrap: 'anywhere',
        '&[open] > summary > svg': { transform: 'rotate(90deg)' },
        '& a[href]': {
          color: 'inherit',
          textDecoration: 'underline',
          textUnderlineOffset: '3px',
        },
        '& a[href]:focus-visible': { outline: '2px solid currentColor' },
      }}
    >
      <Box
        component="summary"
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          width: 'fit-content',
          maxWidth: '100%',
          py: 1.5,
          gap: 1,
          cursor: 'pointer',
          listStyle: 'none',
          '&::-webkit-details-marker': { display: 'none' },
          '&:hover strong': {
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          },
          '&:focus-visible': {
            outline: '2px solid currentColor',
            outlineOffset: 2,
          },
        }}
      >
        <ChevronRight
          aria-hidden
          sx={{ fontSize: 20, color: 'text.primary' }}
        />
        <Typography
          component="span"
          variant="body2"
          sx={{ lineHeight: '20px', color: 'text.primary' }}
        >
          <strong>{title}</strong>
        </Typography>
      </Box>
      <Stack
        spacing={3}
        sx={{
          mt: 2,
          mb: 2,
          minWidth: 0,
          pl: 5,
          borderLeft: '2px solid',
          borderColor: 'divider',
        }}
      >
        {context && (
          <Typography variant="body2">
            <strong>Nesta avaliação</strong> · {context}
          </Typography>
        )}
        {children}
      </Stack>
    </Box>
  );
}

export function HeatHint({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Tooltip
      describeChild
      arrow
      placement="top"
      leaveDelay={250}
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      PopperProps={{ disablePortal: typeof children !== 'string' }}
      title={children}
    >
      <Box
        component="button"
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
        sx={{
          display: 'inline-flex',
          verticalAlign: 'middle',
          color: 'text.secondary',
          '&:focus-visible': { outline: '2px solid currentColor' },
          cursor: 'help',
          border: 0,
          bgcolor: 'transparent',
          p: 0,
        }}
      >
        <InfoOutlined sx={{ fontSize: 17 }} />
      </Box>
    </Tooltip>
  );
}
