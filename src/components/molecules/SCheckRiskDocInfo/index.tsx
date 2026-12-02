import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { FC, useRef } from 'react';
import { RiCloseFill } from 'react-icons/ri';

import { Icon } from '@mui/material';
import SCheckBox from 'components/atoms/SCheckBox';
import SFlex from 'components/atoms/SFlex';
import { useDebouncedCallback } from 'use-debounce';

import { IRiskDocInfo } from 'core/interfaces/api/IRiskFactors';

import { UnmountBox } from '../form/unmount-box';
import { ISCheckRiskDocInfo } from './types';

export const SCheckRiskDocInfo: FC<{ children?: any } & ISCheckRiskDocInfo> = ({
  rounded = false,
  riskDocInfo,
  onUnmount,
  onSelectCheck,
  ...props
}) => {
  const ref = useRef({} as Partial<IRiskDocInfo>);
  const old = {
    isPGR: riskDocInfo?.isPGR,
    isPPP: riskDocInfo?.isPPP,
    isAso: riskDocInfo?.isAso,
    isPCMSO: riskDocInfo?.isPCMSO,
  };

  const handleDebounceChange = useDebouncedCallback(() => {
    onSelectCheck(ref.current);
    // ref.current = {};
  }, 800);

  const onChange = (data: Partial<IRiskDocInfo>) => {
    ref.current = { ...old, ...ref.current, ...data };
    handleDebounceChange();
  };

  return (
    <UnmountBox
      unmountOnChangeDefault
      defaultValue={onUnmount || riskDocInfo}
      sx={{
        display: 'flex',
        '.MuiFormControlLabel-root': {
          '.MuiFormControlLabel-label': {
            color: (theme) =>
              theme.palette.mode === 'dark'
                ? '#e2e8f0'
                : theme.palette.text.primary,
            fontSize: 10,
          },
          svg: { fontSize: 15 },
          'svg[data-testid="CheckBoxOutlineBlankIcon"]': {
            color: (theme) =>
              theme.palette.mode === 'dark'
                ? '#94a3b8'
                : theme.palette.grey[400],
          },
        },
      }}
      {...props}
    >
      <SCheckBox
        {...(rounded
          ? {
              icon: <RadioButtonUncheckedIcon />,
              checkedIcon: <CheckCircleIcon />,
            }
          : {})}
        label="PGR"
        defaultChecked={riskDocInfo?.isPGR ?? true}
        onChange={(e) => {
          e.stopPropagation();
          onChange({ isPGR: e.target?.checked });
        }}
      />
      <SCheckBox
        {...(rounded
          ? {
              icon: <RadioButtonUncheckedIcon />,
              checkedIcon: <CheckCircleIcon />,
            }
          : {})}
        label="PPP"
        defaultChecked={riskDocInfo?.isPPP ?? true}
        onChange={(e) => {
          e.stopPropagation();
          onChange({ isPPP: e.target?.checked });
        }}
      />
      <SCheckBox
        {...(rounded
          ? {
              icon: <RadioButtonUncheckedIcon />,
              checkedIcon: <CheckCircleIcon />,
            }
          : {})}
        label="PCMSO"
        defaultChecked={riskDocInfo?.isPCMSO ?? true}
        onChange={(e) => {
          e.stopPropagation();
          onChange({ isPCMSO: e.target?.checked });
        }}
      />
      <SCheckBox
        {...(rounded
          ? {
              icon: <RadioButtonUncheckedIcon />,
              checkedIcon: <CheckCircleIcon />,
            }
          : {})}
        label="ASO"
        defaultChecked={riskDocInfo?.isAso ?? true}
        onChange={(e) => {
          e.stopPropagation();
          onChange({ isAso: e.target?.checked });
        }}
      />
    </UnmountBox>
  );
};
