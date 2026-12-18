import { useState } from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material';
import ViewCompactOutlined from '@mui/icons-material/ViewCompactOutlined';
import CheckRounded from '@mui/icons-material/CheckRounded';
import {
  ActionDisplay,
  setActionDisplay,
  useActionDisplay,
} from 'core/hooks/useActionDisplay';

const options: { value: ActionDisplay; label: string }[] = [
  { value: 'icons-text', label: 'Ícones e textos' },
  { value: 'icons', label: 'Somente ícones' },
  { value: 'text', label: 'Somente textos' },
];
export function ActionDisplayControl() {
  const { mode } = useActionDisplay();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <Tooltip title="Exibição dos botões">
        <IconButton
          aria-label="Exibição dos botões"
          aria-haspopup="menu"
          aria-expanded={Boolean(anchor)}
          aria-controls={anchor ? 'action-display-menu' : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{ width: 36, height: 36, color: 'text.primary' }}
        >
          <ViewCompactOutlined />
        </IconButton>
      </Tooltip>
      <Menu
        id="action-display-menu"
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            border: '1px solid',
            borderColor: 'divider',
            backgroundImage: 'none',
          },
        }}
        MenuListProps={{ 'aria-label': 'Exibição dos botões' }}
      >
        {options.map((option) => (
          <MenuItem
            key={option.value}
            role="menuitemradio"
            aria-checked={mode === option.value}
            selected={mode === option.value}
            onClick={() => {
              setActionDisplay(option.value);
              setAnchor(null);
            }}
          >
            <ListItemIcon>
              {mode === option.value && <CheckRounded fontSize="small" />}
            </ListItemIcon>
            <ListItemText
              primaryTypographyProps={{
                sx: { color: 'text.primary', fontSize: 13 },
              }}
            >
              {option.label}
            </ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
