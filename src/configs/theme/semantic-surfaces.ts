import colors from './palette';

export type InterfaceTheme = 'light' | 'dark';

export function parseInterfaceTheme(value: unknown): InterfaceTheme {
  return value === 'dark' ? 'dark' : 'light';
}

const lightBackground = colors.background;
const lightText = colors.text;

/** Valor original do fundo escuro. Mantido para reversão independente do experimento. */
export const DARK_PAGE_BACKGROUND_ORIGINAL = '#12151C';
/** Experimento visual: preto absoluto no canvas das páginas em modo escuro. */
export const DARK_PAGE_CANVAS_EXPERIMENT = '#000000';
export const DARK_PAGE_CANVAS_EXPERIMENT_ENABLED = true;

export function getPageCanvasBackground(
  mode: InterfaceTheme,
  fallbackDefault: string,
) {
  if (mode === 'dark' && DARK_PAGE_CANVAS_EXPERIMENT_ENABLED) {
    return DARK_PAGE_CANVAS_EXPERIMENT;
  }
  return fallbackDefault;
}

export const lightSurfaceTokens = {
  background: { ...lightBackground },
  text: {
    ...lightText,
    primary: lightText.main,
    secondary: lightText.medium,
    disabled: lightText.lightest,
  },
};

const darkTextTokens = {
  dark: '#FFFFFF',
  main: '#E2E8F0',
  medium: '#CBD5E0',
  light: '#A0AEC0',
  lightest: '#718096',
  label: '#A0AEC0',
  primary: '#E2E8F0',
  secondary: '#A0AEC0',
  disabled: '#718096',
};

/** Superfícies escuras originais, cinza-azuladas. */
export const darkSurfaceTokensOriginal = {
  background: {
    default: DARK_PAGE_BACKGROUND_ORIGINAL,
    paper: '#1A202C',
    darkPaper: '#12151C',
    dark: '#1A202C',
    divider: '#2D3748',
    border: '#4A5568',
    lightGray: '#1F2530',
    box: '#222833',
    disabled: '#2D3748',
  },
  text: darkTextTokens,
};

/** Harmonização neutra sobre o canvas preto. */
export const darkSurfaceTokensHarmonized = {
  background: {
    default: DARK_PAGE_CANVAS_EXPERIMENT,
    paper: '#0C0C0C',
    darkPaper: '#000000',
    dark: '#0C0C0C',
    divider: '#1F1F1F',
    border: '#333333',
    lightGray: '#121212',
    box: '#141414',
    disabled: '#242424',
  },
  text: darkTextTokens,
};

export const darkSurfaceTokens = DARK_PAGE_CANVAS_EXPERIMENT_ENABLED
  ? darkSurfaceTokensHarmonized
  : darkSurfaceTokensOriginal;

export function getSurfaceTokens(mode: InterfaceTheme) {
  return mode === 'dark' ? darkSurfaceTokens : lightSurfaceTokens;
}
