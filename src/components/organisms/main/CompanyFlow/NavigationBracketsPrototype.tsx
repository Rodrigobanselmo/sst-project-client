import { useEffect, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { Box, ButtonBase } from '@mui/material';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import { alpha } from '@mui/material/styles';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useMainMenuNavigation } from './hooks/useMainMenuNavigation';
import { getCompanyNavigationColor } from './navigation-colors';

/** Uses only the existing permission-filtered catalogue; exploration never changes access. */
export function NavigationBracketsPrototype() {
  const menu = useMainMenuNavigation();
  const router = useRouter();
  const activeId = menu.menuActive?.id;
  const initialPath = () => {
    const path: string[] = [];
    let parent = menu.items.find((item) => item.id === activeId)?.group;
    while (parent) {
      path.unshift(parent);
      parent = menu.groups.find((group) => group.id === parent)?.parentId;
    }
    if (activeId && menu.groups.some((group) => group.id === activeId))
      path.push(activeId);
    return path;
  };
  const [expanded, setExpanded] = useState<string[]>(initialPath);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    setExpanded(initialPath());
    // Expansion follows location changes, not catalogue object identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, router.asPath]);
  const activePath = initialPath();
  const renderLevel = (parent: string | undefined, depth: number) => {
    const groups = menu.groups
      .filter((group) => group.parentId === parent && group.id !== 'profile')
      .sort((a, b) =>
        depth === 0
          ? Number(a.id === 'general') - Number(b.id === 'general')
          : 0,
      );
    const items = parent
      ? menu.items.filter((item) => item.group === parent)
      : [];
    const nodes = [
      ...groups.map((group) => ({
        id: group.id,
        label: group.label,
        group,
        item: items.find((item) => item.id === group.id),
      })),
      ...items
        .filter((item) => !groups.some((group) => group.id === item.id))
        .map((item) => ({
          id: item.id,
          label: item.label,
          item,
          group: undefined,
        })),
    ];
    return (
      <Box
        component="ul"
        sx={{
          listStyle: 'none',
          width: 'max-content',
          m: 0,
          p: 0,
          pl: depth ? '24px' : 0,
          borderLeft: depth ? '1px solid' : 'none',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: depth <= 1 ? 'row' : 'column',
          gap: depth <= 1 ? '16px' : '8px',
        }}
      >
        {nodes.map((node) => {
          const open = expanded[depth] === node.id;
          const current = node.id === activeId;
          const selected = current || activePath.includes(node.id);
          const control = (
            <>
              <Box component="span">{node.label}</Box>
              {node.group && (
                <ChevronRightRounded
                  sx={{
                    fontSize: 16,
                    transform: open ? 'rotate(90deg)' : 'none',
                  }}
                />
              )}
              {current && (
                <Box
                  component="span"
                  sx={{ fontSize: 10, color: 'text.secondary', ml: 2 }}
                >
                  Você está aqui
                </Box>
              )}
            </>
          );
          const sx = {
            position: 'relative',
            justifyContent: 'space-between',
            gap: '8px',
            px: '8px',
            py: '6px',
            minHeight: 36,
            width: 'fit-content',
            minWidth: 140,
            maxWidth: { xs: 230, md: 290 },
            textAlign: 'left',
            fontSize: 12,
            lineHeight: 1.4,
            borderRadius: 0,
            color: selected ? getCompanyNavigationColor : 'text.primary',
            '&::after': {
              content: '\"\"',
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 4,
              border: '1px solid',
              borderTop: 0,
              borderColor: selected ? getCompanyNavigationColor : 'divider',
            },
            '&:hover': {
              backgroundColor: (theme: import('@mui/material/styles').Theme) =>
                alpha(theme.palette.text.primary, 0.06),
            },
            '&.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: getCompanyNavigationColor,
              outlineOffset: 3,
            },
            '&::before': depth
              ? {
                  content: '\"\"',
                  position: 'absolute',
                  width: 24,
                  height: '1px',
                  right: '100%',
                  top: '50%',
                  bgcolor: 'divider',
                }
              : {},
          } as const;
          return (
            <Box
              component="li"
              key={node.id}
              sx={{
                position: 'relative',
                display: 'flex',
                alignItems: 'flex-start',
              }}
            >
              {node.group ? (
                <ButtonBase
                  sx={sx}
                  aria-expanded={open}
                  aria-controls={`bracket-${node.id}`}
                  onClick={() =>
                    setExpanded(
                      open
                        ? expanded.slice(0, depth)
                        : [...expanded.slice(0, depth), node.id],
                    )
                  }
                >
                  {control}
                </ButtonBase>
              ) : node.item?.onClick ? (
                <ButtonBase sx={sx} onClick={node.item.onClick}>
                  {control}
                </ButtonBase>
              ) : (
                <ButtonBase
                  component={NextLink}
                  href={node.item?.href || '#'}
                  sx={sx}
                  aria-current={current ? 'page' : undefined}
                >
                  {control}
                </ButtonBase>
              )}
              {node.group && open && (
                <Box
                  id={`bracket-${node.id}`}
                  sx={{
                    // Both horizontal levels open below without affecting earlier rows.
                    position: 'absolute',
                    left: depth <= 1 ? 0 : 'calc(100% + 24px)',
                    top: depth <= 1 ? 'calc(100% + 12px)' : 0,
                    width: 'max-content',
                    minWidth: 0,
                  }}
                >
                  {node.item && node.item.href !== '#' && (
                    <ButtonBase
                      component={NextLink}
                      href={node.item.href}
                      sx={{
                        fontSize: 11,
                        color: 'text.secondary',
                        mb: 3,
                        p: 2,
                        '&.Mui-focusVisible': {
                          outline: '2px solid',
                          outlineColor: getCompanyNavigationColor,
                        },
                      }}
                    >
                      Abrir página de {node.label}
                    </ButtonBase>
                  )}
                  {renderLevel(node.id, depth + 1)}
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    );
  };
  return (
    <Box
      component="nav"
      aria-label="Navegação por nós"
      sx={{ minWidth: 0, width: '100%', pb: 2 }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
          gap: 4,
        }}
      >
        <Box sx={{ fontSize: 12, color: 'text.secondary' }}>
          Navegação da empresa
        </Box>
        <Box sx={{ display: 'flex', gap: 3 }}>
          <SActionButton
            size="small"
            onClick={() => {
              setExpanded(initialPath());
              setCollapsed(false);
            }}
            sx={{ fontSize: 11, minHeight: 28 }}
          >
            Caminho atual
          </SActionButton>
          <SActionButton
            size="small"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
            sx={{ fontSize: 11, minHeight: 28 }}
          >
            {collapsed ? 'Expandir' : 'Recolher'}
          </SActionButton>
        </Box>
      </Box>
      {!collapsed && (
        <Box
          sx={{
            overflow: 'auto',
            height: 128,
            maxHeight: 128,
            overscrollBehavior: 'contain',
            p: '4px',
            scrollbarWidth: 'thin',
          }}
        >
          {renderLevel(undefined, 0)}
        </Box>
      )}
    </Box>
  );
}
