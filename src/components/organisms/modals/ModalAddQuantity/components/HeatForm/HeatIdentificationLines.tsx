import { heatTechnicalColor } from './heat-technical-color';
import { Box } from '@mui/material';
import { useEffect, useRef, useState } from 'react';

function elbow(
  x: number,
  y: number,
  lane: number,
  end: number,
  target: number,
) {
  const dy = target - y;
  if (Math.abs(dy) < 2) return `M${x} ${y} L${end} ${target}`;
  const r = Math.min(5, Math.abs(dy) / 2, (lane - x) / 2, (end - lane) / 2);
  const offset = Math.sign(dy) * r;
  return `M${x} ${y} H${lane - r} Q${lane} ${y} ${lane} ${y + offset}
    V${target - offset} Q${lane} ${target} ${lane + r} ${target} H${end}`;
}

export function HeatIdentificationLines({
  activeRoute,
}: {
  activeRoute: number;
}) {
  const overlay = useRef<SVGSVGElement>(null);
  const [lines, setLines] = useState<string[]>([]);
  useEffect(() => {
    const svg = overlay.current;
    const root = svg?.parentElement;
    if (!svg || !root) return;

    const update = () => {
      const frame = svg.getBoundingClientRect();
      if (!frame.width) return;
      const labels = Array.from(
        root.querySelectorAll(
          activeRoute
            ? `[data-heat-link="${activeRoute}"]`
            : 'nav .MuiStepButton-root[aria-current] .MuiStepLabel-label, [data-heat-link]',
        ),
      );
      const targets = Array.from(
        root.querySelectorAll(
          activeRoute
            ? `[data-heat-target="${activeRoute}"]`
            : '[data-heat-target]',
        ),
      ).filter((el) => el.getClientRects().length);
      if (labels.length !== targets.length) return;
      const left =
        root.querySelector('nav')!.getBoundingClientRect().right - frame.left;
      setLines(
        labels.map((label, i) => {
          const a = label.getBoundingClientRect();
          const b = targets[i].getBoundingClientRect();
          const y = a.top + a.height / 2 - frame.top;
          const target = b.top + Math.min(b.height / 2, 27) - frame.top;
          const end = b.left - frame.left - 8;
          // Opposite lane order for descending routes keeps adjacent elbows apart.
          const order = target > y ? labels.length - i : i + 1;
          const lane = left + ((end - left) * order) / (labels.length + 1);
          return elbow(
            Math.min(a.right - frame.left + 8, left),
            y,
            lane,
            end,
            target,
          );
        }),
      );
    };
    const observer = new ResizeObserver(update);
    const observe = () => {
      observer.disconnect();
      root
        .querySelectorAll(
          'nav, section, [data-heat-target], [data-heat-link], .MuiStepLabel-label',
        )
        .forEach((el) => observer.observe(el));
      observer.observe(svg);
    };
    observe();
    const changes = new MutationObserver(observe);
    root
      .querySelectorAll('section, nav')
      .forEach((el) => changes.observe(el, { childList: true, subtree: true }));
    return () => {
      changes.disconnect();
      observer.disconnect();
    };
  }, [activeRoute]);
  return (
    <Box
      component="svg"
      ref={overlay}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      sx={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        color: heatTechnicalColor,
        display: { xs: 'none', md: 'block' },
        strokeWidth: activeRoute ? 1.6 : 1,
        '& path': {
          opacity: (theme) => activeRoute ? 1 : theme.palette.mode === 'dark' ? 0.42 : 0.55,
          transition: 'opacity 120ms',
        },
      }}
    >
      {lines.map((d, i) => (
        <path key={i} data-route={activeRoute || i} d={d} />
      ))}
    </Box>
  );
}
