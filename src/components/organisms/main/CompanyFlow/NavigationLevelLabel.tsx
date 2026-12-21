import { alpha, Box } from '@mui/material';
import { getCompanyNavigationColor } from './navigation-colors';

/** A level whose children are already visible has no duplicate popup. */
export function NavigationLevelLabel({
  label,
  selected = false,
}: {
  label: string;
  selected?: boolean;
}) {
  return (
    <Box data-navigation-level-wrapper="true" sx={{ py: 4 }}>
      <Box
        component="span"
        data-compact-navigation-node="true"
        data-navigation-circuit-group="current-section"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          minHeight: 44,
          px: { xs: 4, sm: 9 },
          borderRadius: '999px',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          color: 'text.primary',
          fontSize: { xs: 13, sm: 16 },
          fontWeight: 600,
          ...(selected && {
            color: getCompanyNavigationColor,
            borderColor: getCompanyNavigationColor,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
          }),
        }}
      >
        {label}
      </Box>
    </Box>
  );
}
