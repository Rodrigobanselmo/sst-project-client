import { useContext } from 'react';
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
}: {
  parentActiveIndex?: number;
  parentColumns?: number;
  levels: Array<{
    id: string;
    label: string;
    activeId: string;
    items: GridNavigationItem[];
  }>;
}) {
  const compactPreview = useContext(CompactNavigationPreviewContext);
  if (!levels.length) return null;
  const [level, ...children] = levels;
  return (
    <Box
      data-navigation-catalogue-level="true"
      sx={{ maxWidth: 1200, minWidth: 0, width: '100%' }}
    >
      <RecordNavigationBranch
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
