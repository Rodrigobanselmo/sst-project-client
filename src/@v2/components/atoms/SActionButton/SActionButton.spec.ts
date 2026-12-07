import assert from 'node:assert/strict';
import { createCustomTheme } from 'configs/theme';
import { actionButtonSx } from './SActionButton.styles';

// Contract: changing the company identity updates brand actions in both modes,
// while routine surfaces and disabled actions remain neutral.
for (const mode of ['light', 'dark'] as const) {
  const themes = ['#F6D040', '#0077CC', '#8B5CF6'].map((primaryColor) =>
    createCustomTheme({ primaryColor, interfaceTheme: mode }),
  );
  const heavyFills = new Set<string>();
  const lightBorders = new Set<string>();
  for (const theme of themes) {
    const glass = actionButtonSx(theme, 'glass');
    const light = actionButtonSx(theme, 'brand-light');
    const heavy = actionButtonSx(theme, 'brand-heavy');
    assert.equal(heavy['&&'].fontWeight, 700);
    heavyFills.add(heavy['&&'].backgroundColor);
    lightBorders.add(light['&&'].borderColor);
    assert.notEqual(light['&&'].color, light['&&'].backgroundColor);
    assert.notEqual(heavy['&&'].color, heavy['&&'].backgroundColor);
    assert.equal(glass['&&'].color, theme.palette.text.primary);
    assert.deepEqual(light['&&.Mui-disabled'], glass['&&.Mui-disabled']);
    assert.deepEqual(heavy['&&.Mui-disabled'], glass['&&.Mui-disabled']);
    assert.equal(
      light['&&:focus-visible'].outlineColor,
      theme.palette.primary.main,
    );
    assert.equal(
      light['&&'].backgroundColor,
      mode === 'dark' ? '#000000' : theme.palette.primary.softBackground,
    );
  }
  assert.equal(heavyFills.size, themes.length);
  assert.equal(lightBorders.size, themes.length);
  assert.equal(
    actionButtonSx(themes[0], 'glass')['&&'].backgroundColor,
    actionButtonSx(themes[1], 'glass')['&&'].backgroundColor,
  );
}
console.log(
  'Action button: company identity and neutral states passed in light/dark.',
);
