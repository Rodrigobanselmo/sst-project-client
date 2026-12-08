import { Box, Dialog, DialogProps } from '@mui/material';

/** Reuses the detail content in its catalog page without a modal overlay. */
export function FormDetailSurface({
  inline = false,
  children,
  ...props
}: DialogProps & { inline?: boolean }) {
  return inline ? (
    <Box
      sx={{
        position: 'relative',
        color: 'text.primary',
        maxWidth: 1000,
        mx: 'auto',
        '& .MuiDialogContent-root': { overflow: 'visible' },
      }}
    >
      {children}
    </Box>
  ) : (
    <Dialog {...props}>{children}</Dialog>
  );
}
