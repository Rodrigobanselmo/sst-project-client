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
