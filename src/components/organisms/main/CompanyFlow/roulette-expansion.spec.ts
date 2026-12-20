/**
 * Dynamic roulette expansion for NAV-01.
 * npx tsx src/components/organisms/main/CompanyFlow/roulette-expansion.spec.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  NAVIGATION_ROULETTE_PAD_CLEARANCE_PX,
  NAVIGATION_ROULETTE_RESTING_PAD_PX,
  resolveRouletteExpansion,
} from './roulette-expansion';
import {
  NAVIGATION_ROULETTE_RESTING_PAD_PX as SHARED_RESTING_PAD_PX,
  NAVIGATION_ROULETTE_ROW_HEIGHT_PX,
} from './navigation-typography';

const row = NAVIGATION_ROULETTE_ROW_HEIGHT_PX;
const clearance = NAVIGATION_ROULETTE_PAD_CLEARANCE_PX;

function expand(
  itemCount: number,
  selectedIndex: number,
  safeBottom = 900,
  anchorCenterY = 220,
) {
  return resolveRouletteExpansion({
    itemCount,
    selectedIndex,
    anchorCenterY,
    currentPadTopPx: NAVIGATION_ROULETTE_RESTING_PAD_PX,
    safeTop: 60,
    safeBottom,
  });
}

const three = expand(3, 0);
assert.equal(three.visibleRows, 3);
assert.equal(three.rowsAbove, 0);
assert.equal(three.rowsBelow, 2);
assert.equal(three.scrollable, false);
assert.equal(three.heightPx, 3 * row);
assert.equal(three.padTopPx, NAVIGATION_ROULETTE_RESTING_PAD_PX);
assert.equal(three.padBottomPx, 2 * row + clearance);
assert.ok(three.padBottomPx > NAVIGATION_ROULETTE_RESTING_PAD_PX);

const six = expand(6, 1);
assert.equal(six.visibleRows, 6);
assert.equal(six.rowsAbove, 1);
assert.equal(six.rowsBelow, 4);
assert.equal(six.scrollable, false);
assert.equal(six.heightPx, 6 * row);

const twelve = expand(12, 4);
assert.equal(twelve.visibleRows, 12);
assert.equal(twelve.rowsAbove, 4);
assert.equal(twelve.rowsBelow, 7);
assert.equal(twelve.scrollable, false);
assert.equal(twelve.heightPx, 12 * row);
assert.equal(twelve.centerOffsetPx, 4 * row);
assert.equal(twelve.padTopPx, 4 * row + clearance);
assert.equal(twelve.padBottomPx, 7 * row + clearance);
assert.ok(twelve.padTopPx > NAVIGATION_ROULETTE_RESTING_PAD_PX);

const nine = expand(9, 8);
assert.equal(nine.visibleRows, 9);
assert.equal(nine.rowsAbove, 8);
assert.equal(nine.rowsBelow, 0);
assert.equal(nine.scrollable, false);

const cramped = expand(20, 6, 60 + 5 * row, 180);
assert.ok(cramped.visibleRows <= 5);
assert.ok(cramped.visibleRows < 20);
assert.equal(cramped.scrollable, true);
assert.ok(cramped.rowsAbove >= 0);
assert.ok(cramped.rowsBelow >= 0);
assert.equal(cramped.visibleRows, cramped.rowsAbove + 1 + cramped.rowsBelow);
assert.ok(cramped.heightPx <= 5 * row);

const resizedTall = expand(12, 3, 900);
const resizedShort = expand(12, 3, 60 + 4 * row, 180);
assert.equal(resizedTall.visibleRows, 12);
assert.equal(resizedTall.scrollable, false);
assert.ok(resizedShort.visibleRows < 12);
assert.equal(resizedShort.scrollable, true);

const shortMiddle = resolveRouletteExpansion({
  itemCount: 11,
  selectedIndex: 3,
  anchorCenterY: 120,
  currentPadTopPx: NAVIGATION_ROULETTE_RESTING_PAD_PX,
  safeTop: 60,
  safeBottom: 60 + 7 * row,
});
assert.ok(shortMiddle.visibleRows <= 7);
assert.ok(shortMiddle.visibleRows < 11);
assert.equal(shortMiddle.scrollable, true);
assert.ok(shortMiddle.rowsAbove > 0);
assert.ok(shortMiddle.rowsBelow > 0);

// A circular list has real options on both sides even at either catalog edge.
for (const selectedIndex of [0, 5, 10]) {
  const circular = resolveRouletteExpansion({
    itemCount: 11,
    selectedIndex,
    circular: true,
    anchorCenterY: 120,
    currentPadTopPx: NAVIGATION_ROULETTE_RESTING_PAD_PX,
    safeTop: 60,
    safeBottom: 900,
  });
  assert.equal(circular.rowsAbove, 5);
  assert.equal(circular.rowsBelow, 5);
  assert.equal(circular.visibleRows, 11);
  assert.ok(circular.padTopPx > NAVIGATION_ROULETTE_RESTING_PAD_PX);
  const movedCenter =
    120 + circular.padTopPx - NAVIGATION_ROULETTE_RESTING_PAD_PX;
  assert.ok(movedCenter - circular.centerOffsetPx - row / 2 >= 60);
  assert.ok(movedCenter + circular.rowsBelow * row + row / 2 <= 900);
}
const shortCircular = resolveRouletteExpansion({
  itemCount: 20,
  selectedIndex: 0,
  circular: true,
  anchorCenterY: 120,
  currentPadTopPx: NAVIGATION_ROULETTE_RESTING_PAD_PX,
  safeTop: 60,
  safeBottom: 60 + 5 * row + clearance,
});
assert.ok(shortCircular.visibleRows <= 5);
assert.ok(shortCircular.rowsAbove > 0);
assert.ok(shortCircular.rowsBelow > 0);
assert.ok(Math.abs(shortCircular.rowsAbove - shortCircular.rowsBelow) <= 1);
assert.equal(shortCircular.scrollable, true);

const beforeAndAfter = expand(8, 3);
assert.equal(beforeAndAfter.rowsAbove, 3);
assert.equal(beforeAndAfter.rowsBelow, 4);
assert.equal(beforeAndAfter.scrollable, false);

const collapsedPad = NAVIGATION_ROULETTE_RESTING_PAD_PX;
assert.equal(collapsedPad, NAVIGATION_ROULETTE_ROW_HEIGHT_PX);
assert.equal(collapsedPad, SHARED_RESTING_PAD_PX);
assert.equal(collapsedPad, 34);
const single = expand(1, 0);
assert.equal(single.padTopPx, collapsedPad);
assert.equal(single.padBottomPx, collapsedPad);
assert.notEqual(twelve.padBottomPx, collapsedPad);
assert.ok(twelve.padTopPx > collapsedPad);

const branch = readFileSync(
  join(__dirname, 'CompactNavigationBranch.tsx'),
  'utf8',
);
assert.match(branch, /resolveRouletteExpansion/);
assert.match(branch, /measureRouletteSafeArea/);
assert.match(branch, /forceUpdate/);
assert.match(branch, /transitionend/);
assert.match(branch, /performance.now\(\) - started < 240/);
assert.doesNotMatch(branch, /Math\.min\(9/);
assert.doesNotMatch(branch, /maxHeight: '55vh'/);
assert.match(branch, /onWheel=\{cancelSnap\}/);
assert.match(branch, /data-wheel-index/);

const rowSource = readFileSync(
  join(__dirname, 'HorizontalNavigationRow.tsx'),
  'utf8',
);
assert.match(rowSource, /--roulette-expand-pt/);
assert.match(rowSource, /--roulette-expand-pb/);
assert.match(rowSource, /padding-bottom 180ms ease/);
assert.doesNotMatch(rowSource, /data-navigation-expanded-rows="9"/);
assert.match(rowSource, /NAVIGATION_ROULETTE_RESTING_PAD_PX/);
assert.doesNotMatch(rowSource, /71px/);

const hover = readFileSync(
  join(__dirname, 'useHoverNavigationWheel.ts'),
  'utf8',
);
assert.match(hover, /roulettePointerLock/);
assert.match(hover, /roulettePointerLocked\(\)/);

const host = readFileSync(
  join(__dirname, 'CompanyWorkspaceContextualNav.tsx'),
  'utf8',
);
assert.match(host, /data-navigation-preview-host="true"/);
assert.doesNotMatch(host, /mb: '-40px'/);

const v2Container = readFileSync(
  join(__dirname, '../../../../@v2/components/atoms/SContainer/SContainer.tsx'),
  'utf8',
);
assert.match(v2Container, /data-page-container="true"/);

const selector = readFileSync(
  join(__dirname, 'GridNavigationSelector.tsx'),
  'utf8',
);
assert.match(selector, /fontSize: compactList \? 12/);
assert.match(selector, /presentation === 'cards'/);
assert.doesNotMatch(selector, /data-navigation-expanded-rows=\{Math\.min\(9/);

const classicCards = readFileSync(
  join(__dirname, 'GridNavigationSelector.tsx'),
  'utf8',
);
assert.match(classicCards, /minHeight: \{ xs: 44, md: 34 \}/);
assert.match(classicCards, /fontSize: 17/);

console.log('roulette-expansion.spec.ts OK');
