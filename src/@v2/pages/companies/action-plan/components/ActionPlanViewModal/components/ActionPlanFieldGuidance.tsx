import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import HelpOutlineRounded from '@mui/icons-material/HelpOutlineRounded';
import { PropsWithChildren, useId, useState } from 'react';

/** One help surface per field, including disabled controls and touch devices. */
export function ActionPlanFieldGuidance({
  label,
  help,
  blockedReason,
  children,
  compact = false,
}: PropsWithChildren<{
  label: string;
  help: string;
  blockedReason?: string;
  compact?: boolean;
}>) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const message = blockedReason ? `${blockedReason} ${help}` : help;
  return (
    <Box
      sx={{
        width: '100%',
        minWidth: 0,
        ...(compact && {
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          '& > div:first-of-type': { order: 1, mb: 0 },
        }),
      }}
      onMouseEnter={() => blockedReason && setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={() => blockedReason && setOpen(true)}
    >
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: '4px' }}>
        <Tooltip
          title={message}
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          arrow
          placement="top"
        >
          <IconButton
            size="small"
            aria-label={`Ajuda: ${label}`}
            aria-describedby={blockedReason ? id : undefined}
            onClick={(event) => {
              event.stopPropagation();
              setOpen(true);
            }}
            sx={{ width: 28, height: 28, color: 'text.secondary' }}
          >
            <HelpOutlineRounded sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      </Box>
      {children}
      {blockedReason && (
        <Typography
          id={id}
          sx={{
            fontSize: 12,
            lineHeight: 1.5,
            mt: '6px',
            color: 'text.secondary',
          }}
        >
          {blockedReason}
        </Typography>
      )}
    </Box>
  );
}
