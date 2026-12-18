import { useHoverNavigationWheel } from './useHoverNavigationWheel';
import DragIndicatorRounded from '@mui/icons-material/DragIndicatorRounded';
import { useNavigationLayout } from './useNavigationLayout';
import {
  navigationColumns,
  placeNavigationBlock,
  moveNavigation,
  orderNavigation,
  navigationGroupKey,
} from './navigation-layout';
import { SModalButtons } from 'components/molecules/SModal';
import { getCompanyNavigationColor } from './navigation-colors';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useCallback, useContext, useEffect, useState } from 'react';
import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';
import { CompactNavigationBranch } from './CompactNavigationBranch';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { useNavigationHref } from 'core/hooks/useNavigationHref';
import {
  Box,
  ButtonBase,
  InputAdornment,
  Popover,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import AppsRounded from '@mui/icons-material/AppsRounded';
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import CheckRounded from '@mui/icons-material/CheckRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import StarRounded from '@mui/icons-material/StarRounded';
import StarBorderRounded from '@mui/icons-material/StarBorderRounded';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { internalNavigationFavoriteId } from './internal-navigation-favorites';
import { useNavigationFavorites } from './useNavigationFavorites';
import { alpha, useTheme } from '@mui/material/styles';
import { SvgIconComponent } from '@mui/icons-material';
const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');
export type GridNavigationItem = {
  id: string;
  /** Stable across permission-filtered menu positions and company changes. */
  favoriteId?: string;
  label: string;
  href: string;
  icon?: SvgIconComponent;
  image?: string;
  shallow?: boolean;
  onClick?: () => void;
  description?: string;
  disabled?: boolean;
  group?: string;
};
export function GridNavigationSelector({
  items,
  activeId,
  title,
  triggerLabel,
  captionTrigger = false,
  compactList = false,
  groups,
  id,
  presentation: requestedPresentation = 'popover',
  navigationCenter = false,
  favoriteUserId,
  favoriteCatalog = items,
}: {
  items: GridNavigationItem[];
  activeId: string | null;
  title: string;
  triggerLabel?: string;
  captionTrigger?: boolean;
  compactList?: boolean;
  groups?: Array<{
    id: string;
    label: string;
    depth?: number;
    parentId?: string;
  }>;
  id: string;
  presentation?: 'popover' | 'node' | 'cards';
  navigationCenter?: boolean;
  favoriteUserId?: number;
  favoriteCatalog?: GridNavigationItem[];
}) {
  const compactTreePreview = useContext(CompactNavigationPreviewContext);
  const presentation =
    compactTreePreview && !navigationCenter ? 'node' : requestedPresentation;
  const router = useRouter();
  const theme = useTheme();
  const wideColumns = useMediaQuery(theme.breakpoints.up('lg'));
  const mediumColumns = useMediaQuery(theme.breakpoints.up('md'));
  const navigationHref = useNavigationHref();
  const favorites = useNavigationFavorites(favoriteUserId);
  const personal = useNavigationLayout(favoriteUserId);
  const [search, setSearch] = useState('');
  const [organizing, setOrganizing] = useState(false);
  useEffect(() => {
    if (!navigationCenter || !organizing) return;
    // WebKit dispatches this before mousedown; pointerdown alone cannot stop
    // macOS Look Up from taking over a pressure click on a drag handle.
    const preventHandleLookup = (event: Event) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[data-navigation-drag-handle]')
      )
        event.preventDefault();
    };
    document.addEventListener(
      'webkitmouseforcewillbegin',
      preventHandleLookup,
      {
        capture: true,
        passive: false,
      },
    );
    return () =>
      document.removeEventListener(
        'webkitmouseforcewillbegin',
        preventHandleLookup,
        true,
      );
  }, [navigationCenter, organizing]);
  const [dragging, setDragging] = useState<{
    scope: string;
    id: string;
  } | null>(null);
  const [blockDrop, setBlockDrop] = useState<{
    column: string;
    displayColumn: string;
    before: string | null;
  } | null>(null);
  const findBlockDrop = (x: number, y: number) => {
    const element = document.elementFromPoint(x, y);
    const column = element?.closest<HTMLElement>('[data-navigation-column]');
    if (!column) return null;
    const blocks = [
      ...column.querySelectorAll<HTMLElement>(
        '[data-navigation-drop-scope="blocks"]',
      ),
    ].filter((block) => block.dataset.navigationDropId !== dragging?.id);
    const before =
      blocks.find((block) => {
        const bounds = block.getBoundingClientRect();
        return y < bounds.top + bounds.height / 2;
      })?.dataset.navigationDropId ?? null;
    const anchorId =
      before ?? blocks[blocks.length - 1]?.dataset.navigationDropId;
    const destination = savedColumns.find(
      (candidate) => anchorId && candidate.items.includes(anchorId),
    );
    return {
      column: destination?.id ?? column.dataset.navigationColumn!,
      displayColumn: column.dataset.navigationColumn!,
      before,
    };
  };
  const saveBlockPosition = (
    source: string,
    destination: { column: string; before: string | null },
  ) => {
    if (!editable || !personal.layout) return;
    const columns = navigationColumns(
      personal.layout,
      orderedRoots.map((root) => root.id),
    );
    const next = placeNavigationBlock(
      columns,
      source,
      destination.column,
      destination.before,
    );
    personal.save({
      ...personal.layout,
      blockColumns: next,
      blocks: next.flatMap((column) => column.items),
    });
  };
  const editable =
    navigationCenter && organizing && personal.ready && !search.trim();
  const groupKey = (group: string) => navigationGroupKey(groups ?? [], group);
  const layoutKey = (item: GridNavigationItem) => item.favoriteId ?? item.id;
  const move = (
    scope: string,
    source: string,
    target: string,
    visibleIds: string[],
  ) => {
    if (!editable || !personal.layout || source === target) return;
    const current =
      scope === 'blocks'
        ? personal.layout.blocks
        : (personal.layout.groups.find((group) => group.id === scope)?.items ??
          []);
    const next = moveNavigation(current, visibleIds, source, target);
    personal.save(
      scope === 'blocks'
        ? { ...personal.layout, blocks: next }
        : {
            ...personal.layout,
            groups: [
              ...personal.layout.groups.filter((group) => group.id !== scope),
              { id: scope, items: next },
            ],
          },
    );
  };
  const dragTarget = (
    scope: string,
    target: string,
    _visibleIds: string[],
  ) => ({
    'data-navigation-drop-scope': scope,
    'data-navigation-drop-id': target,
    'data-navigation-dragging': String(
      dragging?.scope === scope && dragging.id === target,
    ),
  });
  const handle = (
    scope: string,
    itemId: string,
    label: string,
    visibleIds: string[],
  ) =>
    navigationCenter && organizing && !search.trim() ? (
      <Box
        component="button"
        type="button"
        data-navigation-drag-handle="true"
        disabled={!editable}
        aria-label={`Arrastar ${label}; use as setas para reordenar`}
        title="Arraste ou use as setas do teclado para organizar"
        onPointerDown={(event: React.PointerEvent<HTMLElement>) => {
          if (!editable || event.button !== 0) return;
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.focus();
          event.currentTarget.setPointerCapture(event.pointerId);
          setBlockDrop(null);
          setDragging({ scope, id: itemId });
        }}
        onPointerMove={(event: React.PointerEvent<HTMLElement>) => {
          if (!dragging) return;
          if (scope === 'blocks')
            setBlockDrop(findBlockDrop(event.clientX, event.clientY));
          const panel = event.currentTarget.closest<HTMLElement>(
            '[data-navigation-scroll]',
          );
          if (!panel) return;
          const bounds = panel.getBoundingClientRect();
          if (event.clientY < bounds.top + 40) panel.scrollTop -= 16;
          else if (event.clientY > bounds.bottom - 40) panel.scrollTop += 16;
        }}
        onPointerUp={(event: React.PointerEvent<HTMLElement>) => {
          if (!dragging || dragging.scope !== scope || dragging.id !== itemId)
            return;
          event.preventDefault();
          event.stopPropagation();
          if (scope === 'blocks') {
            const destination = findBlockDrop(event.clientX, event.clientY);
            if (destination) saveBlockPosition(itemId, destination);
            setDragging(null);
            setBlockDrop(null);
            return;
          }
          let target = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLElement>('[data-navigation-drop-scope]');
          while (target && target.dataset.navigationDropScope !== scope)
            target =
              target.parentElement?.closest<HTMLElement>(
                '[data-navigation-drop-scope]',
              ) ?? null;
          if (target?.dataset.navigationDropId)
            move(scope, itemId, target.dataset.navigationDropId, visibleIds);
          setDragging(null);
        }}
        onPointerCancel={() => {
          setDragging(null);
          setBlockDrop(null);
        }}
        onLostPointerCapture={() => {
          setDragging(null);
          setBlockDrop(null);
        }}
        onKeyDown={(event: React.KeyboardEvent<HTMLElement>) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            setDragging(null);
            setBlockDrop(null);
            return;
          }
          const direction = ['ArrowLeft', 'ArrowUp'].includes(event.key)
            ? -1
            : ['ArrowRight', 'ArrowDown'].includes(event.key)
              ? 1
              : 0;
          if (!direction) return;
          event.preventDefault();
          event.stopPropagation();
          if (scope === 'blocks') {
            const columns = navigationColumns(
              personal.layout,
              orderedRoots.map((root) => root.id),
            );
            const columnIndex = columns.findIndex((column) =>
              column.items.includes(itemId),
            );
            const column = columns[columnIndex];
            const index = column?.items.indexOf(itemId) ?? -1;
            if (!column) return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              const targetColumn = columns[columnIndex + direction];
              if (targetColumn)
                saveBlockPosition(itemId, {
                  column: targetColumn.id,
                  before: targetColumn.items[index] ?? null,
                });
            } else {
              const before =
                direction < 0
                  ? column.items[index - 1]
                  : (column.items[index + 2] ?? null);
              if (direction > 0 || before)
                saveBlockPosition(itemId, { column: column.id, before });
            }
            return;
          }
          const index = visibleIds.indexOf(itemId),
            target = visibleIds[index + direction];
          if (target) {
            move(scope, itemId, target, visibleIds);
          }
        }}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          border: 0,
          bgcolor: 'transparent',
          color: 'text.secondary',
          p: 2,
          cursor: dragging?.id === itemId ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
          '& svg': { pointerEvents: 'none' },
          borderRadius: '6px',
          '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
          },
        }}
      >
        <DragIndicatorRounded fontSize="small" />
      </Box>
    ) : null;
  const canFavorite = navigationCenter || favoriteUserId != null;
  const favoriteKey = (item: GridNavigationItem) =>
    item.favoriteId ??
    (navigationCenter ? item.id : internalNavigationFavoriteId(id, item.id));
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);
  const [focusedGroup, setFocusedGroup] = useState<string | null>(null);
  const close = useCallback(() => {
    setAnchor(null);
    setDragging(null);
    setBlockDrop(null);
    setSearch('');
    setHoveredGroup(null);
    setFocusedGroup(null);
  }, []);
  const hoverWheel = useHoverNavigationWheel({
    enabled: compactTreePreview && !navigationCenter,
    anchor,
    setAnchor,
    onClose: close,
  });
  useEffect(() => {
    const onRoute = () => {
      setAnchor(null);
      setSearch('');
      setHoveredGroup(null);
      setFocusedGroup(null);
    };
    router.events.on('routeChangeStart', onRoute);
    return () => router.events.off('routeChangeStart', onRoute);
  }, [router.events]);
  const active = items.find((item) => item.id === activeId);
  const visible = items.filter((item) =>
    normalize(item.label).includes(normalize(search.trim())),
  );
  const ActiveIcon = active?.icon ?? AppsRounded;
  const open = Boolean(anchor);
  const grouped = Boolean(groups?.length) && presentation !== 'cards';
  let activeRootGroup = groups?.find((group) => group.id === active?.group);
  const visitedGroups = new Set<string>();
  while (activeRootGroup?.parentId && !visitedGroups.has(activeRootGroup.id)) {
    visitedGroups.add(activeRootGroup.id);
    activeRootGroup = groups?.find(
      (group) => group.id === activeRootGroup?.parentId,
    );
  }
  const interactionGroup = hoveredGroup ?? focusedGroup;
  const isGroupSpotlit = (groupId: string) =>
    organizing
      ? true
      : interactionGroup
        ? groupId === interactionGroup
        : groupId === 'companyManagement' || groupId === activeRootGroup?.id;
  const favoriteItems = favorites.ids.flatMap((key) => {
    const item = favoriteCatalog.find(
      (candidate) =>
        favoriteKey(candidate) === key &&
        normalize(candidate.label).includes(normalize(search.trim())),
    );
    return item ? [item] : [];
  });
  const renderCards = (
    displayItems: GridNavigationItem[],
    favoriteSection = false,
  ) => (
    <Box
      data-compact-navigation-layout={
        presentation === 'cards' ? 'true' : undefined
      }
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          sm: 'repeat(3, minmax(0, 1fr))',
        },
        gap: grouped ? 4 : 5,
        ...(grouped && {
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            sm: 'repeat(2, minmax(0, 1fr))',
          },
        }),
        '@media (max-width:359px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
        ...(presentation === 'cards' && {
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            md: `repeat(${items.length}, minmax(0, 1fr))`,
          },
          minWidth: { xs: 0, md: items.length > 2 ? 680 : 340 },
          '@media (max-width:359px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
          gap: 3,
        }),
        ...(favoriteSection
          ? {
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                sm: 'repeat(3, minmax(0, 1fr))',
                lg: 'repeat(4, minmax(0, 1fr))',
              },
            }
          : {}),
      }}
    >
      {displayItems.map((item) => {
        const Icon = item.icon;
        const selected = item.id === activeId;
        return (
          <Box
            key={item.id}
            data-compact-navigation-cell={
              presentation === 'cards' ? 'true' : undefined
            }
            {...(!favoriteSection && item.group
              ? dragTarget(
                  groupKey(item.group),
                  layoutKey(item),
                  displayItems.map(layoutKey),
                )
              : {})}
            sx={{
              position: 'relative',
              '&[data-navigation-dragging="true"]': { opacity: 0.55 },
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
            }}
          >
            {!favoriteSection &&
              item.group &&
              handle(
                groupKey(item.group),
                layoutKey(item),
                item.label,
                displayItems.map(layoutKey),
              )}
            <ButtonBase
              key={item.id}
              component={item.onClick ? 'button' : NextLink}
              href={item.onClick ? undefined : navigationHref(item.href)}
              shallow={item.shallow}
              onClick={(event) => {
                close();
                if (item.onClick) {
                  event.preventDefault();
                  item.onClick();
                }
              }}
              disabled={item.disabled}
              title={item.description}
              data-compact-navigation-node={
                presentation === 'cards' ? 'true' : undefined
              }
              data-nav-has-favorite={canFavorite ? 'true' : undefined}
              data-navigation-circuit-group={
                presentation === 'cards' ? id : undefined
              }
              data-nav-id={item.id}
              data-nav-active={selected ? 'true' : 'false'}
              aria-current={selected ? 'page' : undefined}
              sx={{
                display: 'flex',
                position: 'relative',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: 'flex-start',
                gap: 5,
                textAlign: 'left',
                minWidth: 0,
                maxWidth: '100%',
                minHeight: 88,
                p: 8,
                borderRadius: '20px',
                border: '1px solid',
                borderColor: (theme) =>
                  selected
                    ? getCompanyNavigationColor(theme)
                    : grouped && theme.palette.mode === 'dark'
                      ? alpha(theme.palette.common.white, 0.12)
                      : theme.palette.divider,
                color: (theme) =>
                  selected
                    ? getCompanyNavigationColor(theme)
                    : theme.palette.text.primary,
                bgcolor: grouped
                  ? 'transparent'
                  : (theme) =>
                      alpha(
                        theme.palette.primary.main,
                        selected ? 0.12 : 0.025,
                      ),
                transition: 'background-color 160ms, border-color 160ms',
                ...(presentation !== 'cards' && {
                  '@media (max-width:359px)': {
                    minHeight: 64,
                    flexDirection: 'row',
                    alignItems: 'center',
                    pr: selected ? 20 : 8,
                  },
                }),
                ...(grouped && {
                  minHeight: 52,
                  p: { xs: '8px', sm: '8px 10px' },
                  borderRadius: '16px',
                  gap: 3,
                  flexDirection: 'row',
                  alignItems: 'center',
                  pr: selected
                    ? { xs: '24px', sm: '32px' }
                    : { xs: '8px', sm: '12px' },
                }),
                ...(presentation === 'cards' && {
                  minHeight: { xs: 44, md: 34 },
                  p: '6px 10px',
                  borderRadius: '999px',
                  gap: 3,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  whiteSpace: 'normal',
                }),
                '&:hover': {
                  bgcolor: grouped
                    ? 'transparent'
                    : (theme) => alpha(theme.palette.primary.main, 0.1),
                  borderColor: getCompanyNavigationColor,
                },
                '&.Mui-focusVisible': {
                  outline: '2px solid',
                  outlineColor: getCompanyNavigationColor,
                  outlineOffset: 2,
                },
                ...(canFavorite ? { pr: '34px' } : {}),
                ...(navigationCenter
                  ? {
                      width: '100%',
                      flex: 1,
                      minHeight: 44,
                      p: '6px 8px',
                      pr: '30px',
                      gap: 2.5,
                      borderRadius: '14px',
                    }
                  : {}),
              }}
            >
              {item.image ? (
                <Box
                  component="img"
                  src={item.image}
                  alt=""
                  aria-hidden
                  sx={{
                    width: navigationCenter ? 18 : grouped ? 20 : 24,
                    height: navigationCenter ? 18 : grouped ? 20 : 24,
                    flexShrink: 0,
                    objectFit: item.id === 'esocial' ? 'cover' : 'contain',
                    objectPosition: 'left center',
                  }}
                />
              ) : (
                Icon && (
                  <Icon
                    sx={{
                      fontSize: navigationCenter
                        ? 18
                        : presentation === 'cards'
                          ? 17
                          : grouped
                            ? 20
                            : 24,
                      flexShrink: 0,
                    }}
                  />
                )
              )}
              <Typography
                component="span"
                sx={{
                  fontSize: navigationCenter
                    ? 12.5
                    : presentation === 'cards'
                      ? 12
                      : { xs: grouped ? 12 : 13, sm: 14 },
                  minWidth: 0,
                  overflowWrap: !grouped ? 'anywhere' : 'normal',
                  whiteSpace: 'normal',
                  color: 'inherit',
                  fontWeight: selected ? 600 : 500,
                  lineHeight: 1.4,
                  flexGrow: 1,
                }}
              >
                {item.label}
              </Typography>
              {selected && !canFavorite && (
                <CheckRounded
                  sx={{
                    display: presentation === 'cards' ? 'none' : undefined,
                    fontSize: 18,
                    flexShrink: 0,
                    position: grouped
                      ? 'absolute'
                      : { xs: 'absolute', sm: 'static' },
                    top: 12,
                    right: 12,
                  }}
                />
              )}
            </ButtonBase>
            {canFavorite && (
              <ButtonBase
                type="button"
                aria-label={`${favorites.ids.includes(favoriteKey(item)) ? 'Remover' : 'Adicionar'} ${item.label} ${favorites.ids.includes(favoriteKey(item)) ? 'dos' : 'aos'} favoritos`}
                title={
                  favorites.ids.includes(favoriteKey(item))
                    ? 'Remover dos favoritos'
                    : 'Adicionar aos favoritos'
                }
                aria-pressed={favorites.ids.includes(favoriteKey(item))}
                disabled={!favorites.enabled}
                onClick={() => favorites.toggle(favoriteKey(item))}
                sx={{
                  position: 'absolute',
                  right: '5px',
                  bottom: favoriteSection ? '37px' : '5px',
                  width: 24,
                  height: 24,
                  p: 0,
                  color: 'divider',
                  borderRadius: '4px',
                  '&:hover': { color: 'text.secondary' },
                  '&.Mui-focusVisible': {
                    outline: '2px solid',
                    outlineColor: getCompanyNavigationColor,
                  },
                  '&.Mui-disabled': { opacity: 0.4 },
                }}
              >
                {favorites.ids.includes(favoriteKey(item)) ? (
                  <StarRounded sx={{ fontSize: 16 }} />
                ) : (
                  <StarBorderRounded sx={{ fontSize: 16 }} />
                )}
              </ButtonBase>
            )}
            {favoriteSection && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 2,
                  mt: 2,
                }}
              >
                <SActionButton
                  size="small"
                  appearance="command"
                  aria-label={`Mover ${item.label} para antes`}
                  disabled={displayItems[0].id === item.id || !!search.trim()}
                  onClick={() =>
                    favorites.move(
                      favoriteKey(item),
                      -1,
                      displayItems.map(favoriteKey),
                    )
                  }
                  sx={{
                    width: 30,
                    height: 30,
                    minWidth: 30,
                    minHeight: 30,
                    p: 0,
                  }}
                >
                  <ArrowBackRounded sx={{ fontSize: 17 }} />
                </SActionButton>
                <SActionButton
                  size="small"
                  appearance="command"
                  aria-label={`Mover ${item.label} para depois`}
                  disabled={
                    displayItems[displayItems.length - 1].id === item.id ||
                    !!search.trim()
                  }
                  onClick={() =>
                    favorites.move(
                      favoriteKey(item),
                      1,
                      displayItems.map(favoriteKey),
                    )
                  }
                  sx={{
                    width: 30,
                    height: 30,
                    minWidth: 30,
                    minHeight: 30,
                    p: 0,
                  }}
                >
                  <ArrowForwardRounded sx={{ fontSize: 17 }} />
                </SActionButton>
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
  const renderGroup = (group: NonNullable<typeof groups>[number]) => {
    const groupItems = orderNavigation(
      visible.filter((item) => item.group === group.id),
      personal.layout?.groups.find((order) => order.id === groupKey(group.id))
        ?.items ?? [],
      layoutKey,
    );
    const children =
      groups?.filter((child) => child.parentId === group.id) ?? [];
    const renderedChildren = children.map(renderGroup).filter(Boolean);
    if (!groupItems.length && !renderedChildren.length) return null;
    const nested = Boolean(group.parentId);
    return (
      <Box
        component="section"
        key={group.id}
        {...(!group.parentId
          ? dragTarget(
              'blocks',
              group.id,
              orderedRoots.map((root) => root.id),
            )
          : {})}
        aria-labelledby={`${id}-group-${group.id}`}
        data-menu-focus-group={!nested ? group.id : undefined}
        data-menu-spotlit={
          !nested ? String(isGroupSpotlit(group.id)) : undefined
        }
        onPointerEnter={
          !nested
            ? (event) => {
                if (
                  event.pointerType === 'mouse' ||
                  event.pointerType === 'pen'
                )
                  setHoveredGroup(group.id);
              }
            : undefined
        }
        onPointerLeave={!nested ? () => setHoveredGroup(null) : undefined}
        onFocusCapture={!nested ? () => setFocusedGroup(group.id) : undefined}
        onBlurCapture={
          !nested
            ? (event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null,
                  )
                )
                  setFocusedGroup(null);
              }
            : undefined
        }
        sx={{
          '&[data-navigation-dragging="true"]': { opacity: 0.55 },
          breakInside: 'avoid',
          minWidth: 0,
          mb: nested ? 0 : navigationCenter ? 6 : 7,
          ...(!nested && {
            position: 'relative',
            zIndex: isGroupSpotlit(group.id) ? 2 : 0,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: (theme) =>
              theme.palette.mode === 'dark'
                ? alpha(theme.palette.common.white, 0.32)
                : theme.palette.divider,
            borderRadius: '20px',
            transition: 'border-color 160ms',
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
            '&:hover, &:focus-within': {
              borderColor: getCompanyNavigationColor,
            },
            p: navigationCenter ? 5 : { xs: 5, sm: 7 },
          }),
          ...(nested && {
            mt: navigationCenter ? 4 : 6,
            pt: navigationCenter ? 4 : 5,
            borderTop: '1px solid',
            borderColor: 'divider',
          }),
        }}
      >
        <Typography
          component="h3"
          id={`${id}-group-${group.id}`}
          sx={{
            fontSize: navigationCenter ? (nested ? 12 : 14) : nested ? 13 : 15,
            fontWeight: 600,
            color: 'text.primary',
            mb: 4,
          }}
        >
          {!nested &&
            handle(
              'blocks',
              group.id,
              group.label,
              orderedRoots.map((root) => root.id),
            )}
          {group.label}
        </Typography>
        {groupItems.length > 0 && renderCards(groupItems)}
        {renderedChildren}
      </Box>
    );
  };
  const rootGroups = groups?.filter((group) => !group.parentId) ?? [];
  const defaultRoots = [
    ...rootGroups.filter((group) => group.id === 'companyManagement'),
    ...rootGroups.filter((group) => group.id === 'librariesAndCuration'),
    ...rootGroups.filter((group) => group.id === 'administration'),
    ...rootGroups.filter((group) => group.id === 'general'),
    ...rootGroups.filter((group) => group.id === 'profile'),
    ...rootGroups.filter((group) => group.id === 'technicalRegistrations'),
    ...rootGroups.filter(
      (group) =>
        ![
          'companyManagement',
          'librariesAndCuration',
          'administration',
          'general',
          'profile',
          'technicalRegistrations',
        ].includes(group.id),
    ),
  ];
  const orderedRoots = orderNavigation(
    defaultRoots,
    personal.layout?.blocks ?? [],
    (group) => group.id,
  );
  const columnCount = Math.max(
    1,
    Math.min(
      orderedRoots.length,
      wideColumns ? (navigationCenter ? 4 : 3) : mediumColumns ? 2 : 1,
    ),
  );
  // Keep the saved left-to-right order while stacking each column independently.
  const savedColumns = navigationColumns(
    personal.layout,
    orderedRoots.map((root) => root.id),
  );
  const rootColumns = Array.from({ length: columnCount }, (_, index) => ({
    id: `column-${index + 1}`,
    roots: navigationCenter
      ? savedColumns
          .filter((_, column) => column % columnCount === index)
          .flatMap((column) => column.items)
          .flatMap((id) => orderedRoots.filter((root) => root.id === id))
      : orderedRoots.filter((_, position) => position % columnCount === index),
  }));
  const dropIndicator = (column: string, before: string | null) =>
    dragging?.scope === 'blocks' &&
    blockDrop?.displayColumn === column &&
    blockDrop.before === before ? (
      <Box
        role="status"
        sx={{
          position: 'relative',
          height: 0,
          zIndex: 3,
          borderTop: '3px solid',
          borderColor: getCompanyNavigationColor,
          bgcolor: 'action.hover',
          borderRadius: '12px',
          p: 0,
          mb: 0,
          color: 'text.primary',
          fontSize: 12,
          pointerEvents: 'none',
        }}
      >
        <Box
          component="span"
          sx={{
            position: 'absolute',
            right: 4,
            bottom: 2,
            px: 3,
            py: 1,
            borderRadius: '6px',
            bgcolor: 'background.paper',
            boxShadow: 1,
          }}
        >
          Soltar aqui
        </Box>
      </Box>
    ) : null;
  const cards = grouped ? (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
        gap: navigationCenter ? '12px' : '16px',
        alignItems: 'stretch',
      }}
    >
      {rootColumns.map((column) => (
        <Box
          key={column.id}
          data-navigation-column={column.id}
          sx={{
            minWidth: 0,
            minHeight: organizing ? 100 : undefined,
            height: '100%',
            borderRadius: '12px',
            ...(dragging?.scope === 'blocks' && {
              outline: '1px dashed',
              outlineColor: 'divider',
              pb: 24,
            }),
          }}
        >
          {column.roots.map((root) => (
            <Box key={root.id}>
              {dropIndicator(column.id, root.id)}
              {renderGroup(root)}
            </Box>
          ))}
          {dropIndicator(column.id, null)}
          {organizing && column.roots.length === 0 && !blockDrop && (
            <Box sx={{ p: 6, color: 'text.secondary', fontSize: 12 }}>
              Arraste um bloco para esta coluna
            </Box>
          )}
        </Box>
      ))}
    </Box>
  ) : (
    renderCards(visible)
  );
  if (presentation === 'cards')
    return (
      <Box
        component="nav"
        aria-label={title}
        data-navigation-cards-wrapper="true"
        sx={{ minWidth: 0, overflowX: 'auto', pb: 2 }}
      >
        {cards}
      </Box>
    );

  return (
    <Box
      component="nav"
      aria-label={title}
      data-navigation-level-wrapper="true"
      data-navigation-horizontal-level={
        compactTreePreview && !navigationCenter ? 'true' : undefined
      }
      data-navigation-horizontal-first={
        id === 'navigation-category' || id === 'global-navigation-category'
          ? 'true'
          : undefined
      }
      sx={{ py: 4, minWidth: 0, maxWidth: '100%' }}
    >
      {captionTrigger ? (
        <Box
          component="button"
          id={`${id}-switcher`}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? `${id}-panel` : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 2,
            p: 0,
            border: 0,
            background: 'none',
            color: 'text.secondary',
            font: 'inherit',
            fontSize: 11,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            '&:hover': { color: 'text.primary' },
            '&:focus-visible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: 3,
            },
          }}
        >
          {triggerLabel ?? title}
          <KeyboardArrowDownRounded
            sx={{ fontSize: 16, transform: open ? 'rotate(180deg)' : 'none' }}
          />
        </Box>
      ) : (
        <SActionButton
          {...(compactTreePreview && !navigationCenter
            ? hoverWheel.triggerProps
            : {})}
          data-navigation-expanded-rows={Math.min(9, Math.max(1, items.length))}
          data-compact-navigation-node="true"
          data-navigation-circuit-group={!navigationCenter ? id : undefined}
          style={{
            visibility:
              compactTreePreview && !navigationCenter && open
                ? 'hidden'
                : undefined,
          }}
          id={`${id}-switcher`}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? `${id}-panel` : undefined}
          onClick={(event) =>
            compactTreePreview && !navigationCenter
              ? hoverWheel.openByClick(event)
              : setAnchor(event.currentTarget)
          }
          startIcon={
            compactTreePreview && !navigationCenter ? (
              <ActiveIcon />
            ) : presentation === 'node' ? undefined : (
              <AppsRounded />
            )
          }
          endIcon={
            <KeyboardArrowDownRounded
              sx={{
                transform: open ? 'rotate(180deg)' : 'none',
                transition: 'transform 160ms',
              }}
            />
          }
          sx={{
            borderRadius: '999px',
            minHeight: compactList ? { xs: 44, md: 34 } : 44,
            px: compactList ? '10px' : { xs: 4, sm: 9 },
            ...(compactList && { py: '6px', lineHeight: 1.4 }),
            gap: 3,
            textTransform: 'none',
            fontSize: compactList ? 12 : { xs: 13, sm: 16 },
            fontWeight: 600,
            color: 'text.primary',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            '&:hover': {
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
              borderColor: getCompanyNavigationColor,
            },
            '&.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: getCompanyNavigationColor,
              outlineOffset: 3,
            },
          }}
        >
          {triggerLabel ?? active?.label ?? title}
        </SActionButton>
      )}
      {compactTreePreview && !navigationCenter ? (
        <CompactNavigationBranch
          id={id}
          title={title}
          items={items}
          activeId={activeId}
          anchor={anchor}
          onClose={hoverWheel.close}
          hover={hoverWheel}
        />
      ) : (
        <Popover
          open={open}
          anchorEl={anchor}
          onClose={close}
          BackdropProps={
            grouped
              ? {
                  invisible: false,
                  sx: { bgcolor: 'rgba(0, 0, 0, 0.5)' },
                }
              : undefined
          }
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          marginThreshold={12}
          PaperProps={{
            id: `${id}-panel`,
            role: 'dialog',
            'aria-labelledby': `${id}-title`,
            sx: {
              mt: 4,
              width: navigationCenter
                ? 'min(1800px, 96vw)'
                : grouped
                  ? 'min(1600px, 90vw)'
                  : canFavorite
                    ? 720
                    : 640,
              maxWidth: 'calc(100vw - 24px)',
              maxHeight: 'calc(100dvh - 32px)',
              ...(grouped && {
                position: 'absolute',
                isolation: 'isolate',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  zIndex: 1,
                  bgcolor: 'rgba(0, 0, 0, 0.5)',
                  pointerEvents: 'none',
                  borderRadius: 'inherit',
                },
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
              }),
              p: { xs: 8, sm: 12 },
              borderRadius: '28px',
              border: '1px solid',
              borderColor: 'divider',
              backgroundImage: 'none',
              boxShadow: '0 20px 64px rgba(0,0,0,0.24)',
            },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 8,
              mb: grouped ? 5 : 10,
              flexShrink: 0,
              ...(grouped && {
                '&:focus-within': {
                  position: 'relative',
                  zIndex: 2,
                  bgcolor: 'background.paper',
                  borderRadius: '16px',
                },
              }),
            }}
          >
            <Typography
              id={`${id}-title`}
              component="h2"
              sx={{
                fontSize: 20,
                fontWeight: 600,
                flexGrow: 1,
                color: 'text.primary',
              }}
            >
              {navigationCenter ? 'Central de navegação' : title}
            </Typography>
            <TextField
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Encontrar recurso…"
              size="small"
              inputProps={{ 'aria-label': 'Encontrar recurso' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded fontSize="small" />
                  </InputAdornment>
                ),
              }}
              sx={{
                order: navigationCenter ? -1 : undefined,
                width: { xs: '100%', sm: 240 },
                '& .MuiOutlinedInput-root': { borderRadius: '999px' },
              }}
            />
          </Box>
          {navigationCenter && (
            <Box
              component="section"
              aria-label="Favoritos"
              sx={{
                flexShrink: 0,
                position: 'relative',
                zIndex: 2,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '20px',
                p: { xs: 5, sm: 7 },
                mb: 5,
                maxHeight: '30vh',
                overflowY: 'auto',
              }}
            >
              <Typography
                component="h3"
                sx={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: 'text.primary',
                  mb: 4,
                }}
              >
                Favoritos
              </Typography>
              {favoriteItems.length ? (
                renderCards(favoriteItems, true)
              ) : (
                <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                  {search.trim()
                    ? 'Nenhum favorito corresponde à pesquisa.'
                    : 'Marque a estrela de um acesso para adicioná-lo aqui.'}
                </Typography>
              )}
            </Box>
          )}
          <Box
            data-navigation-scroll="true"
            sx={
              grouped
                ? { overflowY: 'auto', minHeight: 0, px: '3px', py: '3px' }
                : undefined
            }
          >
            {navigationCenter && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  mb: 6,
                  flexWrap: 'wrap',
                }}
              >
                <SActionButton
                  size="small"
                  onClick={() => {
                    setOrganizing((value) => !value);
                    setDragging(null);
                  }}
                  disabled={!personal.layout || personal.error}
                  aria-pressed={organizing}
                >
                  {organizing ? 'Concluir organização' : 'Organizar navegação'}
                </SActionButton>
                <Typography
                  role="status"
                  aria-live="polite"
                  sx={{ fontSize: 12, color: 'text.secondary' }}
                >
                  {personal.loading
                    ? 'Carregando sua organização…'
                    : personal.error
                      ? 'Não foi possível carregar sua organização.'
                      : personal.saving
                        ? 'Salvando no perfil…'
                        : organizing
                          ? 'Arraste o bloco para a coluna desejada e solte na indicação. Os itens continuam organizados dentro de cada bloco. Tudo é salvo no seu perfil.'
                          : ''}
                </Typography>
                {(personal.error || (personal.loading && !personal.layout)) && (
                  <SActionButton
                    size="small"
                    loading={personal.loading}
                    onClick={() => void personal.retry()}
                  >
                    Tentar novamente
                  </SActionButton>
                )}
              </Box>
            )}
            {cards}
            {!visible.length && (
              <Typography
                role="status"
                sx={{ py: 12, color: 'text.secondary' }}
              >
                Nenhuma opção encontrada.
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              flexShrink: 0,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 4,
              mt: grouped ? 5 : 9,
              ...(grouped && {
                '&:focus-within': {
                  position: 'relative',
                  zIndex: 2,
                  bgcolor: 'background.paper',
                  borderRadius: '16px',
                },
              }),
            }}
          >
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              Selecione uma opção para continuar
            </Typography>
            <SModalButtons
              buttons={[{ text: 'Fechar', onClick: close }]}
              sx={{ mt: 0, width: 'auto' }}
            />
          </Box>
        </Popover>
      )}
    </Box>
  );
}
