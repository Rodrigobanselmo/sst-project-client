import { ReactNode, useContext } from 'react';
import { Box, SxProps, Theme } from '@mui/material';
import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';
import {
  NAVIGATION_CLASSIFIER_TITLE_ATTR,
  shouldRenderNavigationClassifierTitles,
} from './navigation-classifier-titles';

/**
 * Classifier caption for a navigation group.
 * Always marked semantically; omitted in roulette regardless of typography.
 */
export function NavigationGroupTitle({
  children,
  mb = 3,
  sx,
}: {
  children: ReactNode;
  mb?: number;
  sx?: SxProps<Theme>;
}) {
  const roulette = useContext(CompactNavigationPreviewContext);
  if (!shouldRenderNavigationClassifierTitles(roulette)) return null;
  return (
    <Box
      {...{ [NAVIGATION_CLASSIFIER_TITLE_ATTR]: 'true' }}
      sx={[
        {
          color: 'text.secondary',
          fontSize: 11,
          mb,
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {children}
    </Box>
  );
}
