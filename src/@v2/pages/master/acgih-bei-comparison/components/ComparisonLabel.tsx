import { forwardRef } from 'react';
import { Box, ChipProps } from '@mui/material';

/** Texto sem preenchimento para classificações e contexto técnico. */
export const ComparisonLabel = forwardRef<HTMLSpanElement, ChipProps>(
  function ComparisonLabel(
    {
      label,
      color = 'default',
      icon,
      title,
      className,
      onMouseOver,
      onMouseLeave,
      onFocus,
      onBlur,
      'aria-label': ariaLabel,
    },
    ref,
  ) {
    return (
      <Box
        component="span"
        ref={ref}
        title={title}
        className={className}
        onMouseOver={onMouseOver}
        onMouseLeave={onMouseLeave}
        onFocus={onFocus}
        onBlur={onBlur}
        aria-label={ariaLabel}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
          fontSize: 12,
          fontWeight: 500,
          lineHeight: 1.5,
          '&&&': {
            color: (theme) =>
              color === 'default' ||
              color === 'primary' ||
              color === 'secondary'
                ? theme.palette.text.secondary
                : theme.palette[color][
                    theme.palette.mode === 'dark' ? 'main' : 'dark'
                  ],
          },
          '& .MuiSvgIcon-root': { fontSize: 16 },
        }}
      >
        {icon}
        {label}
      </Box>
    );
  },
);
