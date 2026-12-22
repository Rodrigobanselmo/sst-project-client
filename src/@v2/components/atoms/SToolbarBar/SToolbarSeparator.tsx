import { Box } from '@mui/material';

/** Visible grouping between toolbar commands, matching the campaign toolbars. */
export function SToolbarSeparator() {
  return (
    <Box
      role="separator"
      aria-orientation="vertical"
      sx={{
        display: { xs: 'none', sm: 'block' },
        height: 24,
        borderLeft: 1,
        borderColor: 'text.secondary',
        mx: 3,
        flexShrink: 0,
        alignSelf: 'center',
      }}
    />
  );
}
