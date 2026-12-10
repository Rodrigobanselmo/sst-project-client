import React, { ReactNode, useState } from 'react';
import { Box, Popover } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

export function OrgCommandGroup({
  label,
  icon,
  children,
  closeOnAction = true,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
  closeOnAction?: boolean;
}) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  return (
    <>
      <SActionButton
        appearance="command"
        startIcon={icon}
        endIcon={<ExpandMoreIcon />}
        aria-haspopup="dialog"
        aria-expanded={!!anchor}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        {label}
      </SActionButton>
      <Popover
        keepMounted
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box
          aria-label={label}
          sx={{
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            '& [role=group]': {
              flexDirection: 'column',
              alignItems: 'stretch',
            },
            '& button': { justifyContent: 'flex-start', whiteSpace: 'nowrap' },
          }}
          onClick={(event) => {
            if (
              closeOnAction &&
              (event.target as HTMLElement).closest('button')
            )
              setAnchor(null);
          }}
        >
          {children}
        </Box>
      </Popover>
    </>
  );
}
