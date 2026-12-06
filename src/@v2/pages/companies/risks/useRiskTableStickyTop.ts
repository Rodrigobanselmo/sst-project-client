import { useLayoutEffect, useState } from 'react';
import type { RefObject } from 'react';

export function useRiskTableStickyTop(
  tableRef: RefObject<HTMLElement | null>,
  layoutKey: string,
) {
  const [stickyTop, setStickyTop] = useState(0);
  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return;
    const bars = stickyBarsAbove(table);
    const measure = () => {
      const next = bars.reduce(
        (sum, bar) => sum + bar.getBoundingClientRect().height,
        0,
      );
      setStickyTop((current) => (current === next ? current : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    bars.forEach((bar) => observer.observe(bar));
    return () => observer.disconnect();
  }, [tableRef, layoutKey]);
  return stickyTop;
}

function stickyBarsAbove(table: HTMLElement): HTMLElement[] {
  const bars: HTMLElement[] = [];
  let node: HTMLElement | null = table;

  while (node) {
    const parent = node.parentElement;
    if (!parent) break;
    for (const child of Array.from(parent.children)) {
      if (child === node) break;
      if (!(child instanceof HTMLElement)) continue;
      if (getComputedStyle(child).position === 'sticky') bars.push(child);
    }
    const parentOverflow = getComputedStyle(parent).overflowY;
    if (parentOverflow === 'auto' || parentOverflow === 'scroll') break;
    node = parent;
  }

  return bars;
}
