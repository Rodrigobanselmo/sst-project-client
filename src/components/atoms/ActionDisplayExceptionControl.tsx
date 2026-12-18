import { Box } from '@mui/material';
import { ReactNode } from 'react';
import {
  actionExceptionAttributes,
  useExceptionState,
} from 'core/hooks/actionDisplayExceptions';
/** Controls such as Zoom retain their full accessible interface and can be pinned by the master. */
export function ActionDisplayExceptionControl({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const state = useExceptionState();
  return (
    <Box
      {...actionExceptionAttributes(id, state)}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}
    >
      {children}
    </Box>
  );
}
