import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useId, useState, type ReactNode } from 'react';

import { Menu, MenuItem, Tooltip } from '@mui/material';

export type SToolbarFilterOption<T extends string> = {
  value: T;
  label: string;
};

type Props<T extends string> = {
  label: string;
  icon?: ReactNode;
  value: T;
  allValue: T;
  allLabel?: string;
  options: Array<SToolbarFilterOption<T>>;
  onChange: (value: T) => void;
  disabled?: boolean;
};

/** Compact toolbar selector: filter name, expansion arrow, no permanent field chrome. */
export function SToolbarFilterSelect<T extends string>({
  label,
  icon,
  value,
  allValue,
  allLabel = 'Todas',
  options,
  onChange,
  disabled = false,
}: Props<T>) {
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const active = value !== allValue;
  const selectedLabel = active
    ? (options.find((option) => option.value === value)?.label ?? label)
    : allLabel;
  const open = Boolean(anchor);

  return (
    <>
      <Tooltip title={active ? `${label}: ${selectedLabel}` : label}>
        <SActionButton
          appearance="command"
          startIcon={icon}
          disabled={disabled}
          endIcon={
            <KeyboardArrowDownRounded
              sx={{
                fontSize: 16,
                transform: open ? 'rotate(180deg)' : 'none',
                transition: 'transform 160ms',
              }}
            />
          }
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? `${id}-menu` : undefined}
          aria-label={`${label}: ${selectedLabel}`}
          aria-pressed={active}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{
            minHeight: { xs: 36, md: 28 },
            px: '8px',
            color: active ? 'primary.main' : 'text.primary',
            fontWeight: active ? 600 : 400,
          }}
        >
          {label}
        </SActionButton>
      </Tooltip>
      <Menu
        id={`${id}-menu`}
        anchorEl={anchor}
        open={open}
        onClose={() => setAnchor(null)}
        MenuListProps={{ 'aria-label': label, role: 'listbox' }}
      >
        <MenuItem
          selected={!active}
          onClick={() => {
            onChange(allValue);
            setAnchor(null);
          }}
        >
          {allLabel}
        </MenuItem>
        {options.map((option) => (
          <MenuItem
            key={option.value}
            selected={option.value === value}
            onClick={() => {
              onChange(option.value);
              setAnchor(null);
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
