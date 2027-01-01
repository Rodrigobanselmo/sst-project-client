import React, { FC } from 'react';
import { Box } from '@mui/material';
import { useSnackbar } from 'notistack';

import SFlex from 'components/atoms/SFlex';
import STooltip from 'components/atoms/STooltip';

import { STSFlex, STText } from './styles';
import { SelectedNumberProps } from './types';

export const SelectedNumber: FC<{ children?: any } & SelectedNumberProps> = ({
  handleSelect,
  selectedNumber,
  selectedTooltip,
  disabledGtEqual = 7,
  handleHelp,
  disabledReason,
  getDisabledReason,
  disabledNumbers,
  informationalExclamation,
}) => {
  const { enqueueSnackbar } = useSnackbar();

  return (
    <SFlex maxHeight={24} center>
      {[1, 2, 3, 4, 5, 6].map((number) => {
        if (number === 6 && informationalExclamation) return (
          <STooltip key="matrix-info" title={informationalExclamation} arrow enterTouchDelay={0}>
            <STSFlex
              role="button"
              tabIndex={0}
              aria-label="Sem correspondência na matriz — explicação"
              data-testid="quantitative-matrix-info"
              sx={theme=>({backgroundColor:theme.palette.warning.main, cursor:'help', '& .MuiTypography-root':{color:theme.palette.getContrastText(theme.palette.warning.main)}})}
              onClick={()=>enqueueSnackbar(informationalExclamation,{variant:'info'})}
              onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();enqueueSnackbar(informationalExclamation,{variant:'info'});}}}
              center
            ><STText>!</STText></STSFlex>
          </STooltip>
        );
        const isDisabledByThreshold = number >= disabledGtEqual;
        const isDisabledByList = disabledNumbers?.includes(number) || false;
        const isDisabled = isDisabledByThreshold || isDisabledByList;
        const blockedReason = getDisabledReason?.(number) || disabledReason;
        const tooltipTitle =
          isDisabled && blockedReason
            ? blockedReason
            : number === 6
              ? 'Interromper atividades'
              : '';

        return (
          <STooltip
            key={number}
            arrow
            title={number === selectedNumber && selectedTooltip ? selectedTooltip : tooltipTitle ? <Box component="span" sx={{ whiteSpace: 'pre-line' }}>{tooltipTitle}</Box> : ''}
          >
            <STSFlex
              aria-label={number === 6 && selectedNumber === 6 ? 'Interromper atividades — condição identificada' : undefined}
              sx={number === 6 && selectedNumber === 6 ? theme => ({
                backgroundColor: theme.palette.error.main,
                '& .MuiTypography-root': { color: theme.palette.error.contrastText },
              }) : undefined}
              tabIndex={selectedTooltip && number === selectedNumber ? 0 : undefined}
              selected={selectedNumber === number ? 1 : 0}
              onClick={() => {
                if (isDisabled) {
                  if (blockedReason) {
                    enqueueSnackbar(blockedReason, { variant: 'info' });
                  }
                  return;
                }

                if (handleSelect)
                  handleSelect(number);
              }}
              disabled={isDisabled ? 1 : 0}
              center
            >
              <STText selected={selectedNumber === number ? 1 : 0}>
                {number === 6 ? '!' : number}
              </STText>
            </STSFlex>
          </STooltip>
        );
      })}
      {handleHelp && (
        <STooltip title="Precisando de ajuda?">
          <STSFlex
            onClick={handleHelp}
            sx={{ backgroundColor: 'grey.600' }}
            center
          >
            <STText sx={{ color: 'white' }}>?</STText>
          </STSFlex>
        </STooltip>
      )}
    </SFlex>
  );
};
