import { alpha, darken, lighten, type Theme } from '@mui/material/styles';
import { SUBTYPE_CHIP_BY_NAME } from 'core/utils/risk-chip.util';

export function riskTypeGlassColorKey(code: string) {
  const subtype = Object.values(SUBTYPE_CHIP_BY_NAME).find(({ suffix }) => code === `ERG-${suffix}` || code === suffix);
  if (subtype) return subtype.colorKey;
  return ['FIS', 'QUI', 'BIO', 'ERG', 'ACI', 'OUTROS'].includes(code) ? `risk.${code.toLowerCase()}` : undefined;
}

/** Shared semantic glass surface for risk categories, independent of company brand. */
export function riskTypeGlassSx(theme: Theme, color: string) {
  const dark = theme.palette.mode === 'dark';
  return {
    border: `1px solid ${alpha(color, dark ? 0.32 : 0.24)}`,
    backgroundColor: alpha(color, dark ? 0.14 : 0.09),
    backgroundImage: `linear-gradient(180deg, ${alpha(theme.palette.common.white, dark ? 0.08 : 0.48)}, ${alpha(theme.palette.common.white, dark ? 0.01 : 0.12)})`,
    backdropFilter: 'blur(12px) saturate(115%)',
    WebkitBackdropFilter: 'blur(12px) saturate(115%)',
    boxShadow: `inset 0 1px 0 ${alpha(theme.palette.common.white, dark ? 0.09 : 0.5)}`,
    color: dark ? lighten(color, 0.65) : darken(color, 0.4),
  };
}

export function riskTypeGlassForKeySx(theme: Theme, colorKey: string) {
  const color = colorKey.startsWith('risk.')
    ? theme.palette.risk[colorKey.slice(5) as keyof typeof theme.palette.risk]
    : undefined;
  return riskTypeGlassSx(theme, color || theme.palette.grey[500]);
}
