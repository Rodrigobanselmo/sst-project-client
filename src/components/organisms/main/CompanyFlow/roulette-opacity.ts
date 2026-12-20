import {
  NAVIGATION_ROULETTE_OPACITY_MAX,
  NAVIGATION_ROULETTE_OPACITY_MIN,
  NAVIGATION_ROULETTE_ROW_HEIGHT_PX,
} from './navigation-typography';

export type RouletteOpacityInput = {
  distance: number;
  maxDistance: number;
  selected?: boolean;
  minOpacity?: number;
  maxOpacity?: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Greatest visual distance from the axis among the options currently shown.
 * Uses the expanded window, not the full catalog length.
 */
export function resolveRouletteMaxDistance(
  rowsAbove: number,
  rowsBelow: number,
  rowHeight = NAVIGATION_ROULETTE_ROW_HEIGHT_PX,
) {
  const above = Number.isFinite(rowsAbove) ? Math.max(0, rowsAbove) : 0;
  const below = Number.isFinite(rowsBelow) ? Math.max(0, rowsBelow) : 0;
  const height =
    Number.isFinite(rowHeight) && rowHeight > 0
      ? rowHeight
      : NAVIGATION_ROULETTE_ROW_HEIGHT_PX;
  return Math.max(above, below) * height;
}

/**
 * Linear wheel-picker fade:
 * opacity = maxOpacity - (maxOpacity - minOpacity) × (distance / maxDistance)
 */
export function resolveRouletteOptionOpacity({
  distance,
  maxDistance,
  selected = false,
  minOpacity = NAVIGATION_ROULETTE_OPACITY_MIN,
  maxOpacity = NAVIGATION_ROULETTE_OPACITY_MAX,
}: RouletteOpacityInput) {
  const max = Number.isFinite(maxOpacity)
    ? clamp(maxOpacity, 0, 1)
    : NAVIGATION_ROULETTE_OPACITY_MAX;
  const min = Number.isFinite(minOpacity)
    ? clamp(minOpacity, 0, max)
    : Math.min(NAVIGATION_ROULETTE_OPACITY_MIN, max);

  if (selected) return max;
  const absDistance = Math.abs(distance);
  const absMaxDistance = Math.abs(maxDistance);
  if (!(absMaxDistance > 0) || !(absDistance > 0)) return max;

  const ratio = clamp(absDistance / absMaxDistance, 0, 1);
  return clamp(max - (max - min) * ratio, min, max);
}
