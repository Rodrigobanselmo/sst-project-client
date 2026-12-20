import {
  NAVIGATION_ROULETTE_RESTING_PAD_PX,
  NAVIGATION_ROULETTE_ROW_HEIGHT_PX,
} from './navigation-typography';

export { NAVIGATION_ROULETTE_RESTING_PAD_PX };
/** Extra expanded inset so a grown option row is not flush with the safe-area edge. */
export const NAVIGATION_ROULETTE_PAD_CLEARANCE_PX = 3;
export const NAVIGATION_ROULETTE_VIEWPORT_MARGIN_PX = 12;

export type RouletteExpansionInput = {
  itemCount: number;
  selectedIndex: number;
  circular?: boolean;
  anchorCenterY: number;
  currentPadTopPx: number;
  safeTop: number;
  safeBottom: number;
  rowHeight?: number;
  clearancePx?: number;
};

export type RouletteExpansion = {
  rowsAbove: number;
  rowsBelow: number;
  visibleRows: number;
  centerOffsetPx: number;
  heightPx: number;
  padTopPx: number;
  padBottomPx: number;
  scrollable: boolean;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Expanded roulette height follows the real option count.
 * The viewport is the only ceiling: when every option fits, all of them
 * stay visible; otherwise the window uses the largest height that still
 * keeps the selected row on the trigger and leaves internal scrolling.
 */
export function resolveRouletteExpansion(
  input: RouletteExpansionInput,
): RouletteExpansion {
  const rowHeight = input.rowHeight ?? NAVIGATION_ROULETTE_ROW_HEIGHT_PX;
  const clearancePx = input.clearancePx ?? NAVIGATION_ROULETTE_PAD_CLEARANCE_PX;
  const itemCount = Math.max(1, input.itemCount);
  const selectedIndex = clamp(input.selectedIndex, 0, itemCount - 1);
  // Circular pickers can show the previous cycle above even at index zero.
  // Keep the axis in the middle of the visible window, independent of selection.
  const desiredAbove = input.circular
    ? Math.floor((itemCount - 1) / 2)
    : selectedIndex;
  const desiredBelow = itemCount - 1 - desiredAbove;
  const safeHeight = Math.max(rowHeight, input.safeBottom - input.safeTop);
  const maxRows = Math.max(1, Math.floor(safeHeight / rowHeight));

  const padFor = (rowsAbove: number, rowsBelow: number) => ({
    padTopPx: Math.max(
      NAVIGATION_ROULETTE_RESTING_PAD_PX,
      rowsAbove * rowHeight + clearancePx,
    ),
    padBottomPx: Math.max(
      NAVIGATION_ROULETTE_RESTING_PAD_PX,
      rowsBelow * rowHeight + clearancePx,
    ),
  });

  const finish = (
    rowsAbove: number,
    rowsBelow: number,
    scrollable: boolean,
  ): RouletteExpansion => {
    const visibleRows = rowsAbove + 1 + rowsBelow;
    const pads = padFor(rowsAbove, rowsBelow);
    return {
      rowsAbove,
      rowsBelow,
      visibleRows,
      centerOffsetPx: rowsAbove * rowHeight,
      heightPx: visibleRows * rowHeight,
      padTopPx: pads.padTopPx,
      padBottomPx: pads.padBottomPx,
      scrollable,
    };
  };

  const place = (rowsAbove: number, rowsBelow: number) => {
    const minPadTop =
      input.currentPadTopPx +
      (input.safeTop +
        rowHeight / 2 +
        rowsAbove * rowHeight -
        input.anchorCenterY);
    const maxPadTop =
      input.currentPadTopPx +
      (input.safeBottom -
        rowHeight / 2 -
        rowsBelow * rowHeight -
        input.anchorCenterY);
    const naturalPadTop = Math.max(
      NAVIGATION_ROULETTE_RESTING_PAD_PX,
      rowsAbove * rowHeight + clearancePx,
    );
    const padTopPx = Math.max(naturalPadTop, minPadTop);
    if (padTopPx > maxPadTop + 0.5) return null;
    return { rowsAbove, rowsBelow, padTopPx };
  };

  const visibleTarget = Math.min(itemCount, maxRows);
  for (let visible = visibleTarget; visible >= 1; visible -= 1) {
    const maxAbove = Math.min(
      desiredAbove,
      input.circular ? Math.floor((visible - 1) / 2) : visible - 1,
    );
    for (let rowsAbove = maxAbove; rowsAbove >= 0; rowsAbove -= 1) {
      const rowsBelow = Math.min(desiredBelow, visible - 1 - rowsAbove);
      if (rowsAbove + 1 + rowsBelow < visible) continue;
      const placed = place(rowsAbove, rowsBelow);
      if (!placed) continue;
      const expansion = finish(
        placed.rowsAbove,
        placed.rowsBelow,
        placed.rowsAbove < desiredAbove || placed.rowsBelow < desiredBelow,
      );
      return { ...expansion, padTopPx: placed.padTopPx };
    }
  }

  return finish(0, 0, itemCount > 1);
}

export function measureRouletteSafeArea(anchor: HTMLElement): {
  safeTop: number;
  safeBottom: number;
} {
  const header = document.querySelector('header');
  const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
  let scrollParent: HTMLElement | null = anchor.parentElement;
  while (scrollParent) {
    const overflowY = window.getComputedStyle(scrollParent).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') break;
    scrollParent = scrollParent.parentElement;
  }
  const parentRect = scrollParent?.getBoundingClientRect();
  const safeTop =
    Math.max(headerBottom, parentRect?.top ?? 0) +
    NAVIGATION_ROULETTE_VIEWPORT_MARGIN_PX;
  const safeBottom =
    Math.min(window.innerHeight, parentRect?.bottom ?? window.innerHeight) -
    NAVIGATION_ROULETTE_VIEWPORT_MARGIN_PX;
  return { safeTop, safeBottom };
}

export function applyRouletteRowExpansion(
  anchor: HTMLElement,
  expansion: RouletteExpansion | null,
) {
  const row = anchor.closest<HTMLElement>(
    '[data-navigation-horizontal-row="true"]',
  );
  if (!row) return;
  if (!expansion) {
    row.removeAttribute('data-navigation-roulette-expanded');
    row.style.removeProperty('--roulette-expand-pt');
    row.style.removeProperty('--roulette-expand-pb');
    return;
  }
  row.setAttribute('data-navigation-roulette-expanded', 'true');
  row.style.setProperty('--roulette-expand-pt', `${expansion.padTopPx}px`);
  row.style.setProperty('--roulette-expand-pb', `${expansion.padBottomPx}px`);
}
