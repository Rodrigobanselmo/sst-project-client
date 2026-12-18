import { useActionButtonDisplay } from 'core/hooks/useActionDisplay';
import React, { FC } from 'react';

import { STButton } from './styles';
import { SButtonProps } from './types';

/**
 * @deprecated
 * This method is deprecated and has been replaced by newMethod()
 */
export const SButton: FC<{ children?: any } & SButtonProps> = ({
  children,
  loading,
  variant = 'contained',
  shadow,
  xsmall,
  startIcon,
  endIcon,
  sx,
  ...props
}) => {
  const display = useActionButtonDisplay({ children, startIcon, endIcon });
  return (
    <STButton
      variant={variant}
      _small={xsmall ? 1 : 0}
      _variant={variant}
      _shadow={shadow ? 1 : 0}
      loading={loading}
      {...props}
      {...display.attributes}
      startIcon={display.startIcon}
      endIcon={display.endIcon}
      title={props.title ?? (display.iconsOnly ? display.label : undefined)}
      aria-label={
        props['aria-label'] ?? (display.iconsOnly ? display.label : undefined)
      }
      sx={[
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ...(display.iconsOnly
          ? [{ minWidth: 36, width: 36, height: 36, px: 0 }]
          : []),
      ]}
    >
      {display.children}
    </STButton>
  );
};
