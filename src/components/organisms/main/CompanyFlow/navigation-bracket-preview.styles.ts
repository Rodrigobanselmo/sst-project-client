import { alpha, Theme } from '@mui/material/styles';
import { getCompanyNavigationColor } from './navigation-colors';

/** Roulette geometry: preserve original selectors, links, popovers and connectors. */
export const navigationBracketPreviewSx = (theme: Theme) => ({
  '&& [data-navigation-circuit-root="true"]': {
    '& [data-navigation-branch-content="true"]': { borderLeft: 0 },
    '& [data-navigation-branch-line="true"], & [data-navigation-legacy-connector="true"]': { visibility: 'hidden' },
    '& [data-navigation-raised-connector="true"]::before, & [data-navigation-raised-connector="true"]::after, & [data-navigation-legacy-continuation="true"]::before, & [data-navigation-legacy-continuation="true"]::after': { display: 'none' },
  },
  // Classifier captions stay in classic mode and are hidden in roulette by the
  // semantic marker emitted by NavigationGroupTitle.
  '&& [data-navigation-redundant-title="true"]': { display: 'none' },
  '--company-navigation-node-center': '18px',
  '--company-navigation-settings-center': '36px',
  '&& [data-navigation-gse-inline="true"]': {
    [theme.breakpoints.up('lg')]: {
      display: 'grid',
      gridTemplateColumns: 'max-content minmax(0, 1fr) max-content',
      columnGap: '24px',
      position: 'relative',
      alignItems: 'start',
      '& > [data-navigation-section-header="true"]': { display: 'contents' },
      '& > [data-navigation-section-header="true"] > :first-child': { gridColumn: 1, gridRow: 1 },
      '& [data-navigation-history-outlet="true"]': { gridColumn: 3, gridRow: 1 },
      '& > [data-navigation-record-branch="true"]': { gridColumn: 2, gridRow: 1, ml: 0 },
      '& > [data-navigation-record-branch="true"] > [data-navigation-branch-line="true"]': { width: 0 },
      '& > [data-navigation-record-branch="true"] > [data-navigation-branch-content="true"]': { mt: '2px', pl: 0 },
    },
  },
  '&& [data-navigation-raised-levels="true"]': {
    mt: { lg: '-60px' },
  },
  '&& [data-navigation-raised-connector="true"]': {
    [theme.breakpoints.up('lg')]: {
      position: 'relative',
      width: '26px',
      height: '60px',
      flexShrink: 0,
      mt: 'calc(var(--company-navigation-node-center) - 60px)',
      '& > *': { visibility: 'hidden' },
      '&::before': {
        content: '""', position: 'absolute', left: 0, bottom: 0,
        width: '13px', borderBottom: '1px solid',
        borderColor: getCompanyNavigationColor(theme),
      },
      '&::after': {
        content: '""', position: 'absolute', left: '13px', top: 0,
        width: '13px', height: '60px', borderLeft: '1px solid', borderTop: '1px solid',
        borderColor: getCompanyNavigationColor(theme),
      },
    },
  },
  '&& [data-navigation-level-wrapper="true"]': { py: '2px' },
  '&& [data-navigation-branch-content="true"]': { mt: '9px' },
  '&& [data-navigation-branch-line="true"]': { height: '14px' },
  '&& [data-navigation-cards-wrapper="true"]': { pb: 0 },
  '&& [data-compact-navigation-layout="true"]': {
    display: 'flex', flexWrap: 'wrap', minWidth: 0, gap: '8px',
  },
  '&& [data-compact-navigation-cell="true"]': {
    width: 'fit-content', maxWidth: '100%', flex: '0 0 auto',
  },
  '&& [data-compact-navigation-node="true"]': {
    position: 'relative',
    width: 'fit-content',
    maxWidth: '100%',
    flex: '0 0 auto',
    minHeight: '32px',
    px: '8px',
    py: '3px',
    border: 0,
    borderRadius: 0,
    boxShadow: 'none',
    background: 'transparent',
    fontSize: '14px',
    fontWeight: 500,
    lineHeight: 1.4,
    gap: '6px',
    '&[data-nav-has-favorite="true"]': { pr: '30px' },
    '&::after': {
      content: '""',
      position: 'absolute',
      pointerEvents: 'none',
      left: 0,
      right: 0,
      bottom: 0,
      height: '4px',
      border: '1px solid',
      borderTop: 0,
      borderColor: theme.palette.divider,
    },
    '&[data-nav-active="true"]': {
      color: getCompanyNavigationColor(theme),
      '&::after': { borderColor: getCompanyNavigationColor(theme) },
    },
    '&:hover': {
      background: alpha(theme.palette.text.primary, 0.05),
      '&::after': { borderColor: getCompanyNavigationColor(theme) },
    },
    '&:focus-visible, &.Mui-focusVisible': {
      outline: '2px solid',
      outlineColor: getCompanyNavigationColor(theme),
      outlineOffset: '2px',
    },
    '& svg': { fontSize: '18px' },
  },
});
