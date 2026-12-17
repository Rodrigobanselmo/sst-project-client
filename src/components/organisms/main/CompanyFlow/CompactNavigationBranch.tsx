import type { useHoverNavigationWheel } from './useHoverNavigationWheel';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import NextLink from 'next/link';
import { Box, ButtonBase, ClickAwayListener, Popper } from '@mui/material';
import AppsRounded from '@mui/icons-material/AppsRounded';
import { useNavigationHref } from 'core/hooks/useNavigationHref';
import type { GridNavigationItem } from './GridNavigationSelector';
import { navigationBracketPreviewSx } from './navigation-bracket-preview.styles';
import { getCompanyNavigationColor } from './navigation-colors';

const ROW_HEIGHT = 30;
const VISIBLE_ROWS = 5;
const MIDDLE_CYCLE = 4;

/** A circular five-row picker. Scrolling previews options; only activation navigates. */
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
  hover,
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
  hover?: ReturnType<typeof useHoverNavigationWheel>;
}) {
  const navigationHref = useNavigationHref();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const focusOnOpen = hover?.focusOnOpen ?? true;
  useEffect(() => {
    if (!anchor) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onClose();
      if (focusOnOpen) requestAnimationFrame(() => anchor.focus());
    };
    document.addEventListener('keydown', onKeyDown);
    const frame = focusOnOpen
      ? requestAnimationFrame(() => {
          panelRef.current
            ?.querySelector<HTMLElement>(
              '[data-wheel-focused="true"]:not([disabled])',
            )
            ?.focus({ preventScroll: true });
        })
      : 0;
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      cancelAnimationFrame(frame);
    };
  }, [anchor, focusOnOpen, onClose]);
  const circular = items.length > 1;
  const cycleHeight = items.length * ROW_HEIGHT;
  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );
  const visibleRows = VISIBLE_ROWS;
  const centerOffset = ((visibleRows - 1) * ROW_HEIGHT) / 2;
  const [centerRow, setCenterRow] = useState(0);
  const snapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelSnap = useCallback(() => {
    if (snapTimer.current !== null) {
      clearTimeout(snapTimer.current);
      snapTimer.current = null;
    }
  }, []);
  useEffect(() => cancelSnap, [anchor, cycleHeight, centerOffset, cancelSnap]);
  const settleAtCenter = useCallback(
    (list: HTMLUListElement) => {
      cancelSnap();
      snapTimer.current = setTimeout(() => {
        snapTimer.current = null;
        if (!list.isConnected) return;
        const offset = (list.clientHeight - ROW_HEIGHT) / 2;
        const row = Math.round((list.scrollTop + offset) / ROW_HEIGHT);
        const top = Math.max(0, row * ROW_HEIGHT - offset);
        if (Math.abs(list.scrollTop - top) < 0.5) return;
        list.scrollTo({
          top,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
            .matches
            ? 'auto'
            : 'smooth',
        });
      }, 160);
    },
    [cancelSnap],
  );
  const initializeList = useCallback(
    (list: HTMLUListElement | null) => {
      cancelSnap();
      if (list) {
        const row = circular ? items.length * MIDDLE_CYCLE + selectedIndex : 0;
        list.scrollTop = Math.max(0, row * ROW_HEIGHT - centerOffset);
        setCenterRow(row);
      }
    },
    [circular, items.length, selectedIndex, centerOffset, cancelSnap],
  );
  // Repeated cycles allow native wheel/trackpad scrolling across either boundary.
  // Recentring by whole cycles keeps the displayed options in exactly the same position.
  const rows = Array.from({ length: circular ? 9 : 1 }, (_, cycle) =>
    items.map((item, index) => ({ item, cycle, index })),
  ).flat();
  return (
    <Popper
      open={Boolean(anchor)}
      anchorEl={anchor}
      placement="bottom-start"
      modifiers={[
        {
          name: 'offset',
          options: {
            offset: [
              0,
              -(
                (anchor?.getBoundingClientRect().height ?? 28) / 2 +
                (VISIBLE_ROWS * ROW_HEIGHT) / 2
              ),
            ],
          },
        },
        { name: 'flip', enabled: false },
        { name: 'preventOverflow', options: { padding: 12 } },
      ]}
      sx={{ zIndex: (theme) => theme.zIndex.modal }}
    >
      <ClickAwayListener onClickAway={onClose}>
        <Box
          ref={(node: HTMLDivElement | null) => {
            panelRef.current = node;
            hover?.registerPanel(node);
          }}
          {...hover?.panelProps}
          id={`${id}-panel`}
          role="dialog"
          aria-label={title}
          data-compact-navigation-branch="true"
          sx={[
            navigationBracketPreviewSx,
            {
              '&& [data-wheel-focused="true"]': { fontWeight: 700 },
            },
          ]}
        >
          {header && (
            <Box
              sx={{
                position: 'absolute',
                bottom: '100%',
                left: 0,
                width: '100%',
              }}
            >
              {header}
            </Box>
          )}
          <Box
            ref={initializeList}
            component="ul"
            aria-label={title}
            data-navigation-wheel="true"
            onWheel={cancelSnap}
            onTouchStart={cancelSnap}
            onScroll={(event) => {
              const list = event.currentTarget;
              if (!circular) return;
              const offset = list.scrollTop;
              if (
                offset < cycleHeight * (MIDDLE_CYCLE - 1) ||
                offset >= cycleHeight * (MIDDLE_CYCLE + 1)
              ) {
                list.scrollTop =
                  cycleHeight * MIDDLE_CYCLE +
                  (((offset % cycleHeight) + cycleHeight) % cycleHeight);
              }
              const row = Math.round(
                (list.scrollTop + centerOffset) / ROW_HEIGHT,
              );
              setCenterRow(row);
              settleAtCenter(list);
              const index = row % items.length;
              if (index >= items.length - VISIBLE_ROWS) onScrollEnd?.();
            }}
            onKeyDown={(event) => {
              if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key))
                return;
              event.preventDefault();
              cancelSnap();
              const list = event.currentTarget;
              const controls = Array.from(
                list.querySelectorAll<HTMLElement>('[data-wheel-index]'),
              );
              const current = controls.indexOf(
                document.activeElement as HTMLElement,
              );
              const index =
                current < 0
                  ? items.length * MIDDLE_CYCLE + selectedIndex
                  : current;
              const next =
                event.key === 'Home'
                  ? items.length * MIDDLE_CYCLE
                  : event.key === 'End'
                    ? items.length * (MIDDLE_CYCLE + 1) - 1
                    : index + (event.key === 'ArrowDown' ? 1 : -1);
              const target =
                controls[(next + controls.length) % controls.length];
              target?.focus({ preventScroll: true });
              if (target) list.scrollTop = target.offsetTop - centerOffset;
            }}
            sx={{
              position: 'relative',
              listStyle: 'none',
              m: 0,
              p: 0,
              boxSizing: 'border-box',
              ...(!circular ? { py: `${centerOffset}px` } : {}),
              height: `${visibleRows * ROW_HEIGHT}px`,
              maxHeight: '55vh',
              overflowY: 'auto',
              overflowX: 'hidden',
              overscrollBehavior: 'contain',
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },

              width: 'max-content',
              maxWidth: 'min(420px, calc(100vw - 24px))',
              bgcolor: 'transparent',
            }}
          >
            {rows.map(({ item, cycle, index }) => {
              const Icon = item.icon ?? AppsRounded;
              const selected = item.id === activeId;
              const distance = Math.abs(
                cycle * items.length + index - centerRow,
              );
              const centered = distance === 0;
              return (
                <Box
                  component="li"
                  key={`${cycle}-${item.id}`}
                  sx={{
                    height: `${ROW_HEIGHT}px`,
                    opacity: centered ? 1 : distance === 1 ? 0.55 : 0.3,
                    transition: 'opacity 120ms ease',

                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <ButtonBase
                    component={item.onClick ? 'button' : NextLink}
                    href={item.onClick ? undefined : navigationHref(item.href)}
                    shallow={item.shallow}
                    disabled={item.disabled}
                    data-wheel-index={index}
                    tabIndex={cycle === (circular ? MIDDLE_CYCLE : 0) ? 0 : -1}
                    onClick={(event) => {
                      onClose();
                      if (item.onClick) {
                        event.preventDefault();
                        item.onClick();
                      }
                    }}
                    data-compact-navigation-node="true"
                    data-nav-active={centered ? 'true' : 'false'}
                    data-wheel-focused={centered ? 'true' : 'false'}
                    aria-current={selected ? 'page' : undefined}
                    title={item.description ?? item.label}
                    sx={{
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      color: centered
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
      </ClickAwayListener>
    </Popper>
  );
}
