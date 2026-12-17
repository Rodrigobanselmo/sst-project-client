import { RefObject, useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { getCompanyNavigationColor } from './navigation-colors';

type Point = { left: number; right: number; y: number; active: boolean };

/** Measured endpoints keep tracks attached to labels as records, pages and widths change. */
export function NavigationCircuit({
  root,
}: {
  root: RefObject<HTMLDivElement | null>;
}) {
  const [paths, setPaths] = useState<string[]>([]);
  useEffect(() => {
    const container = root.current;
    if (!container) return;
    let frame = 0;
    let disposed = false;
    const observed = new Set<Element>();
    const measure = () => {
      frame = 0;
      const bounds = container.getBoundingClientRect();
      const nodes = Array.from(
        container.querySelectorAll<HTMLElement>(
          '[data-navigation-circuit-group]',
        ),
      );
      const groups = new Map<string, Point[]>();
      nodes.forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const group = node.dataset.navigationCircuitGroup!;
        const points = groups.get(group) ?? [];
        points.push({
          left: rect.left - bounds.left,
          right: rect.right - bounds.left,
          y: rect.top + rect.height / 2 - bounds.top,
          active:
            node.getAttribute('data-nav-active') === 'true' ||
            node.getAttribute('aria-current') === 'page',
        });
        groups.set(group, points);
        if (!observed.has(node)) {
          observed.add(node);
          resize.observe(node);
        }
      });
      observed.forEach((node) => {
        if (!container.contains(node)) {
          resize.unobserve(node);
          observed.delete(node);
        }
      });
      const next: string[] = [];
      let previous: Point | undefined;
      groups.forEach((points) => {
        const target = points.find((point) => point.active) ?? points[0];
        if (previous && target) {
          const source = previous;
          {
            const start = source.right + 3;
            const end = target.left - 3;
            if (Math.abs(source.y - target.y) < 2 && end > start) {
              next.push(`M ${start} ${source.y} H ${end}`);
            } else if (end > start + 12) {
              const turn = (start + end) / 2;
              next.push(
                `M ${start} ${source.y} H ${turn} V ${target.y} H ${end}`,
              );
            } else {
              // A longer parent name can extend beyond its child's left edge.
              // Return through the gap between rows instead of crossing either label.
              const lane = (source.y + target.y) / 2;
              next.push(
                `M ${start} ${source.y} H ${start + 8} V ${lane} H ${end - 8} V ${target.y} H ${end}`,
              );
            }
          }
        }
        previous = target;
      });
      setPaths((current) =>
        JSON.stringify(current) === JSON.stringify(next) ? current : next,
      );
    };
    const schedule = () => {
      if (!disposed && !frame) frame = requestAnimationFrame(measure);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(container);
    const mutation = new MutationObserver((records) => {
      if (
        records.some(
          (record) =>
            !(
              record.target instanceof Element &&
              record.target.closest('[data-navigation-circuit-layer]')
            ),
        )
      )
        schedule();
    });
    mutation.observe(container, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-nav-active', 'aria-current', 'style', 'class'],
    });
    container.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    document.fonts.ready.then(schedule);
    schedule();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutation.disconnect();
      container.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
    };
  }, [root]);
  return (
    <Box
      component="svg"
      data-navigation-circuit-layer="true"
      aria-hidden="true"
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        pointerEvents: 'none',
        color: getCompanyNavigationColor,
      }}
    >
      {paths.map((path, index) => (
        <path
          key={index}
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </Box>
  );
}
