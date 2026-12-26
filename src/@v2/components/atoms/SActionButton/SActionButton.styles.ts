import { alpha, Theme } from '@mui/material/styles';

export type ActionButtonAppearance = 'glass' | 'brand-light' | 'brand-heavy' | 'command' | 'brand-icon';

/** Three visual weights, always resolved from the active company theme. */
export const actionButtonSx = (theme: Theme, appearance: ActionButtonAppearance, relief = false) => {
  const primary = theme.palette.primary;
  // Opt-in, borderless commands for editor toolbars; existing actions keep their weights.
  if (appearance === 'command' || appearance === 'brand-icon') {
    const color = appearance === 'brand-icon'
      ? (theme.palette.mode === 'dark' ? primary.main : primary.border)
      : theme.palette.text.primary;
    return {
      borderRadius: '999px', textTransform: 'none' as const, minHeight: '32px', px: '12px',
      '&&': { color, backgroundColor: 'transparent', backgroundImage: 'none', borderColor: 'transparent', borderWidth: 0, boxShadow: 'none', backdropFilter: 'none', WebkitBackdropFilter: 'none' },
      '&&:hover, &&:active': { color, backgroundColor: theme.palette.action.hover, borderColor: 'transparent' },
      '&&:focus-visible': { outline: '2px solid', outlineColor: primary.main, outlineOffset: 2 },
      '&&.Mui-disabled': { color: theme.palette.text.disabled, backgroundColor: 'transparent', borderColor: 'transparent', boxShadow: 'none' },
    };
  }
  const dark = theme.palette.mode === 'dark';
  const glass = appearance === 'glass';
  const heavy = appearance === 'brand-heavy';
  const background = glass
    ? alpha(theme.palette.background.paper, 0.72)
    : heavy
      ? primary.emphasisBackground
      : dark ? '#000000' : primary.softBackground;
  const hoverBackground = glass
    ? theme.palette.action.hover
    : heavy
      ? primary.emphasisBackgroundHover
      : dark ? '#000000' : primary.softBackgroundHover;
  const color = glass
    ? theme.palette.text.primary
    : heavy ? primary.onEmphasis : dark ? primary.main : primary.onSoftBackground;
  const borderColor = glass ? theme.palette.divider : dark ? primary.main : primary.border;

  return {
    ...(glass && relief ? { transition:'box-shadow 160ms ease, transform 160ms ease', '@media (prefers-reduced-motion: reduce)': {transition:'none'} } : {}),
    borderRadius: '999px',
    textTransform: 'none' as const,
    minHeight: '32px',
    px: '18px',
    backdropFilter: glass ? 'blur(10px)' : 'none',
    WebkitBackdropFilter: glass ? 'blur(10px)' : 'none',
    '&&': {
      color, backgroundColor: background, borderColor,
      ...(heavy ? { fontWeight: 700 } : {}),
      backgroundImage: glass && relief ? (dark ? 'linear-gradient(160deg, rgba(255,255,255,0.19) 0%, rgba(255,255,255,0.055) 42%, rgba(255,255,255,0.02) 60%, rgba(255,255,255,0.09) 100%)' : 'linear-gradient(160deg, rgba(255,255,255,0.94), rgba(255,255,255,0.48) 52%, rgba(255,255,255,0.72))') : glass
        ? 'linear-gradient(135deg, rgba(255,255,255,0.06), rgba(128,128,128,0.03))'
        : 'none',
      boxShadow: glass && relief ? (dark ? 'inset 0 1px 1px rgba(255,255,255,0.42), inset 0 -2px 2px rgba(0,0,0,0.6), 0 5px 10px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.7)' : 'inset 0 1px 1px rgba(255,255,255,1), inset 0 -2px 2px rgba(0,0,0,0.1), 0 5px 10px rgba(0,0,0,0.16), 0 1px 2px rgba(0,0,0,0.1)') : glass
        ? 'inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 6px rgba(0,0,0,0.04)'
        : 'none',
    },
    '&&:hover, &&:active': {
      color, backgroundColor: hoverBackground,
      borderColor: glass ? primary.border : borderColor,
    },
    ...(glass && relief ? {'&&:hover': {transform:'translateY(-1px)'},'&&:active':{transform:'translateY(1px)'}} : {}),
    '&&:focus-visible': {
      outline: '2px solid', outlineColor: primary.main, outlineOffset: 2,
    },
    '&&.Mui-disabled': {
      color: theme.palette.text.disabled,
      borderColor: theme.palette.divider,
      backgroundColor: theme.palette.action.disabledBackground,
      backgroundImage: 'none', boxShadow: 'none',
    },
  };
};
