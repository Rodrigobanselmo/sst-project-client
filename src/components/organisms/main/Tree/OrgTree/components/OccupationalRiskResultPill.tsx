import { Box, useTheme } from '@mui/material';
import { FC } from 'react';

import { useSystemRiskMatrixPresentation } from '@v2/services/security/risk-matrix/hooks/useSystemRiskMatrixPresentation';
import { resolveSystemOccupationalChipColors } from '@v2/services/security/risk-matrix/presentation/system-risk-matrix-presentation.util';
import { resolveDisplayedOccupationalChipColorsFromHex } from 'core/utils/helpers/matriz';

/**
 * Pill de RO/residual (recolhido e expandido).
 * Largura mínima cobre labels CUSTOM longos (“Não Tolerável”) sem truncar.
 */
export const OCCUPATIONAL_RISK_RESULT_PILL_MIN_WIDTH = 108;

export type OccupationalRiskResultPillProps = {
  urgent?: boolean;
  label?: string | null;
  level?: number | null;
  /** Hex CUSTOM do snapshot; quando presente, não usa cor SimpleSST do level. */
  resultColor?: string | null;
  /** No grid expandido: alinha ao topo da célula (junto da Probabilidade). */
  alignSelfStart?: boolean;
  textColor?: string;
};

export const OccupationalRiskResultPill: FC<
  OccupationalRiskResultPillProps
> = ({
  label,
  level,
  resultColor,
  alignSelfStart = false,
  textColor,
  urgent = false,
}) => {
  const theme = useTheme();
  const presentation = useSystemRiskMatrixPresentation();
  const customChip = resolveDisplayedOccupationalChipColorsFromHex(resultColor);
  const hasLevel = typeof level === 'number' && level > 0;
  const chip =
    customChip ??
    (hasLevel
      ? resolveSystemOccupationalChipColors(level, presentation)
      : {
          bgcolor: theme.palette.mode === 'dark' ? '#303b4b' : '#e2e8f0',
          color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#475569',
        });

  if (urgent)
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          alignSelf: alignSelfStart ? 'start' : undefined,
          width: OCCUPATIONAL_RISK_RESULT_PILL_MIN_WIDTH,
          gap: 1,
        }}
      >
        <Box
          component="span"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            minHeight: 32,
            px: 2,
            py: 1,
            borderRadius: '999px',
            bgcolor: 'error.main',
            color: 'error.contrastText',
            fontSize: 10,
            fontWeight: 700,
            lineHeight: 1.2,
            textAlign: 'center',
            boxSizing: 'border-box',
          }}
        >
          Risco grave e iminente
        </Box>
        <Box
          component="span"
          sx={{
            color: 'text.primary',
            lineHeight: 1,
            fontSize: 10,
            fontWeight: 600,
            textAlign: 'center',
          }}
        >
          Interromper atividades
        </Box>
      </Box>
    );
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: alignSelfStart ? 'start' : undefined,
        minWidth: OCCUPATIONAL_RISK_RESULT_PILL_MIN_WIDTH,
        width: OCCUPATIONAL_RISK_RESULT_PILL_MIN_WIDTH,
        height: 24,
        maxHeight: 24,
        px: 1,
        py: 0,
        borderRadius: '999px',
        backgroundColor: chip.bgcolor,
        color: textColor ?? chip.color,
        fontSize: 10,
        fontWeight: 600,
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        textAlign: 'center',
        overflow: 'visible',
        boxShadow: '0px 1px 1px 0px rgb(0 0 0 / 5%)',
        boxSizing: 'border-box',
      }}
    >
      {label?.trim() || '--'}
    </Box>
  );
};
