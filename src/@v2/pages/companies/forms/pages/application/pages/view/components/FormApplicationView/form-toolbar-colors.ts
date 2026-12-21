import type { Theme } from '@mui/material/styles';
import { resolveBrandInteractionColor } from 'configs/theme/generatePaletteFromColor';

/** Readable company-brand foreground for unfilled form toolbar selections. */
export const formToolbarSelectionColor = (theme: Theme) =>
  resolveBrandInteractionColor(
    theme.palette.primary.main,
    [theme.palette.background.default, theme.palette.background.paper],
    theme.palette.primary.border,
  );
