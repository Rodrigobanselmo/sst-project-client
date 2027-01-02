import { darken, getContrastRatio, type Theme } from '@mui/material/styles';

// Keep a margin above 4.5:1 for the lightly shaded review panels.
export function heatTechnicalColor({ palette }: Theme) {
  return readableColor(palette, palette.primary.main);
}

function readableColor(palette: Theme['palette'], brand: string) {
  if (palette.mode === 'dark') return brand;
  for (const amount of [0, 0.15, 0.3, 0.45, 0.6, 0.75]) {
    const color = amount ? darken(brand, amount) : brand;
    if (getContrastRatio(color, palette.background.paper) >= 5.5) return color;
  }
  return palette.text.primary;
}

export function heatChevronColor({ palette }: Theme) {
  return palette.mode === 'dark' ? palette.primary.main : palette.text.primary;
}

// Scope semantic adjustments to heat. Nested consultations inherit the same tones.
export function heatContrastTheme(theme: Theme): Theme {
  const { palette } = theme;
  if (palette.mode === 'dark') return theme;
  const warning = readableColor(palette, palette.warning.main);
  return {
    ...theme,
    palette: {
      ...palette,
      success: { ...palette.success, main: readableColor(palette, palette.success.main) },
      error: { ...palette.error, main: readableColor(palette, palette.error.main) },
      warning: { ...palette.warning, main: warning, dark: darken(warning, 0.32) },
    },
  };
}
