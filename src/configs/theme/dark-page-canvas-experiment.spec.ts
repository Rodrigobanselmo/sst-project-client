/**
 * Experimento visual: canvas preto absoluto e harmonização neutra no modo escuro.
 * Independente da UI-04. Reversão: DARK_PAGE_CANVAS_EXPERIMENT_ENABLED = false.
 * npx tsx src/configs/theme/dark-page-canvas-experiment.spec.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { createCustomTheme } from 'configs/theme';
import {
  DARK_PAGE_BACKGROUND_ORIGINAL,
  DARK_PAGE_CANVAS_EXPERIMENT,
  DARK_PAGE_CANVAS_EXPERIMENT_ENABLED,
  darkSurfaceTokensHarmonized,
  darkSurfaceTokensOriginal,
  getPageCanvasBackground,
} from './semantic-surfaces';

assert.equal(DARK_PAGE_BACKGROUND_ORIGINAL, '#12151C');
assert.equal(DARK_PAGE_CANVAS_EXPERIMENT, '#000000');
assert.equal(DARK_PAGE_CANVAS_EXPERIMENT_ENABLED, true);
assert.equal(darkSurfaceTokensOriginal.background.default, '#12151C');
assert.equal(darkSurfaceTokensOriginal.background.paper, '#1A202C');
assert.equal(darkSurfaceTokensHarmonized.background.default, '#000000');
assert.equal(darkSurfaceTokensHarmonized.background.paper, '#0C0C0C');
assert.equal(darkSurfaceTokensHarmonized.background.divider, '#1F1F1F');
assert.equal(darkSurfaceTokensHarmonized.text.primary, '#E2E8F0');

const light = createCustomTheme({ interfaceTheme: 'light' });
const dark = createCustomTheme({ interfaceTheme: 'dark' });

assert.equal(light.palette.background.default, '#F5F5F7');
assert.equal(light.palette.background.paper, '#FFFFFF');
assert.equal(dark.palette.background.default, DARK_PAGE_CANVAS_EXPERIMENT);
assert.equal(dark.palette.background.paper, '#0C0C0C');
assert.equal(dark.palette.background.box, '#141414');
assert.equal(dark.palette.background.divider, '#1F1F1F');
assert.equal(dark.palette.sidebar.background, DARK_PAGE_CANVAS_EXPERIMENT);
assert.equal(dark.palette.text.primary, '#E2E8F0');
assert.equal(
  getPageCanvasBackground('dark', dark.palette.background.default),
  '#000000',
);
assert.equal(
  getPageCanvasBackground('light', light.palette.background.default),
  light.palette.background.default,
);

const themeIndex = readFileSync(resolve('src/configs/theme/index.ts'), 'utf8');
assert.equal(themeIndex.includes('getPageCanvasBackground'), true);
assert.equal(themeIndex.includes('toolbarOpticalGlassSx'), false);

const toolbar = readFileSync(
  resolve('src/configs/theme/toolbar-glass.ts'),
  'utf8',
);
assert.equal(toolbar.includes('#000000'), false);
assert.equal(/minHeight: '32px'/.test(toolbar), true);
assert.equal(toolbar.includes('DARK_PAGE_CANVAS_EXPERIMENT_ENABLED'), true);
assert.equal(toolbar.includes('rgba(12, 12, 12, 0.42)'), true);
assert.equal(toolbar.includes('rgba(26, 33, 46, 0.64)'), true);
assert.equal(toolbar.includes('rgba(255,255,255,0.08)'), true);
assert.equal(toolbar.includes('zIndex: 2'), true);

const header = readFileSync(
  resolve('src/components/organisms/main/Header/index.tsx'),
  'utf8',
);
assert.equal(
  /isDark \? 'transparent' : 'background.default'/.test(header),
  true,
);

console.log('dark-page-canvas-experiment.spec.ts ok');
