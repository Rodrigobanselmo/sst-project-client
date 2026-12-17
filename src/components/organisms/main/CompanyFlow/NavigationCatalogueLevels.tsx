import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';
import { Box } from '@mui/material';
import {
  GridNavigationSelector,
  GridNavigationItem,
} from './GridNavigationSelector';
import { RecordNavigationBranch } from './RecordNavigationBranch';

export function NavigationCatalogueLevels({
  levels,
  parentActiveIndex = 0,
  parentColumns = 1,
  parentOffset = 0,
}: {
  parentActiveIndex?: number;
  parentColumns?: number;
  parentOffset?: number;
  levels: Array<{
    id: string;
    label: string;
    activeId: string;
    items: GridNavigationItem[];
  }>;
}) {
  const compactPreview = useContext(CompactNavigationPreviewContext);
  const containerRef = useRef<HTMLDivElement>(null);
  const [childOffset, setChildOffset] = useState(0);
  const classicPrototype =
    !compactPreview &&
    process.env.NODE_ENV === 'development' &&
    process.env.NEXT_PUBLIC_NAVIGATION_BRACKETS_PROTOTYPE === '1';
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!classicPrototype || !container) return;
    const update = () => {
      const selected = container.querySelector('[aria-current="page"]');
      const layout = container.querySelector(
        '[data-compact-navigation-layout="true"]',
      );
      if (selected && layout) {
        const childLayout = container.querySelectorAll(
          '[data-compact-navigation-layout="true"]',
        )[1];
        const widestChild = childLayout
          ? Math.max(
              0,
              ...Array.from(childLayout.children).map(
                (item) => item.getBoundingClientRect().width,
              ),
            )
          : 0;
        const availableOffset = Math.max(
          0,
          layout.getBoundingClientRect().width - widestChild - 44,
        );
        setChildOffset(
          Math.min(
            selected.getBoundingClientRect().left -
              layout.getBoundingClientRect().left,
            availableOffset,
          ),
        );
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    return () => observer.disconnect();
  }, [classicPrototype, levels]);
  if (!levels.length) return null;
  const [level, ...children] = levels;
  return (
    <Box
      ref={containerRef}
      data-navigation-catalogue-level="true"
      sx={{ maxWidth: 1200, minWidth: 0, width: '100%' }}
    >
      <RecordNavigationBranch
        horizontalOffset={classicPrototype ? parentOffset : undefined}
        activeIndex={parentActiveIndex}
        columns={parentColumns}
        compact
        minContentWidth={
          (level.items.length > 2 ? 680 : 340) + children.length * 44
        }
      >
        <GridNavigationSelector
          id={`catalogue-${level.id}`}
          presentation={compactPreview ? 'node' : 'cards'}
          title={level.label}
          activeId={level.activeId}
          items={level.items}
        />
        <Box
          sx={{
            mt: children.length ? 8 : 0,
          }}
        >
          <NavigationCatalogueLevels
            levels={children}
            parentOffset={childOffset}
            parentActiveIndex={Math.max(
              0,
              level.items.findIndex((item) => item.id === level.activeId),
            )}
            parentColumns={level.items.length}
          />
        </Box>
      </RecordNavigationBranch>
    </Box>
  );
}
