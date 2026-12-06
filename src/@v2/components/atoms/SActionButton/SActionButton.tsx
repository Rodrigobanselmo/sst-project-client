import { forwardRef } from 'react';
import { Button, ButtonProps, CircularProgress } from '@mui/material';
import { actionButtonSx, ActionButtonAppearance } from './SActionButton.styles';

export type SActionButtonProps = Omit<ButtonProps, 'color' | 'variant'> & {
  /** Routine action (default), intermediate emphasis, or the principal action. */
  appearance?: ActionButtonAppearance;
  loading?: boolean;
  download?: boolean | string;
};

/** Prefer this component for new operational actions; semantic status colors stay separate. */
export const SActionButton = forwardRef<HTMLButtonElement, SActionButtonProps>(
  function SActionButton(
    {
      appearance = 'glass',
      loading = false,
      disabled,
      startIcon,
      sx,
      type = 'button',
      ...props
    },
    ref,
  ) {
    return (
      <Button
        {...props}
        ref={ref}
        type={type}
        variant="outlined"
        color="primary"
        disabled={disabled || loading}
        aria-busy={loading || props['aria-busy']}
        startIcon={
          loading ? <CircularProgress size={16} color="inherit" /> : startIcon
        }
        sx={[
          (theme) => actionButtonSx(theme, appearance),
          ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ]}
      />
    );
  },
);
