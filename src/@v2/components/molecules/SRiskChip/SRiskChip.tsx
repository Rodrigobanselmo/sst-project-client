import React from 'react';

import {
  Box,
  useTheme,
  getContrastRatio,
  lighten,
  darken,
  alpha,
} from '@mui/material';

import { SRiskChipProps } from './SRiskChip.types';
import SChip from '@v2/components/atoms/SChip/SChip';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { RiskTypeEnum } from '@v2/models/security/enums/risk-type.enum';

const colorMap: Record<RiskTypeEnum | 'PSIC', any> = {
  [RiskTypeEnum.ACI]: {
    color: 'risk.aci',
    bgcolor: 'risk.aciFade',
  },
  [RiskTypeEnum.BIO]: {
    color: 'risk.bio',
    bgcolor: 'risk.bioFade',
  },
  [RiskTypeEnum.ERG]: {
    color: 'risk.erg',
    bgcolor: 'risk.ergFade',
  },
  [RiskTypeEnum.FIS]: {
    color: 'risk.fis',
    bgcolor: 'risk.fisFade',
  },
  [RiskTypeEnum.QUI]: {
    color: 'risk.qui',
    bgcolor: 'risk.quiFade',
  },
  [RiskTypeEnum.OUTROS]: {
    color: 'risk.outros',
    bgcolor: 'risk.outrosFade',
  },
  PSIC: {
    color: 'risk.erg',
    borderColor: 'risk.psic',
    bgcolor: 'risk.psicFade',
  },
};

const sizeMap = {
  md: {
    fontSize: 9,
    padding: '1px 4px',
    width: '30px',
    minWidth: 'fit-content',
  },
  lg: {
    fontSize: 12,
    padding: '1px 4px',
    width: '30px',
    minWidth: 'fit-content',
  },
};

export const SRiskChip = ({
  type,
  size = 'md',
  subTypes,
  accessibleContrast = false,
}: SRiskChipProps) => {
  const theme = useTheme();
  const isPsicologico = subTypes?.some(
    (subType) => subType.name === 'Psicossociais',
  );

  const typeName = isPsicologico ? 'PSIC' : type;

  const resolveColor = (path: string): string =>
    path.split('.').reduce((value: any, key) => value[key], theme.palette);
  let color = resolveColor(colorMap[typeName].color);
  let borderColor = resolveColor(
    colorMap[typeName].borderColor || colorMap[typeName].color,
  );
  if (accessibleContrast) {
    const adjust = (initial: string) => {
      let result = initial;
      for (
        let i = 0;
        i < 20 &&
        Math.min(
          getContrastRatio(result, theme.palette.background.paper),
          getContrastRatio(result, theme.palette.background.default),
        ) < 4.5;
        i++
      ) {
        result =
          theme.palette.mode === 'dark'
            ? lighten(result, 0.12)
            : darken(result, 0.12);
      }
      return result;
    };
    color = adjust(color);
    borderColor = adjust(borderColor);
  }
  return (
    <SFlex
      borderRadius={1}
      center
      minWidth={sizeMap[size].minWidth}
      width={sizeMap[size].width}
      bgcolor={
        accessibleContrast ? alpha(color, 0.04) : colorMap[typeName].bgcolor
      }
      p={sizeMap[size].padding}
      border={'1px solid'}
      borderColor={
        accessibleContrast
          ? borderColor
          : colorMap[typeName].borderColor || colorMap[typeName].color
      }
    >
      <SText
        fontWeight="500"
        color={accessibleContrast ? color : colorMap[typeName].color}
        fontSize={sizeMap[size].fontSize}
      >
        {typeName}
      </SText>
    </SFlex>
  );
};
