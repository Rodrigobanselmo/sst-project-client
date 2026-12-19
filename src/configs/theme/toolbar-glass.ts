import { alpha, Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/material';

import { DARK_PAGE_CANVAS_EXPERIMENT_ENABLED } from './semantic-surfaces';

/** UI-04 pilot: discreet glass finish for toolbar containers only. */
export const TOOLBAR_GLASS_RADIUS = '14px';
export const TOOLBAR_GLASS_BLUR = '12px';
export const TOOLBAR_OPTICAL_GLASS_BLUR = '16px';

const toolbarGlassLayout = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap' as const,
  gap: 4,
  px: 6,
  py: 4,
  borderRadius: TOOLBAR_GLASS_RADIUS,
};

export const toolbarGlassSx = (theme: Theme): SxProps<Theme> => {
  const dark = theme.palette.mode === 'dark';
  return {
    ...toolbarGlassLayout,
    border: '1px solid',
    borderColor: alpha(theme.palette.divider, dark ? 0.9 : 0.85),
    backgroundColor: alpha(theme.palette.background.paper, dark ? 0.38 : 0.58),
    backdropFilter: `blur(${TOOLBAR_GLASS_BLUR})`,
    WebkitBackdropFilter: `blur(${TOOLBAR_GLASS_BLUR})`,
    boxShadow: 'none',
    backgroundImage: 'none',
  };
};

const toolbarOpticalGlassFade =
  'linear-gradient(90deg, transparent 0%, #000 72px, #000 calc(100% - 72px), transparent 100%)';

const toolbarOpticalGlassMask = {
  maskImage: toolbarOpticalGlassFade,
  WebkitMaskImage: toolbarOpticalGlassFade,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
};

/** Optical glass for the B04 laboratory: light edge, thickness and open ends. */
export const toolbarOpticalGlassSx = (theme: Theme): SxProps<Theme> => {
  const dark = theme.palette.mode === 'dark';
  return {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap' as const,
    gap: 2,
    px: 6,
    py: 0,
    minHeight: '32px',
    position: 'relative',
    isolation: 'isolate',
    borderRadius: 0,
    border: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    boxShadow: 'none',
    backdropFilter: 'none',
    WebkitBackdropFilter: 'none',
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      borderRadius: 0,
      pointerEvents: 'none',
      zIndex: 0,
      backgroundColor: dark
        ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
          ? 'rgba(12, 12, 12, 0.42)'
          : 'rgba(26, 33, 46, 0.64)'
        : 'rgba(255, 255, 255, 0.70)',
      backgroundImage: dark
        ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
          ? 'linear-gradient(118deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 26%, transparent 50%), linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 36%, rgba(0,0,0,0.18) 100%)'
          : 'linear-gradient(118deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 26%, transparent 50%), linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.05) 36%, rgba(0,0,0,0.24) 100%)'
        : 'linear-gradient(118deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.20) 24%, transparent 48%), linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(241,245,249,0.78) 48%, rgba(203,213,225,0.58) 100%)',
      backdropFilter: `blur(${TOOLBAR_OPTICAL_GLASS_BLUR}) saturate(${
        dark && DARK_PAGE_CANVAS_EXPERIMENT_ENABLED ? '1.08' : '1.28'
      })`,
      WebkitBackdropFilter: `blur(${TOOLBAR_OPTICAL_GLASS_BLUR}) saturate(${
        dark && DARK_PAGE_CANVAS_EXPERIMENT_ENABLED ? '1.08' : '1.28'
      })`,
      ...toolbarOpticalGlassMask,
    },
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      borderRadius: 0,
      pointerEvents: 'none',
      zIndex: 2,
      borderStyle: 'solid',
      borderWidth: '1px 0',
      borderLeftColor: 'transparent',
      borderRightColor: 'transparent',
      borderTopColor: dark
        ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
          ? 'rgba(255,255,255,0.16)'
          : 'rgba(255,255,255,0.38)'
        : 'rgba(255,255,255,0.98)',
      borderBottomColor: dark
        ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
          ? 'rgba(255,255,255,0.08)'
          : 'rgba(0,0,0,0.58)'
        : 'rgba(15,23,42,0.16)',
      boxShadow: dark
        ? DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
          ? 'inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(255,255,255,0.06), 0 6px 14px rgba(0,0,0,0.22)'
          : 'inset 0 1px 0 rgba(255,255,255,0.30), inset 0 -1px 1px rgba(0,0,0,0.46), 0 10px 22px rgba(0,0,0,0.28)'
        : 'inset 0 1px 0 rgba(255,255,255,0.98), inset 0 -1px 0 rgba(15,23,42,0.10), 0 8px 18px rgba(15,23,42,0.10)',
      ...toolbarOpticalGlassMask,
    },
    '& > *': {
      position: 'relative',
      zIndex: 1,
    },
    '& .MuiOutlinedInput-root': {
      height: 30,
      minHeight: 30,
    },
    '& .MuiOutlinedInput-input': {
      py: '4px',
      height: 'auto',
    },
  };
};

export const toolbarSearchFieldSx = {
  '&&': { width: '100%' },
  '&&&& .MuiOutlinedInput-root': {
    borderRadius: 0,
    height: 30,
    backgroundColor: 'transparent',
    boxShadow: 'none',
    fontSize: 13,
    px: 1,
    borderBottom: '1px solid',
    borderColor: 'divider',
    transition: 'border-color 150ms ease',
  },
  '&&&& .MuiOutlinedInput-input': {
    py: '4px',
    height: 'auto',
  },
  '&&&& .MuiOutlinedInput-notchedOutline': { border: 0 },
  '&&&& .MuiOutlinedInput-root:hover': { borderColor: 'text.secondary' },
  '&&&& .MuiOutlinedInput-root.Mui-focused': {
    borderColor: 'primary.main',
    boxShadow: (theme: Theme) => `0 1px 0 ${theme.palette.primary.main}`,
  },
  minWidth: 0,
  width: '100%',
};

/** Compact underline field that keeps an intrinsic toolbar width. */
export const toolbarInlineSearchFieldSx = {
  ...toolbarSearchFieldSx,
  '&&': { width: 148 },
  minWidth: 132,
  width: 148,
  flex: '0 0 auto',
};

export const toolbarFilterFieldSx = {
  minWidth: 140,
  flex: '0 1 180px',
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'transparent',
    height: 38,
    fontSize: 13,
  },
};

export const toolbarCompactFilterFieldSx = {
  minWidth: 112,
  width: 124,
  flex: '0 0 auto',
  '& .MuiOutlinedInput-root': {
    backgroundColor: 'transparent',
    height: 38,
    fontSize: 13,
  },
};

/** Homologated compact aliases; the optical default is now 32px. */
export const toolbarOpticalGlassCompactSx = {
  py: 0,
  minHeight: '32px',
  gap: 2,
};

export const toolbarCompactSearchFieldSx = toolbarSearchFieldSx;
