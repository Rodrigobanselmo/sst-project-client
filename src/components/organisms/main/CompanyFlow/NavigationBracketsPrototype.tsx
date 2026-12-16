import { useRef, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { Box, ButtonBase } from '@mui/material';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import { alpha } from '@mui/material/styles';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useAccess } from 'core/hooks/useAccess';
import { useTabWorkspaceId } from 'core/hooks/useTabWorkspaceId';
import { useMainMenuNavigation } from './hooks/useMainMenuNavigation';
import { getCompanyNavigationColor } from './navigation-colors';
import {
  buildPrototypeTree,
  findPrototypePath,
  findPrototypeRecordPath,
  resolvePrototypePath,
  PrototypeNode,
} from './navigation-prototype-tree';
import {
  useCharacterizationRecord,
  CharacterizationRecordOutlet,
  CharacterizationRecordPagesOutlet,
  CharacterizationHistoryOutlet,
} from './CharacterizationRecordContext';

export function NavigationBracketsPrototype() {
  const menu = useMainMenuNavigation();
  const router = useRouter();
  const { isMaster } = useAccess();
  const { workspaceId } = useTabWorkspaceId();
  const record = useCharacterizationRecord();
  const roots = buildPrototypeTree({
    groups: menu.groups,
    items: menu.items,
    companyId: menu.companyId,
    tabWorkspaceId: workspaceId || undefined,
    showAiProfiles: isMaster,
  });
  const location = resolvePrototypePath(roots, router.asPath);
  const liveRecordPath =
    record?.kind && location.some((id) => id.startsWith('characterization:'))
      ? findPrototypeRecordPath(roots, record.kind)
      : [];
  const resolved = liveRecordPath.length ? liveRecordPath : location;
  const resolvedNodes = findPrototypePath(roots, resolved);
  // Keep a terminal destination visible among its siblings after a page change.
  const initialExpanded =
    resolvedNodes.length > 2 &&
    !resolvedNodes[resolvedNodes.length - 1].children?.length
      ? resolved.slice(0, -1)
      : resolved;
  const locationKey = router.asPath + '|' + resolved.join('|');
  const [exploration, setExploration] = useState<{
    key: string;
    ids: string[];
  } | null>(null);
  const expanded =
    exploration?.key === locationKey ? exploration.ids : initialExpanded;
  const setExpanded = (ids: string[]) =>
    setExploration({ key: locationKey, ids });
  const [collapsed, setCollapsed] = useState(false);
  const explorerRef = useRef<HTMLDivElement>(null);
  const path = findPrototypePath(roots, expanded);
  const base = path[1];
  const current = path[path.length - 1];
  const options =
    path.length > 2 ? (current?.children ?? []) : (base?.children ?? []);
  const explore = (node: PrototypeNode, depth: number) => {
    setExpanded([...expanded.slice(0, depth), node.id]);
    if (depth >= 2) requestAnimationFrame(() => explorerRef.current?.focus());
  };
  const nodeButton = (node: PrototypeNode, depth: number) => {
    const branch = Boolean(node.children?.length);
    const selected = expanded[depth] === node.id;
    const sx = {
      flexShrink: 0,
      position: 'relative',
      minHeight: 28,
      px: '8px',
      py: '3px',
      gap: '6px',
      whiteSpace: 'nowrap',
      fontSize: 12,
      lineHeight: 1.4,
      borderRadius: 0,
      color:
        selected || location.includes(node.id)
          ? getCompanyNavigationColor
          : 'text.primary',
      '&::after': {
        content: '""',
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 4,
        border: '1px solid',
        borderTop: 0,
        borderColor:
          selected || location.includes(node.id)
            ? getCompanyNavigationColor
            : 'divider',
      },
      '&:hover': {
        backgroundColor: (theme: import('@mui/material/styles').Theme) =>
          alpha(theme.palette.text.primary, 0.06),
      },
      '&.Mui-focusVisible': {
        outline: '2px solid',
        outlineColor: getCompanyNavigationColor,
        outlineOffset: -2,
      },
    } as const;
    const contents = (
      <>
        {node.label}
        {branch && (
          <ChevronRightRounded
            sx={{
              fontSize: 16,
              transform: selected && depth < 2 ? 'rotate(90deg)' : 'none',
            }}
          />
        )}
      </>
    );
    return branch || node.note ? (
      <ButtonBase
        key={node.id}
        sx={sx}
        onClick={() => explore(node, depth)}
        aria-expanded={branch && depth < 2 ? selected : undefined}
        aria-controls={
          branch
            ? depth === 0
              ? 'prototype-level-two'
              : 'prototype-explorer'
            : undefined
        }
      >
        {contents}
      </ButtonBase>
    ) : node.onClick ? (
      <ButtonBase key={node.id} sx={sx} onClick={node.onClick}>
        {contents}
      </ButtonBase>
    ) : (
      <ButtonBase
        key={node.id}
        component={NextLink}
        href={node.href || '#'}
        sx={sx}
        aria-current={
          location[location.length - 1] === node.id ? 'page' : undefined
        }
      >
        {contents}
      </ButtonBase>
    );
  };
  const rowSx = {
    display: 'flex',
    gap: '12px',
    overflowX: 'auto',
    overflowY: 'hidden',
    minWidth: 0,
    scrollbarWidth: 'thin',
    alignItems: 'flex-start',
  } as const;
  const activeRecord =
    current?.recordKind && record?.kind === current.recordKind;
  return (
    <Box
      component="nav"
      aria-label="Navegação por nós"
      sx={{ minWidth: 0, width: '100%', pb: 2 }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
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
            sx={{ fontSize: 11, minHeight: 28 }}
            onClick={() => {
              setExpanded(initialExpanded);
              setCollapsed(false);
            }}
          >
            Caminho atual
          </SActionButton>
          <SActionButton
            size="small"
            sx={{ fontSize: 11, minHeight: 28 }}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? 'Expandir' : 'Recolher'}
          </SActionButton>
        </Box>
      </Box>
      {!collapsed && (
        <Box
          data-testid="prototype-navigation-viewport"
          sx={{
            height: 128,
            maxHeight: 128,
            boxSizing: 'border-box',
            p: '4px',
            display: 'grid',
            gridTemplateRows: '28px 28px minmax(0,1fr)',
            gap: '4px',
            overflow: 'hidden',
          }}
        >
          <Box aria-label="Primeiro nível" sx={rowSx}>
            {roots.map((node) => nodeButton(node, 0))}
          </Box>
          <Box id="prototype-level-two" aria-label="Segundo nível" sx={rowSx}>
            {path[0]?.children?.map((node) => nodeButton(node, 1))}
          </Box>
          <Box
            id="prototype-explorer"
            ref={explorerRef}
            tabIndex={-1}
            aria-label="Explorar próximos níveis"
            sx={{
              minWidth: 0,
              minHeight: 0,
              overflow: 'auto',
              scrollbarWidth: 'thin',
              '&:focus': { outline: 'none' },
            }}
          >
            {base && (
              <>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    height: 24,
                    overflowX: 'auto',
                    whiteSpace: 'nowrap',
                    scrollbarWidth: 'thin',
                  }}
                >
                  <SActionButton
                    size="small"
                    appearance="brand-light"
                    disabled={path.length <= 2}
                    sx={{ minHeight: 22, fontSize: 10, px: 3, py: 0 }}
                    onClick={() => {
                      setExpanded(expanded.slice(0, -1));
                    }}
                  >
                    Voltar
                  </SActionButton>
                  <Box
                    component="span"
                    sx={{ fontSize: 10, color: 'text.secondary' }}
                  >
                    {path
                      .slice(1)
                      .map((node) => node.label)
                      .join(' › ')}
                  </Box>
                  {current?.href && current.href !== '#' && (
                    <ButtonBase
                      component={NextLink}
                      href={current.href}
                      sx={{
                        fontSize: 10,
                        color: getCompanyNavigationColor,
                        px: 2,
                        flexShrink: 0,
                      }}
                    >
                      Abrir página
                    </ButtonBase>
                  )}
                </Box>
                {!activeRecord && (
                  <Box sx={rowSx}>
                    {options.map((node) =>
                      nodeButton(node, path.length > 2 ? path.length : 2),
                    )}
                  </Box>
                )}
                {current?.note && !activeRecord && (
                  <Box
                    role="status"
                    sx={{ fontSize: 10, color: 'text.secondary', pt: 1 }}
                  >
                    {current?.note}
                  </Box>
                )}
              </>
            )}
            {/* Keep actual editor controls mounted. Their existing guards and wizard own edits. */}
            <Box sx={{ display: activeRecord ? 'block' : 'none' }}>
              <CharacterizationRecordOutlet />
              <CharacterizationRecordPagesOutlet />
              <CharacterizationHistoryOutlet />
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
