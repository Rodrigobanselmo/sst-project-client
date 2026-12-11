import { getCompanyNavigationColor } from './navigation-colors';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, ButtonBase, Typography, Portal } from '@mui/material';
import { useRouter } from 'next/router';
import { useNavigationHref } from 'core/hooks/useNavigationHref';
import type { GridNavigationItem } from './GridNavigationSelector';

const rowHeight = 38;

export function WheelNavigationSelector({
  items,
  activeId,
  title,
  id,
  compact = false,
}: {
  items: GridNavigationItem[];
  activeId: string | null;
  title: string;
  id: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const navigationHref = useNavigationHref();
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );
  const [open, setOpen] = useState(false);
  const [center, setCenter] = useState(items.length + activeIndex);
  const [anchorBox, setAnchorBox] = useState({
    top: 0,
    left: 0,
    width: 0,
    height: 0,
  });
  const [above, setAbove] = useState(1);
  const visibleRows = compact
    ? Math.min(items.length, 5, Math.max(4, Math.ceil(items.length / 2)))
    : above + 2;
  const selectionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (selectionTimer.current) clearTimeout(selectionTimer.current);
    },
    [],
  );
  useEffect(() => {
    const closeOther = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) setOpen(false);
    };
    window.addEventListener('company-navigation-wheel-open', closeOther);
    return () =>
      window.removeEventListener('company-navigation-wheel-open', closeOther);
  }, [id]);
  const openWheel = () => {
    if (selectionTimer.current) return;
    const rect = trigger.current?.getBoundingClientRect();
    if (rect)
      setAnchorBox({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    setAbove(
      (trigger.current?.getBoundingClientRect().top ?? 100) >= rowHeight + 48
        ? 1
        : 0,
    );
    window.dispatchEvent(
      new CustomEvent('company-navigation-wheel-open', { detail: id }),
    );
    setOpen(true);
  };
  const closeWheel = () => {
    if (!selectionTimer.current) setOpen(false);
  };
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const attachScroller = useCallback(
    (element: HTMLDivElement | null) => {
      scrollRef.current = element;
      if (element) element.scrollTop = (items.length + activeIndex) * rowHeight;
    },
    [items.length, activeIndex],
  );
  const active = items[activeIndex];
  if (!active) return null;
  const navigate = (item: GridNavigationItem) => {
    if (selectionTimer.current) return;
    const index = items.findIndex((option) => option.id === item.id);
    const target = items.length + index;
    scrollRef.current?.scrollTo({
      top: target * rowHeight,
      behavior: 'smooth',
    });
    setCenter(target);
    selectionTimer.current = setTimeout(() => {
      selectionTimer.current = null;
      setOpen(false);
      void router.push(navigationHref(item.href), undefined, {
        shallow: item.shallow,
      });
    }, 180);
  };
  return (
    <Box
      component="nav"
      aria-label={title}
      onMouseEnter={openWheel}
      onMouseLeave={closeWheel}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget as Node) &&
          !document
            .getElementById(`${id}-wheel`)
            ?.contains(event.relatedTarget as Node)
        )
          closeWheel();
      }}
      sx={{
        position: 'relative',
        minWidth: 0,
        flexShrink: compact ? 1 : 0,
        py: compact ? 0 : 3,
      }}
    >
      <ButtonBase
        ref={trigger}
        id={`${id}-switcher`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-wheel` : undefined}
        onClick={openWheel}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setOpen(false);
            return;
          }
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!open) openWheel();
            else
              scrollRef.current?.scrollBy({
                top: event.key === 'ArrowDown' ? rowHeight : -rowHeight,
                behavior: 'smooth',
              });
          }
          if (open && event.key === 'Enter') {
            event.preventDefault();
            navigate(
              items[((center % items.length) + items.length) % items.length],
            );
          }
        }}
        sx={{
          display: 'flex',
          px: compact ? 1 : 6,
          minHeight: compact ? { xs: 44, sm: 30 } : rowHeight,
          maxWidth: compact ? '100%' : undefined,
          borderRadius: '6px',
          color: 'text.primary',
          bgcolor: 'transparent',
          opacity: open ? 0 : 1,
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: getCompanyNavigationColor,
            outlineOffset: 2,
          },
        }}
      >
        <Typography
          component="span"
          sx={{
            color: (theme) =>
              compact
                ? getCompanyNavigationColor(theme)
                : theme.palette.text.primary,
            fontSize: compact ? { xs: 12, sm: 13 } : 14,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            fontWeight: 500,
            whiteSpace: 'nowrap',
          }}
        >
          {active.label}
        </Typography>
      </ButtonBase>
      {open && (
        <Portal disablePortal={!compact}>
          <Box
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={closeWheel}
            sx={{
              position: compact ? 'fixed' : 'absolute',
              zIndex: 1400,
              top: compact
                ? Math.max(
                    0,
                    anchorBox.top +
                      anchorBox.height / 2 -
                      rowHeight * (above + 0.5),
                  )
                : `calc(50% - ${rowHeight * (above + 0.5)}px)`,
              left: compact
                ? Math.max(8, Math.min(anchorBox.left, window.innerWidth - 320))
                : 0,
              width: 'max-content',
              minWidth: compact ? Math.max(anchorBox.width, 180) : '100%',
              maxWidth: 'min(320px, calc(100vw - 28px))',
            }}
          >
            <Box
              sx={{
                bgcolor: 'background.paper',
                borderRadius: '10px',
                boxShadow: '0 16px 40px rgba(0,0,0,.25)',
                overflow: 'hidden',
                p: 0,
              }}
            >
              <Box
                role="listbox"
                aria-label={title}
                id={`${id}-wheel`}
                ref={attachScroller}
                onScroll={(event) => {
                  const element = event.currentTarget;
                  const index = Math.round(element.scrollTop / rowHeight);
                  setCenter(index);
                  if (index < items.length / 2)
                    element.scrollTop += items.length * rowHeight;
                  else if (index > items.length * 2.5)
                    element.scrollTop -= items.length * rowHeight;
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    setOpen(false);
                    trigger.current?.focus();
                  }
                }}
                sx={{
                  height: rowHeight * visibleRows,
                  overflowY: 'auto',
                  overscrollBehavior: 'contain',
                  scrollSnapType: 'y mandatory',
                  scrollbarWidth: 'none',
                  '&::-webkit-scrollbar': { display: 'none' },
                  maskImage: compact
                    ? 'linear-gradient(black 0%, black 75%, transparent)'
                    : 'linear-gradient(transparent, black 28%, black 72%, transparent)',
                  pt: `${rowHeight * above}px`,
                  pb: `${rowHeight * (visibleRows - above - 1)}px`,
                  scrollPaddingTop: `${rowHeight * above}px`,
                  boxSizing: 'border-box',
                }}
              >
                {[0, 1, 2].flatMap((copy) =>
                  items.map((item, index) => (
                    <ButtonBase
                      role="option"
                      aria-selected={item.id === activeId}
                      key={`${copy}-${item.id}`}
                      tabIndex={copy === 1 ? 0 : -1}
                      onClick={() => navigate(item)}
                      sx={{
                        display: 'flex',
                        justifyContent: 'flex-start',
                        width: '100%',
                        height: rowHeight,
                        px: 6,
                        scrollSnapAlign: 'start',
                        borderRadius: '4px',
                        color:
                          copy * items.length + index === center
                            ? getCompanyNavigationColor
                            : 'text.secondary',
                        '&:hover, &.Mui-focusVisible': {
                          bgcolor: 'action.hover',
                          color: 'text.primary',
                        },
                      }}
                    >
                      <Typography
                        component="span"
                        sx={{
                          color: 'inherit',
                          fontSize: 14,
                          fontWeight:
                            copy * items.length + index === center ? 500 : 400,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.label}
                      </Typography>
                    </ButtonBase>
                  )),
                )}
              </Box>
            </Box>
          </Box>
        </Portal>
      )}
    </Box>
  );
}
