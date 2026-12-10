import { FC } from 'react';
import { Tooltip } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

import { SButton } from '@v2/components/atoms/SButton/SButton';
import { STableButtonProps } from './STableButtonProps.types';

export const STableButton: FC<STableButtonProps> = ({
  command = false,
  ...props
}) => {
  if (command) {
    const RightIcon = props.rightIcon;
    return (
      <Tooltip title={props.tooltip || ''}>
        <span>
          <SActionButton
            {...props.buttonProps}
            appearance="command"
            onClick={props.onClick}
            disabled={props.disabled}
            loading={props.loading}
            startIcon={props.icon}
            endIcon={RightIcon ? <RightIcon /> : undefined}
            aria-label={props.text}
          >
            {props.text}
          </SActionButton>
        </span>
      </Tooltip>
    );
  }
  return <SButton {...props} />;
};
