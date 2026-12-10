import { BoxProps } from '@mui/material';
import { SxProps, Theme } from '@mui/material/styles';
import STooltip from '@v2/components/atoms/STooltip/STooltip';
import {
  SPopperStatus,
  SPopperStatusProps,
} from '@v2/components/organisms/SPopper/addons/SPopperStatus/SPopperStatus';
import { SEditButtonRow } from '../SEditButtonRow/SEditButtonRow';

export interface SStatusButtonRowProps {
  popperStatusProps: Omit<SPopperStatusProps, 'children'>;
  color?: string;
  label: string;
  tooltip?: string;
  buttonProps?: BoxProps;
  labelSx?: SxProps<Theme>;
}

export function SStatusButtonRow({
  label,
  color,
  tooltip,
  popperStatusProps,
  buttonProps,
  labelSx,
}: SStatusButtonRowProps) {
  return (
    <SPopperStatus {...popperStatusProps}>
      <STooltip
        title={tooltip || label}
        placement="left"
        withWrapper
        minLength={tooltip ? 0 : 15}
      >
        <SEditButtonRow
          label={label}
          color={color}
          textProps={{
            sx: {
              color: (theme) =>
                theme.palette.mode === 'dark' ? theme.palette.text.primary : undefined,
              filter: (theme) =>
                theme.palette.mode === 'dark' ? 'none' : 'brightness(0.5)',
              ...labelSx,
            },
          }}
          boxProps={{
            width: '100%',
            ...buttonProps,
            sx: {
              ...(color && {
                backgroundColor: color + '33',
                borderColor: color,
              }),
              ...buttonProps?.sx,
            },
          }}
        />
      </STooltip>
    </SPopperStatus>
  );
}
