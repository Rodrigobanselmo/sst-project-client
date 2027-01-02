import assert from 'node:assert/strict';
import { createTheme, getContrastRatio } from '@mui/material/styles';
import { heatTechnicalColor, heatContrastTheme, heatChevronColor } from './heat-technical-color';

for (const main of ['#f6d040', '#ffffff', '#99ff55', '#76cfff', '#132641']) {
  const theme = createTheme({ palette: { mode: 'light', primary: { main } } });
  const color = heatTechnicalColor(theme);
  for (const surface of ['#ffffff', '#f5f5f5', '#ebebeb'])
    assert.ok(getContrastRatio(color, surface) >= 4.5);
  if (main === '#132641') assert.equal(color, main);
  assert.equal(heatTechnicalColor(createTheme({ palette: { mode: 'dark', primary: { main } } })), main);
}

const light = createTheme({ palette: {
  success: { main: '#38bc82' }, warning: { main: '#ecdd00' }, error: { main: '#f44336' },
} });
const adjusted = heatContrastTheme(light);
for (const key of ['success', 'warning', 'error'] as const)
  assert.ok(getContrastRatio(adjusted.palette[key].main, '#ebebeb') >= 4.5);
assert.notEqual(adjusted.palette.warning.main, adjusted.palette.warning.dark);
assert.equal(heatChevronColor(light), light.palette.text.primary);
const dark = createTheme({ palette: { mode: 'dark' } });
assert.equal(heatContrastTheme(dark), dark);
assert.equal(heatChevronColor(dark), dark.palette.primary.main);
