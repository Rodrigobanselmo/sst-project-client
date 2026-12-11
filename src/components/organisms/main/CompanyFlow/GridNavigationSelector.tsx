import { SModalButtons } from 'components/molecules/SModal';
import { getCompanyNavigationColor } from './navigation-colors';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useEffect, useState } from 'react';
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
import { alpha } from '@mui/material/styles';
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
  group?: string;
};
export function GridNavigationSelector({
  items,
  activeId,
  title,
  triggerLabel,
  groups,
  id,
  presentation = 'popover',
  navigationCenter = false,
  favoriteUserId,
  favoriteCatalog = items,
}: {
  items: GridNavigationItem[];
  activeId: string | null;
  title: string;
  triggerLabel?: string;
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
  const router = useRouter();
  const navigationHref = useNavigationHref();
  const favorites = useNavigationFavorites(favoriteUserId);
  const canFavorite = navigationCenter || favoriteUserId != null;
  const favoriteKey = (item: GridNavigationItem) =>
    item.favoriteId ??
    (navigationCenter ? item.id : internalNavigationFavoriteId(id, item.id));
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [search, setSearch] = useState('');
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);
  const [focusedGroup, setFocusedGroup] = useState<string | null>(null);
  const close = () => {
    setAnchor(null);
    setSearch('');
    setHoveredGroup(null);
    setFocusedGroup(null);
  };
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
    interactionGroup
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
            sx={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
            }}
          >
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
              title={item.description}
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
                  ? { width: '100%', flex: 1, pr: '42px' }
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
                    width: grouped ? 20 : 24,
                    height: grouped ? 20 : 24,
                    flexShrink: 0,
                    objectFit: item.id === 'esocial' ? 'cover' : 'contain',
                    objectPosition: 'left center',
                  }}
                />
              ) : (
                Icon && (
                  <Icon
                    sx={{
                      fontSize:
                        presentation === 'cards' ? 17 : grouped ? 20 : 24,
                      flexShrink: 0,
                    }}
                  />
                )
              )}
              <Typography
                component="span"
                sx={{
                  fontSize:
                    presentation === 'cards'
                      ? 12
                      : { xs: grouped ? 12 : 13, sm: 14 },
                  minWidth: 0,
                  overflowWrap:
                    navigationCenter || !grouped ? 'anywhere' : 'normal',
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
                  aria-label={`Mover ${item.label} para antes`}
                  disabled={displayItems[0].id === item.id || !!search.trim()}
                  onClick={() =>
                    favorites.move(
                      favoriteKey(item),
                      -1,
                      displayItems.map(favoriteKey),
                    )
                  }
                  sx={{ minWidth: 30, minHeight: 28, p: 0 }}
                >
                  <ArrowBackRounded sx={{ fontSize: 17 }} />
                </SActionButton>
                <SActionButton
                  size="small"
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
                  sx={{ minWidth: 30, minHeight: 28, p: 0 }}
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
    const groupItems = visible.filter((item) => item.group === group.id);
    const children =
      groups?.filter((child) => child.parentId === group.id) ?? [];
    const renderedChildren = children.map(renderGroup).filter(Boolean);
    if (!groupItems.length && !renderedChildren.length) return null;
    const nested = Boolean(group.parentId);
    return (
      <Box
        component="section"
        key={group.id}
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
          breakInside: 'avoid',
          minWidth: 0,
          mb: nested ? 0 : 7,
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
            p: { xs: 5, sm: 7 },
          }),
          ...(nested && {
            mt: 6,
            pt: 5,
            borderTop: '1px solid',
            borderColor: 'divider',
          }),
        }}
      >
        <Typography
          component="h3"
          id={`${id}-group-${group.id}`}
          sx={{
            fontSize: nested ? 13 : 15,
            fontWeight: 600,
            color: 'text.primary',
            mb: 4,
          }}
        >
          {group.label}
        </Typography>
        {groupItems.length > 0 && renderCards(groupItems)}
        {renderedChildren}
      </Box>
    );
  };
  const rootGroups = groups?.filter((group) => !group.parentId) ?? [];
  const groupColumns = [
    [
      ...rootGroups.filter((group) => group.id === 'companyManagement'),
      ...rootGroups.filter((group) => group.id === 'general'),
      ...rootGroups.filter(
        (group) =>
          ![
            'companyManagement',
            'general',
            'librariesAndCuration',
            'administration',
            'profile',
            'technicalRegistrations',
          ].includes(group.id),
      ),
    ],
    rootGroups.filter((group) => group.id === 'librariesAndCuration'),
    [
      ...rootGroups.filter((group) => group.id === 'administration'),
      ...rootGroups.filter((group) => group.id === 'profile'),
      ...rootGroups.filter((group) => group.id === 'technicalRegistrations'),
    ],
  ]
    .map((column) => column.map(renderGroup).filter(Boolean))
    .filter((column) => column.length);
  const cards = grouped ? (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          md: 'repeat(2, minmax(0, 1fr))',
          lg: `repeat(${Math.min(groupColumns.length, 3)}, minmax(0, 1fr))`,
        },
        gap: '16px',
        alignItems: 'start',
      }}
    >
      {groupColumns.map((column, index) => (
        <Box key={index} sx={{ minWidth: 0 }}>
          {column}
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
        sx={{ minWidth: 0, overflowX: 'auto', pb: 2 }}
      >
        {cards}
      </Box>
    );

  return (
    <Box
      component="nav"
      aria-label={title}
      sx={{ py: 4, minWidth: 0, maxWidth: '100%' }}
    >
      <SActionButton
        id={`${id}-switcher`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={(event) => setAnchor(event.currentTarget)}
        startIcon={presentation === 'node' ? undefined : <AppsRounded />}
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
          minHeight: 44,
          px: { xs: 4, sm: 9 },
          gap: 3,
          textTransform: 'none',
          fontSize: { xs: 13, sm: 16 },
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
            width: grouped ? 'min(1600px, 90vw)' : canFavorite ? 720 : 640,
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
          sx={
            grouped
              ? { overflowY: 'auto', minHeight: 0, px: '3px', py: '3px' }
              : undefined
          }
        >
          {cards}
          {!visible.length && (
            <Typography role="status" sx={{ py: 12, color: 'text.secondary' }}>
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
    </Box>
  );
}
