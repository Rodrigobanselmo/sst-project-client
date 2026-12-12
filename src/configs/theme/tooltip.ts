import type { Components, Theme } from '@mui/material/styles';

/** Shared neutral graphite surface for legacy, v2 and direct MUI tooltips. */
export const graphiteTooltip: Components<Theme>['MuiTooltip'] = {
  defaultProps: {
    arrow: true,
    enterDelay: 350,
    TransitionProps: { timeout: 150 },
  },
  styleOverrides: {
    tooltip: ({ theme }) => ({
      maxWidth: 'min(380px, calc(100vw - 32px))',
      // Keep custom content geometry while unifying locally styled surfaces.
      '&&': {
        backgroundColor: theme.palette.mode === 'dark' ? '#171b21' : '#fafbfc',
        color: theme.palette.mode === 'dark' ? '#f3f4f6' : '#20252c',
        border: '1px solid',
        borderColor: theme.palette.mode === 'dark' ? '#424952' : '#d5d9df',
        borderRadius: '10px',
        boxShadow:
          theme.palette.mode === 'dark'
            ? '0 8px 24px rgba(0,0,0,0.35)'
            : '0 8px 24px rgba(20,25,32,0.14)',
        padding: '10px 14px',
        fontSize: 13,
        fontWeight: 400,
        lineHeight: 1.55,
      },
      '@media (prefers-reduced-motion: reduce)': {
        transition: 'none !important',
      },
    }),
    arrow: ({ theme }) => ({
      '&&': {
        color: theme.palette.mode === 'dark' ? '#171b21' : '#fafbfc',
        '&::before': {
          border: '1px solid',
          borderColor: theme.palette.mode === 'dark' ? '#424952' : '#d5d9df',
        },
      },
    }),
  },
};
