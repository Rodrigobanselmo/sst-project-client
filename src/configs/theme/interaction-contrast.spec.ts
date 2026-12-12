import assert from 'node:assert/strict';
import chroma from 'chroma-js';
import { resolveBrandInteractionColor } from './generatePaletteFromColor';
import { createCustomTheme } from './index';

const brand = '#F6D040';
const lightSurfaces = ['#FFFFFF', '#F5F5F7', '#F7FAFC'];
const darkSurfaces = ['#12151C', '#1A202C', '#222833'];
const automatic = resolveBrandInteractionColor(brand, lightSurfaces);
assert.notEqual(automatic, brand);
for (const surface of lightSurfaces)
  assert.ok(chroma.contrast(automatic, surface) >= 4.5);
assert.equal(
  resolveBrandInteractionColor(brand, darkSurfaces, '#2153B7'),
  brand,
);
assert.equal(
  resolveBrandInteractionColor(brand, lightSurfaces, '#2153B7'),
  '#2153B7',
);
assert.equal(
  resolveBrandInteractionColor(brand, lightSurfaces, '#FFFFFF'),
  automatic,
);
assert.equal(
  resolveBrandInteractionColor(brand, lightSurfaces, 'invalid'),
  automatic,
);
assert.equal(
  resolveBrandInteractionColor('#2153B7', lightSurfaces, '#111111'),
  '#2153B7',
);
const theme = createCustomTheme({
  primaryColor: brand,
  lowContrastColor: '#2153B7',
  interfaceTheme: 'light',
});
assert.equal(theme.palette.primary.main, brand);
assert.equal(theme.palette.primary.border, '#2153B7');
console.log('interaction contrast ok');
