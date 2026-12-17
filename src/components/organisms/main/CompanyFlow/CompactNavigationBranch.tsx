import { ReactNode, useCallback } from 'react';
import NextLink from 'next/link';
import { Box, ButtonBase, Popover } from '@mui/material';
import AppsRounded from '@mui/icons-material/AppsRounded';
import { useNavigationHref } from 'core/hooks/useNavigationHref';
import type { GridNavigationItem } from './GridNavigationSelector';
import { navigationBracketPreviewSx } from './navigation-bracket-preview.styles';
import { getCompanyNavigationColor } from './navigation-colors';

const ROW_HEIGHT = 30;
const VISIBLE_ROWS = 4;

/** A circular four-row picker. Scrolling previews options; only activation navigates. */
export function CompactNavigationBranch({
  id,
  title,
  items,
  activeId,
  anchor,
  onClose,
  header,
  footer,
  onScrollEnd,
}: {
  id: string;
  title: string;
  items: GridNavigationItem[];
  activeId: string | null;
  anchor: HTMLElement | null;
  onClose: () => void;
  header?: ReactNode;
  footer?: ReactNode;
  onScrollEnd?: () => void;
}) {
  const navigationHref = useNavigationHref();
  const circular = items.length > 1;
  const cycleHeight = items.length * ROW_HEIGHT;
  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );
  const initializeList = useCallback(
    (list: HTMLUListElement | null) => {
      if (list)
        list.scrollTop = circular
          ? cycleHeight * 2 + selectedIndex * ROW_HEIGHT
          : 0;
    },
    [circular, cycleHeight, selectedIndex],
  );
  // Repeated cycles allow native wheel/trackpad scrolling across either boundary.
  // Recentring by whole cycles keeps the displayed options in exactly the same position.
  const rows = Array.from({ length: circular ? 5 : 1 }, (_, cycle) =>
    items.map((item, index) => ({ item, cycle, index })),
  ).flat();
  return (
    <Popover
      open={Boolean(anchor)}
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      marginThreshold={12}
      BackdropProps={{ invisible: true }}
      PaperProps={{
        id: `${id}-panel`,
        role: 'dialog',
        'aria-label': title,
        sx: {
          background: 'transparent',
          boxShadow: 'none',
          border: 0,
          borderRadius: 0,
          overflow: 'visible',
          mt: 0,
          maxWidth: 'calc(100vw - 24px)',
        },
      }}
    >
      <Box
        data-compact-navigation-branch="true"
        sx={navigationBracketPreviewSx}
      >
        {header}
        <Box
          ref={initializeList}
          component="ul"
          aria-label={title}
          data-navigation-wheel="true"
          onScroll={(event) => {
            const list = event.currentTarget;
            if (!circular) return;
            const offset = list.scrollTop;
            if (offset < cycleHeight || offset >= cycleHeight * 3) {
              list.scrollTop =
                cycleHeight * 2 +
                (((offset % cycleHeight) + cycleHeight) % cycleHeight);
            }
            const index =
              Math.floor(list.scrollTop / ROW_HEIGHT) % items.length;
            if (index >= items.length - VISIBLE_ROWS) onScrollEnd?.();
          }}
          onKeyDown={(event) => {
            if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key))
              return;
            event.preventDefault();
            const list = event.currentTarget;
            const controls = Array.from(
              list.querySelectorAll<HTMLElement>('[data-wheel-index]'),
            );
            const current = controls.indexOf(
              document.activeElement as HTMLElement,
            );
            const index =
              current < 0 ? items.length * 2 + selectedIndex : current;
            const next =
              event.key === 'Home'
                ? items.length * 2
                : event.key === 'End'
                  ? items.length * 3 - 1
                  : index + (event.key === 'ArrowDown' ? 1 : -1);
            const target = controls[(next + controls.length) % controls.length];
            target?.focus({ preventScroll: true });
            if (target) list.scrollTop = target.offsetTop;
          }}
          sx={{
            position: 'relative',
            listStyle: 'none',
            m: 0,
            p: 0,
            height: `${Math.min(VISIBLE_ROWS, Math.max(1, items.length)) * ROW_HEIGHT}px`,
            maxHeight: '55vh',
            overflowY: 'auto',
            overflowX: 'hidden',
            overscrollBehavior: 'contain',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            scrollSnapType: 'y proximity',
            width: 'max-content',
            maxWidth: 'min(420px, calc(100vw - 24px))',
            bgcolor: 'transparent',
          }}
        >
          {rows.map(({ item, cycle, index }) => {
            const Icon = item.icon ?? AppsRounded;
            const selected = item.id === activeId;
            return (
              <Box
                component="li"
                key={`${cycle}-${item.id}`}
                sx={{
                  height: `${ROW_HEIGHT}px`,
                  scrollSnapAlign: 'start',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <ButtonBase
                  component={item.onClick ? 'button' : NextLink}
                  href={item.onClick ? undefined : navigationHref(item.href)}
                  shallow={item.shallow}
                  data-wheel-index={index}
                  tabIndex={cycle === (circular ? 2 : 0) ? 0 : -1}
                  onClick={(event) => {
                    onClose();
                    if (item.onClick) {
                      event.preventDefault();
                      item.onClick();
                    }
                  }}
                  data-compact-navigation-node="true"
                  data-nav-active={selected ? 'true' : 'false'}
                  aria-current={selected ? 'page' : undefined}
                  title={item.description ?? item.label}
                  sx={{
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    color: selected
                      ? getCompanyNavigationColor
                      : 'text.primary',
                  }}
                >
                  {item.image ? (
                    <Box
                      component="img"
                      src={item.image}
                      alt=""
                      sx={{
                        width: '16px',
                        height: '16px',
                        objectFit: 'contain',
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <Icon sx={{ flexShrink: 0 }} />
                  )}
                  <Box
                    component="span"
                    sx={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.label}
                  </Box>
                </ButtonBase>
              </Box>
            );
          })}
        </Box>
        {footer}
      </Box>
    </Popover>
  );
}
