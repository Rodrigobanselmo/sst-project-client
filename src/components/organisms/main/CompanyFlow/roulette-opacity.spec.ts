/**
 * Distance-based opacity for the expanded NAV-01 roulette.
 * npx tsx src/components/organisms/main/CompanyFlow/roulette-opacity.spec.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  NAVIGATION_ROULETTE_OPACITY_MAX,
  NAVIGATION_ROULETTE_OPACITY_MIN,
  NAVIGATION_ROULETTE_OPACITY_TRANSITION_MS,
  NAVIGATION_ROULETTE_ROW_HEIGHT_PX,
} from './navigation-typography';
import {
  resolveRouletteMaxDistance,
  resolveRouletteOptionOpacity,
} from './roulette-opacity';

assert.equal(NAVIGATION_ROULETTE_OPACITY_MAX, 1);
assert.equal(NAVIGATION_ROULETTE_OPACITY_MIN, 0.2);
assert.equal(NAVIGATION_ROULETTE_OPACITY_TRANSITION_MS, 150);

const row = NAVIGATION_ROULETTE_ROW_HEIGHT_PX;

function opacityAt(position: number, maxPosition: number, selected = false) {
  return resolveRouletteOptionOpacity({
    distance: position * row,
    maxDistance: maxPosition * row,
    selected,
  });
}

function almost(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} !== ${expected}`);
}

assert.equal(resolveRouletteMaxDistance(0, 0), 0);
assert.equal(resolveRouletteMaxDistance(0, 3), 3 * row);
assert.equal(resolveRouletteMaxDistance(5, 2), 5 * row);
assert.equal(resolveRouletteMaxDistance(4, 4), 4 * row);

almost(opacityAt(0, 3), 1.0);
almost(opacityAt(1, 3), 0.733333333333);
almost(opacityAt(2, 3), 0.466666666667);
almost(opacityAt(3, 3), 0.2);

almost(opacityAt(0, 5), 1.0);
almost(opacityAt(1, 5), 0.84);
almost(opacityAt(2, 5), 0.68);
almost(opacityAt(3, 5), 0.52);
almost(opacityAt(4, 5), 0.36);
almost(opacityAt(5, 5), 0.2);

almost(opacityAt(0, 9), 1.0);
almost(opacityAt(1, 9), 0.911111111111);
almost(opacityAt(2, 9), 0.822222222222);
almost(opacityAt(3, 9), 0.733333333333);
almost(opacityAt(4, 9), 0.644444444444);
almost(opacityAt(5, 9), 0.555555555556);
almost(opacityAt(6, 9), 0.466666666667);
almost(opacityAt(7, 9), 0.377777777778);
almost(opacityAt(8, 9), 0.288888888889);
almost(opacityAt(9, 9), 0.2);

for (const itemCount of [2, 3, 4, 6, 9, 12, 21]) {
  const maxPosition = itemCount - 1;
  almost(opacityAt(0, maxPosition), 1);
  almost(opacityAt(maxPosition, maxPosition), 0.2);
  const firstStep = opacityAt(1, maxPosition);
  assert.ok(firstStep < 1);
  assert.ok(firstStep >= 0.2);
  if (maxPosition >= 2) {
    const secondStep = opacityAt(2, maxPosition);
    assert.ok(firstStep > secondStep);
    assert.ok(secondStep >= 0.2);
  }
}

assert.ok(opacityAt(1, 3) < opacityAt(1, 9));

almost(opacityAt(2, 5), opacityAt(2, 5));
almost(
  resolveRouletteOptionOpacity({
    distance: 2 * row,
    maxDistance: 5 * row,
  }),
  resolveRouletteOptionOpacity({
    distance: -2 * row,
    maxDistance: 5 * row,
  }),
);

almost(opacityAt(1, 0), 1);
almost(opacityAt(0, 4), 1);
almost(opacityAt(8, 4), 0.2);
almost(opacityAt(1, 4, true), 1);

almost(
  resolveRouletteOptionOpacity({
    distance: 1.5 * row,
    maxDistance: 3 * row,
  }),
  0.6,
);

const branch = readFileSync(
  join(__dirname, 'CompactNavigationBranch.tsx'),
  'utf8',
);
assert.match(branch, /resolveRouletteOptionOpacity/);
assert.match(branch, /resolveRouletteMaxDistance/);
assert.match(branch, /NAVIGATION_ROULETTE_OPACITY_TRANSITION_MS/);
assert.match(branch, /visualCenter/);
assert.match(branch, /&:hover, &:focus-within/);
assert.match(branch, /opacity,/);
assert.doesNotMatch(branch, /opacity 120ms/);
assert.doesNotMatch(branch, /filter:.*blur/);
assert.doesNotMatch(branch, /scale\(/);

const classic = readFileSync(
  join(__dirname, 'GridNavigationSelector.tsx'),
  'utf8',
);
assert.doesNotMatch(classic, /resolveRouletteOptionOpacity/);
assert.doesNotMatch(classic, /NAVIGATION_ROULETTE_OPACITY_MIN/);

const styles = readFileSync(
  join(__dirname, 'navigation-bracket-preview.styles.ts'),
  'utf8',
);
assert.doesNotMatch(styles, /opacity:/);
assert.match(styles, /fontSize: '14px'/);
assert.match(styles, /fontSize: '18px'/);

console.log('roulette-opacity.spec.ts OK');
