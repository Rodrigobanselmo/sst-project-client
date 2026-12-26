import { useActionButtonDisplay } from 'core/hooks/useActionDisplay';
import { forwardRef } from 'react';
import { Button, ButtonProps, CircularProgress } from '@mui/material';
import { actionButtonSx, ActionButtonAppearance } from './SActionButton.styles';

export type SActionButtonProps = Omit<ButtonProps, 'color' | 'variant'> & {
  /** Routine action (default), intermediate emphasis, or the principal action. */
  appearance?: ActionButtonAppearance;
  loading?: boolean;
  glassRelief?: boolean;
  download?: boolean | string;
};

/** Prefer this component for new operational actions; semantic status colors stay separate. */
export const SActionButton = forwardRef<HTMLButtonElement, SActionButtonProps>(
  function SActionButton(
    {
      appearance = 'glass',
      loading = false,
      glassRelief = false,
      disabled,
      startIcon,
      endIcon,
      children,
      sx,
      style,
      type = 'button',
      ...props
    },
    ref,
  ) {
    const display = useActionButtonDisplay({
      children,
      startIcon,
      endIcon,
      fixed: Boolean(
        (props as Record<string, unknown>)['data-compact-navigation-node'],
      ),
    });
    return (
      <Button
        {...props}
        {...display.attributes}
        ref={ref}
        style={
          display.iconsOnly
            ? {
                ...style,
                width: 36,
                minWidth: 36,
                maxWidth: 36,
                paddingLeft: 0,
                paddingRight: 0,
              }
            : style
        }
        type={type}
        variant="outlined"
        color="primary"
        disabled={disabled || loading}
        aria-busy={loading || props['aria-busy']}
        title={props.title ?? (display.iconsOnly ? display.label : undefined)}
        aria-label={
          props['aria-label'] ?? (display.iconsOnly ? display.label : undefined)
        }
        endIcon={display.endIcon}
        children={loading && display.iconsOnly ? null : display.children}
        startIcon={
          loading ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            display.startIcon
          )
        }
        sx={[
          (theme) => actionButtonSx(theme, appearance, glassRelief),
          ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
          ...(display.iconsOnly
            ? [
                {
                  minWidth: 36,
                  width: 36,
                  height: 36,
                  px: 0,
                  '& > .MuiSvgIcon-root': { fontSize: 20 },
                },
              ]
            : []),
        ]}
      />
    );
  },
);
