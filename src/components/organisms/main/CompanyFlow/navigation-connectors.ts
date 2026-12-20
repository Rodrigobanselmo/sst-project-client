import { getCompanyNavigationColor } from './navigation-colors';

/** Shared geometry for module connections and nested navigation branches. */
export const navigationLineSx = {
  width: 26,
  height: '1px',
  bgcolor: getCompanyNavigationColor,
  flexShrink: 0,
} as const;

export const navigationContinuationSx = {
  position: 'relative',
  pl: '38px',
  '&::before': {
    ...navigationLineSx,
    content: '""',
    position: 'absolute',
    left: 0,
    top: '50%',
  },
} as const;

export const navigationBranchLineSx = {
  width: 20,
  height: 28,
  borderLeft: '1px solid',
  borderBottom: '1px solid',
  borderColor: getCompanyNavigationColor,
  alignSelf: 'flex-start',
  flexShrink: 0,
} as const;

/** First page level aligned with the navigation-center caption. */
export const navigationRaisedContinuationSx = {
  position: 'relative',
  pl: '38px',
  mt: { xs: 0, md: '-7.6px' },
  '&::before': {
    ...navigationLineSx,
    content: '""',
    position: 'absolute',
    left: 0,
    top: '57.6px',
    width: '13px',
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    left: '13px',
    top: '38.6px',
    width: '25px',
    height: '19px',
    borderLeft: '1px solid',
    borderTop: '1px solid',
    borderColor: getCompanyNavigationColor,
    pointerEvents: 'none',
  },
} as const;
