import React from 'react';

import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { resolveRiskChip } from 'core/utils/risk-chip.util';
import { RiskClassificationTags } from 'components/atoms/RiskClassificationTags';

import SFlex from '../SFlex';
import SText from '../SText';
import { riskTypeGlassSx } from './risk-type-glass.styles';

interface ITagRiskProps {
  riskFactor: IRiskFactors;
  isEndDate?: boolean;

  hideRiskName?: boolean;
  neutral?: boolean;
  appearance?: 'solid' | 'glass';
}

export const STagRisk = ({
  isEndDate,
  hideRiskName,
  neutral = false,
  appearance = 'solid',
  riskFactor,
}: ITagRiskProps) => {
  const {
    label: displayType,
    colorKey: riskColorKey,
    chipWidthPx,
    isPsicChip,
  } = resolveRiskChip(riskFactor);

  const chip = (
    <SText
      fontSize={10}
      component="span"
      sx={(theme) => ({
        flexShrink: 0,
        backgroundColor: riskColorKey,
        color: isPsicChip ? 'grey.900' : 'common.white',
        ...(isPsicChip && appearance === 'solid'
          ? {
              border: '1px solid',
              borderColor: 'risk.erg',
              fontWeight: 600,
            }
          : {}),
        ...(appearance === 'glass' && {
          ...riskTypeGlassSx(
            theme,
            (riskColorKey.startsWith('risk.')
              ? theme.palette.risk[
                  riskColorKey.slice(5) as keyof typeof theme.palette.risk
                ]
              : undefined) || theme.palette.grey[500],
          ),
          fontWeight: 600,
        }),
        ...(neutral && {
          backgroundColor: 'action.hover',
          color: 'text.primary',
          border: '1px solid',
          borderColor: 'divider',
          backdropFilter: 'blur(12px)',
          fontWeight: 400,
          '& *': { color: 'inherit' },
        }),
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: chipWidthPx,
        minWidth: chipWidthPx,
        maxWidth: chipWidthPx,
        px: '6px',
        py: '2px',
        borderRadius: '999px',
        boxSizing: 'border-box',
        whiteSpace: 'nowrap',
        textAlign: 'center',
      })}
    >
      <SFlex center>{displayType}</SFlex>
    </SText>
  );

  if (hideRiskName) {
    return <SFlex align="center">{chip}</SFlex>;
  }

  return (
    <SFlex
      align="center"
      gap={1.5}
      sx={{ minWidth: 0, width: '100%', flexWrap: 'wrap' }}
    >
      {chip}
      <SText
        component="span"
        fontSize={14}
        sx={{
          ...(isEndDate && { color: 'error.main' }),
          minWidth: 0,
          flex: 1,
          lineHeight: 1.35,
        }}
      >
        {riskFactor?.name || ''}
      </SText>
      <RiskClassificationTags risk={riskFactor} />
    </SFlex>
  );
};
