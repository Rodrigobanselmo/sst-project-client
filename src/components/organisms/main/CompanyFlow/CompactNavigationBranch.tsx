import type { useHoverNavigationWheel } from './useHoverNavigationWheel';
import {
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import NextLink from 'next/link';
import type { Instance } from '@popperjs/core';
import { Box, ButtonBase, ClickAwayListener, Popper } from '@mui/material';
import AppsRounded from '@mui/icons-material/AppsRounded';
import { useNavigationHref } from 'core/hooks/useNavigationHref';
import type { GridNavigationItem } from './GridNavigationSelector';
import { navigationBracketPreviewSx } from './navigation-bracket-preview.styles';
import { getCompanyNavigationColor } from './navigation-colors';
import {
  NAVIGATION_ROULETTE_OPACITY_TRANSITION_MS,
  NAVIGATION_ROULETTE_ROW_HEIGHT_PX,
} from './navigation-typography';
import {
  resolveRouletteMaxDistance,
  resolveRouletteOptionOpacity,
} from './roulette-opacity';
import { unlockRoulettePointerLock } from './useHoverNavigationWheel';
import {
  applyRouletteRowExpansion,
  measureRouletteSafeArea,
  NAVIGATION_ROULETTE_RESTING_PAD_PX,
  resolveRouletteExpansion,
  type RouletteExpansion,
} from './roulette-expansion';

const ROW_HEIGHT = NAVIGATION_ROULETTE_ROW_HEIGHT_PX;
const MIDDLE_CYCLE = 4;

const collapsedExpansion = (itemCount: number): RouletteExpansion => {
  const visibleRows = Math.max(1, itemCount);
  return {
    rowsAbove: 0,
    rowsBelow: Math.max(0, visibleRows - 1),
    visibleRows,
    centerOffsetPx: 0,
    heightPx: visibleRows * ROW_HEIGHT,
    padTopPx: NAVIGATION_ROULETTE_RESTING_PAD_PX,
    padBottomPx: NAVIGATION_ROULETTE_RESTING_PAD_PX,
    scrollable: false,
  };
};

/** Expands the roulette picker to the options that fit in the useful viewport. */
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
  const popperRef = useRef<Instance | null>(null);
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
  const [expansion, setExpansion] = useState<RouletteExpansion>(() =>
    collapsedExpansion(items.length),
  );
  const visibleRows = expansion.visibleRows;
  const centerOffset = expansion.centerOffsetPx;
  useLayoutEffect(() => {
    if (!anchor) return;
    const update = () => {
      const rect = anchor.getBoundingClientRect();
      const row = anchor.closest<HTMLElement>(
        '[data-navigation-horizontal-row="true"]',
      );
      const currentPadTopPx = row
        ? Number.parseFloat(window.getComputedStyle(row).paddingTop) ||
          NAVIGATION_ROULETTE_RESTING_PAD_PX
        : NAVIGATION_ROULETTE_RESTING_PAD_PX;
      const safe = measureRouletteSafeArea(anchor);
      const next = resolveRouletteExpansion({
        itemCount: items.length,
        selectedIndex,
        circular,
        anchorCenterY: (rect.top + rect.bottom) / 2,
        currentPadTopPx,
        safeTop: safe.safeTop,
        safeBottom: safe.safeBottom,
      });
      applyRouletteRowExpansion(anchor, next);
      setExpansion(next);
    };
    const syncPopper = () => {
      popperRef.current?.forceUpdate();
    };
    update();
    const started = performance.now();
    let frame = 0;
    const follow = () => {
      update();
      syncPopper();
      if (performance.now() - started < 240) {
        frame = requestAnimationFrame(follow);
      }
    };
    frame = requestAnimationFrame(follow);
    const settle = () => {
      update();
      requestAnimationFrame(() => {
        syncPopper();
        requestAnimationFrame(syncPopper);
      });
    };
    const settleTimer = window.setTimeout(settle, 240);
    const row = anchor.closest<HTMLElement>(
      '[data-navigation-horizontal-row="true"]',
    );
    row?.addEventListener('transitionend', settle);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settleTimer);
      row?.removeEventListener('transitionend', settle);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      applyRouletteRowExpansion(anchor, null);
      unlockRoulettePointerLock();
    };
  }, [anchor, items.length, selectedIndex, circular]);
  useLayoutEffect(() => {
    popperRef.current?.forceUpdate();
  }, [expansion, anchor]);
  const [visualCenter, setVisualCenter] = useState(0);
  const centerRow = Math.round(visualCenter);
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
        const offset = centerOffset;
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
    [cancelSnap, centerOffset],
  );
  const listRef = useRef<HTMLUListElement | null>(null);
  const initializeList = useCallback(
    (list: HTMLUListElement | null) => {
      listRef.current = list;
      cancelSnap();
      if (list) {
        const row = circular ? items.length * MIDDLE_CYCLE + selectedIndex : 0;
        list.scrollTop = Math.max(0, row * ROW_HEIGHT - centerOffset);
        setVisualCenter(row);
      }
    },
    [circular, items.length, selectedIndex, centerOffset, cancelSnap],
  );
  useLayoutEffect(() => {
    if (listRef.current) initializeList(listRef.current);
  }, [initializeList, expansion.heightPx, expansion.centerOffsetPx]);
  // Repeated cycles allow native wheel/trackpad scrolling across either boundary.
  // Recentring by whole cycles keeps the displayed options in exactly the same position.
  const rows = Array.from({ length: circular ? 9 : 1 }, (_, cycle) =>
    items.map((item, index) => ({ item, cycle, index })),
  ).flat();
  return (
    <Popper
      open={Boolean(anchor)}
      anchorEl={anchor}
      popperRef={popperRef}
      placement="bottom-start"
      modifiers={[
        {
          name: 'offset',
          options: {
            offset: [
              0,
              -(
                (anchor?.getBoundingClientRect().height ?? 28) / 2 +
                centerOffset +
                ROW_HEIGHT / 2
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
              const visual = (list.scrollTop + centerOffset) / ROW_HEIGHT;
              setVisualCenter(visual);
              const row = Math.round(visual);
              settleAtCenter(list);
              const index = row % items.length;
              if (index >= items.length - visibleRows) onScrollEnd?.();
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
              height: `${expansion.heightPx}px`,
              maxHeight: `${expansion.heightPx}px`,
              overflowY: expansion.scrollable || circular ? 'auto' : 'hidden',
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
              const rowIndex = cycle * items.length + index;
              const distance = Math.abs(rowIndex - centerRow);
              const centered = distance === 0;
              const opacity = resolveRouletteOptionOpacity({
                distance: Math.abs(rowIndex - visualCenter) * ROW_HEIGHT,
                maxDistance: resolveRouletteMaxDistance(
                  expansion.rowsAbove,
                  expansion.rowsBelow,
                ),
                selected: centered,
              });
              return (
                <Box
                  component="li"
                  key={`${cycle}-${item.id}`}
                  sx={{
                    height: `${ROW_HEIGHT}px`,
                    opacity,
                    transition: `opacity ${NAVIGATION_ROULETTE_OPACITY_TRANSITION_MS}ms ease`,
                    '@media (prefers-reduced-motion: reduce)': {
                      transition: 'none',
                    },
                    '&:hover, &:focus-within': {
                      opacity: 1,
                    },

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
                          width: '18px',
                          height: '18px',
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
