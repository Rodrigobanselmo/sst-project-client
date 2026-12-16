import { useState } from 'react';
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
  const explore = (node: PrototypeNode, depth: number) => {
    setExpanded(
      expanded[depth] === node.id
        ? expanded.slice(0, depth)
        : [...expanded.slice(0, depth), node.id],
    );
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
        aria-expanded={branch ? selected : undefined}
        aria-controls={branch ? `prototype-branch-${node.id}` : undefined}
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
  const renderLevel = (
    nodes: PrototypeNode[],
    depth: number,
  ): React.ReactNode => (
    <Box
      component="ul"
      aria-label={
        depth === 0
          ? 'Primeiro nível'
          : depth === 1
            ? 'Segundo nível'
            : `Nível ${depth + 1}`
      }
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        pl: depth >= 2 ? '20px' : 0,
        width: 'max-content',
        display: 'flex',
        flexDirection: depth < 2 ? 'row' : 'column',
        gap: depth < 2 ? '12px' : '8px',
        borderLeft: depth >= 2 ? '1px solid' : 'none',
        borderColor: 'divider',
      }}
    >
      {nodes.map((node) => {
        const open = expanded[depth] === node.id;
        const liveRecord = node.recordKind && record?.kind === node.recordKind;
        return (
          <Box
            component="li"
            key={node.id}
            sx={{
              position: 'relative',
              display: 'flex',
              alignItems: 'flex-start',
              '&::before':
                depth >= 2
                  ? {
                      content: '""',
                      position: 'absolute',
                      left: '-20px',
                      top: '14px',
                      width: '20px',
                      height: '1px',
                      bgcolor: 'divider',
                    }
                  : {},
            }}
          >
            {nodeButton(node, depth)}
            {node.children?.length && node.href && node.href !== '#' ? (
              <ButtonBase
                component={NextLink}
                href={node.href}
                aria-label={`Abrir página de ${node.label}`}
                title={`Abrir página de ${node.label}`}
                sx={{
                  minHeight: 28,
                  minWidth: 22,
                  fontSize: 12,
                  color: 'text.secondary',
                  '&.Mui-focusVisible': {
                    outline: '2px solid',
                    outlineColor: getCompanyNavigationColor,
                  },
                }}
              >
                ↗
              </ButtonBase>
            ) : null}
            {open && (node.children?.length || node.note) && (
              <Box
                id={`prototype-branch-${node.id}`}
                sx={{
                  position: 'absolute',
                  left: depth < 2 ? 0 : 'calc(100% + 24px)',
                  top: depth < 2 ? 'calc(100% + 12px)' : 0,
                  width: 'max-content',
                  '&::before':
                    depth < 2
                      ? {
                          content: '""',
                          position: 'absolute',
                          left: 0,
                          top: '-12px',
                          width: '1px',
                          height: '12px',
                          bgcolor: 'divider',
                        }
                      : {
                          content: '""',
                          position: 'absolute',
                          left: '-24px',
                          top: '14px',
                          width: '24px',
                          height: '1px',
                          bgcolor: 'divider',
                        },
                }}
              >
                {liveRecord ? (
                  <Box sx={{ maxWidth: 600 }}>
                    <CharacterizationRecordOutlet />
                    <CharacterizationRecordPagesOutlet />
                    <CharacterizationHistoryOutlet />
                  </Box>
                ) : (
                  <>
                    {node.children?.length
                      ? renderLevel(node.children, depth + 1)
                      : null}
                    {node.note && (
                      <Box
                        role="status"
                        sx={{
                          fontSize: 10,
                          color: 'text.secondary',
                          maxWidth: 300,
                          pt: 2,
                          whiteSpace: 'normal',
                        }}
                      >
                        {node.note}
                      </Box>
                    )}
                  </>
                )}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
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
            overflow: 'auto',
            overscrollBehavior: 'contain',
            scrollbarWidth: 'thin',
          }}
        >
          {renderLevel(roots, 0)}
        </Box>
      )}
    </Box>
  );
}
