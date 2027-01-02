import { useState } from 'react';
import { Box, ButtonBase, Menu, MenuItem } from '@mui/material';
import WarningAmber from '@mui/icons-material/WarningAmber';

import type { HeatShortcut } from './heat-navigation';

type Props = {
  pending: HeatShortcut[];
  alerts: HeatShortcut[];
  disabled?: boolean;
  open: (target: HeatShortcut) => void;
  context: string;
  status?: string;
};

function Shortcut({
  items,
  alert,
  context,
  disabled,
  open,
}: Pick<Props, 'context' | 'disabled' | 'open'> & {
  items: HeatShortcut[];
  alert?: boolean;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  if (!items.length) return null;
  const count = items.length;
  const text =
    count +
    ' ' +
    (alert
      ? count === 1
        ? 'alerta técnico'
        : 'alertas técnicos'
      : count === 1
        ? 'pendência'
        : 'pendências');
  const label = context + ' · ' + text;
  return (
    <>
      <ButtonBase
        disabled={disabled}
        aria-label={label}
        aria-haspopup={count > 1 ? 'menu' : undefined}
        aria-expanded={count > 1 ? !!anchor : undefined}
        title={count === 1 ? items[0].label : 'Escolher item'}
        onClick={(event) =>
          count === 1 ? open(items[0]) : setAnchor(event.currentTarget)
        }
        sx={{
          color: 'text.primary',
          fontSize: 'inherit',
          gap: 1,
          minHeight: 21,
          textDecoration: 'underline',
          textUnderlineOffset: '3px',
          '&:focus-visible': { outline: '2px solid currentColor' },
        }}
      >
        {alert && <WarningAmber sx={{ fontSize: 15, color: 'warning.main' }} />}
        {text}
      </ButtonBase>
      {anchor && (
        <Menu
          open
          anchorEl={anchor}
          onClose={() => setAnchor(null)}
          MenuListProps={{ 'aria-label': label }}
          disableRestoreFocus
        >
          {items.map((item, i) => (
            <MenuItem
              key={i}
              disabled={disabled}
              sx={{ whiteSpace: 'normal', maxWidth: 420, fontSize: 13 }}
              onClick={() => {
                setAnchor(null);
                open(item);
              }}
            >
              {item.label}
            </MenuItem>
          ))}
        </Menu>
      )}
    </>
  );
}

export function HeatNavigationStatus({
  pending,
  alerts,
  status,
  ...props
}: Props) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: 3,
        fontSize: 12,
        lineHeight: 1.5,
        color: 'text.primary',
      }}
    >
      {status && <span>{status}</span>}
      <Shortcut {...props} items={pending} />
      <Shortcut {...props} items={alerts} alert />
    </Box>
  );
}
