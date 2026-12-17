import { getCompanyNavigationColor } from './navigation-colors';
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
  fitContent = false,
  parentAnchorOffset = 0,
}: {
  parentActiveIndex?: number;
  parentColumns?: number;
  parentOffset?: number;
  fitContent?: boolean;
  parentAnchorOffset?: number;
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
  const [childAnchorOffset, setChildAnchorOffset] = useState(0);
  const classicPrototype =
    fitContent &&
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
        const childrenWidth = childLayout
          ? Array.from(childLayout.children).reduce(
              (total, item) => total + item.getBoundingClientRect().width,
              Math.max(0, childLayout.children.length - 1) * 8,
            )
          : 0;
        const availableOffset = Math.max(
          0,
          layout.getBoundingClientRect().width - childrenWidth - 48,
        );
        setChildAnchorOffset(
          selected.getBoundingClientRect().left -
            layout.getBoundingClientRect().left,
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
      sx={{
        maxWidth: 1200,
        minWidth: 0,
        width: '100%',
        position: 'relative',
        ...(classicPrototype &&
          parentAnchorOffset > parentOffset && {
            '&::before': {
              content: '\"\"',
              position: 'absolute',
              pointerEvents: 'none',
              left: `${parentOffset + 12}px`,
              top: '-12px',
              width: `${parentAnchorOffset - parentOffset}px`,
              height: '12px',
              borderTop: '1px solid',
              borderRight: '1px solid',
              borderColor: getCompanyNavigationColor,
            },
          }),
      }}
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
            fitContent={fitContent}
            parentOffset={childOffset}
            parentAnchorOffset={childAnchorOffset}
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
