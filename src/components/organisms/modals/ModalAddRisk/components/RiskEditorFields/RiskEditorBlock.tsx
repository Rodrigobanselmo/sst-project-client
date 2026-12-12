import { ReactNode, useId } from 'react';
import { Box, Tooltip, Typography } from '@mui/material';

/** All fields remain mounted and visible, including validation errors. */
export function RiskEditorBlock({
  title,
  description,
  children,
  toolbar,
  dividerBefore = false,
  dividerAfter = false,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  toolbar?: ReactNode;
  dividerBefore?: boolean;
  dividerAfter?: boolean;
}) {
  const id = useId();
  return (
    <Box
      component="section"
      aria-labelledby={id}
      sx={{
        minWidth: 0,
        py: 8,
        ...(dividerBefore && {
          borderTop: '1px solid',
          borderColor: 'divider',
        }),
        ...(dividerAfter && {
          borderBottom: '1px solid',
          borderColor: 'divider',
        }),
        '& + section': { borderTop: '1px solid', borderColor: 'divider' },
      }}
    >
      <Box
        sx={
          toolbar
            ? {
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'minmax(0, 1fr)',
                  md: 'minmax(0, 1fr) minmax(0, 1fr)',
                },
                columnGap: 12,
                rowGap: 6,
                alignItems: 'start',
                mb: 8,
              }
            : undefined
        }
      >
        <Box
          sx={{
            minWidth: 0,
            mb: toolbar ? 0 : 8,
            minHeight: toolbar ? 32 : undefined,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Tooltip title={description || ''} describeChild>
            <Typography
              id={id}
              component="h2"
              tabIndex={description ? 0 : undefined}
              sx={{
                color: 'text.primary',
                fontSize: 18,
                fontWeight: 700,
                lineHeight: 1.5,
                cursor: description ? 'help' : undefined,
              }}
            >
              {title}
            </Typography>
          </Tooltip>
        </Box>
        {toolbar && <Box sx={{ minWidth: 0 }}>{toolbar}</Box>}
      </Box>
      {children}
    </Box>
  );
}
