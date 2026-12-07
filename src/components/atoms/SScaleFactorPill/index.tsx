import { Box } from '@mui/material';
import { useSystemRiskMatrixPresentation } from '@v2/services/security/risk-matrix/hooks/useSystemRiskMatrixPresentation';
import { resolveSystemAxisLevelChipColors } from '@v2/services/security/risk-matrix/presentation/system-risk-matrix-presentation.util';

import {
  formatSimpleSstScaleFactorLabel,
  SimpleSstScaleFactorKind,
} from 'core/utils/helpers/simple-sst-scale-chip.util';

export type SScaleFactorPillProps = {
  kind: SimpleSstScaleFactorKind;
  value?: number | null;
  label?: string;
  horizontalPadding?: number;
  chipColors?: {
    bgcolor: string;
    color: string;
  };
};

export function SScaleFactorPill({
  kind,
  value,
  chipColors,
  label,
  horizontalPadding = 1.5,
}: SScaleFactorPillProps) {
  const systemPresentation = useSystemRiskMatrixPresentation();
  const hasValue = typeof value === 'number' && value > 0;
  const chip = hasValue
    ? chipColors ?? resolveSystemAxisLevelChipColors(value, systemPresentation)
    : { bgcolor: 'grey.200', color: 'text.secondary' };

  return (
    <Box
      component="span"
      aria-label={
        hasValue
          ? `${kind === 'S' ? 'Severidade' : 'Probabilidade'} ${value}`
          : undefined
      }
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 34,
        height: 22,
        px: horizontalPadding,
        flexShrink: 0,
        borderRadius: '999px',
        backgroundColor: chip.bgcolor,
        color: chip.color,
        fontSize: 11,
        fontWeight: 700,
        lineHeight: 1,
        letterSpacing: 0.2,
        boxShadow: '0px 1px 1px 0px rgb(0 0 0 / 5%)',
      }}
    >
      {label ?? formatSimpleSstScaleFactorLabel(kind, hasValue ? value : null)}
    </Box>
  );
}
