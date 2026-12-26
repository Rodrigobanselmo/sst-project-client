import { ReactNode, useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import { getCompanyNavigationColor } from './navigation-colors';
import { NAVIGATION_ROULETTE_RESTING_PAD_PX } from './navigation-typography';
import { useCharacterizationRecord } from './CharacterizationRecordContext';

/** Shared roulette strip: reserve space below expanded pickers without moving the trigger. */
export function HorizontalNavigationRow({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  const record = useCharacterizationRecord();
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    if (!enabled || !row) return;

    const updateDestination = () => {
      const nodes = Array.from(
        row.querySelectorAll<HTMLElement>(
          '[data-compact-navigation-node="true"]',
        ),
      ).filter(
        (node) =>
          node.closest('[data-navigation-horizontal-row="true"]') === row &&
          !node.closest('[data-navigation-history-outlet="true"]') &&
          node.getClientRects().length > 0,
      );
      const destination = nodes.at(-1);
      row
        .querySelectorAll('[data-navigation-roulette-current]')
        .forEach((node) => {
          if (node !== destination)
            node.removeAttribute('data-navigation-roulette-current');
        });
      destination?.setAttribute('data-navigation-roulette-current', 'true');
    };

    updateDestination();
    // Page and record levels can arrive after asynchronous navigation loads.
    const observer = new MutationObserver(updateDestination);
    observer.observe(row, { childList: true, subtree: true });
    const resizeObserver = new ResizeObserver(updateDestination);
    resizeObserver.observe(row);
    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      row
        .querySelectorAll('[data-navigation-roulette-current]')
        .forEach((node) => {
          node.removeAttribute('data-navigation-roulette-current');
        });
    };
  }, [enabled]);

  return (
    <Box
      ref={rowRef}
      data-navigation-horizontal-row={enabled ? 'true' : undefined}
      data-navigation-record-spacing={
        enabled && record?.kind ? 'true' : undefined
      }
      sx={
        enabled
          ? (theme) => ({
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'nowrap',
              gap: '8px',
              width: '100%',
              minWidth: 0,
              overflowX: 'auto',
              overflowY: 'hidden',
              // Resting strip uses one shared inset. Expansion grows each side independently.
              pt: `${NAVIGATION_ROULETTE_RESTING_PAD_PX}px`,
              pb: `${NAVIGATION_ROULETTE_RESTING_PAD_PX}px`,
              ...{
                transition: 'padding-top 180ms ease, padding-bottom 180ms ease',
                '&[data-navigation-roulette-expanded="true"]': {
                  pt: `var(--roulette-expand-pt, ${NAVIGATION_ROULETTE_RESTING_PAD_PX}px)`,
                  pb: `var(--roulette-expand-pb, ${NAVIGATION_ROULETTE_RESTING_PAD_PX}px)`,
                },
                '@media (prefers-reduced-motion: reduce)': {
                  transition: 'none',
                },
              },
              scrollbarWidth: 'thin',
              // Flatten layout containers, not the selectors that own the behavior.
              '& .MuiBox-root:has([data-navigation-horizontal-level="true"]):not([data-navigation-horizontal-level="true"]):not([data-navigation-horizontal-root-container="true"])':
                {
                  display: 'contents',
                },
              '& [data-navigation-record-branch="true"], & [data-navigation-branch-content="true"]':
                { display: 'contents' },
              '& [data-navigation-horizontal-pass-through="true"]': {
                display: 'contents',
              },
              '& .MuiBox-root[aria-hidden="true"], & [data-navigation-circuit-layer], & [data-navigation-branch-line], & [data-navigation-legacy-connector], & [data-navigation-raised-connector]':
                { display: 'none' },
              '& [data-navigation-legacy-continuation]::before, & [data-navigation-legacy-continuation]::after':
                { display: 'none' },
              '&& [data-navigation-horizontal-level="true"]': {
                height: '36px',
                boxSizing: 'border-box',
                mt: 0,
                mb: 0,
                display: 'inline-flex',
                flex: '0 0 auto',
                alignItems: 'center',
                gap: '8px',
                py: 0,
                minWidth: 0,
                maxWidth: 'none',
                '&::before': {
                  content: '""',
                  width: '16px',
                  height: '1px',
                  flexShrink: 0,
                  bgcolor: getCompanyNavigationColor(theme),
                },
              },
              // The record name yields space to the final page selector.
              '&& [data-navigation-record-level="true"]': {
                flex: '0 1 auto',
                minWidth: '120px',
                maxWidth: '100%',
                height: 'auto',
                minHeight: '36px',
              },
              '&&&& [data-navigation-circuit-group="current-record"]': {
                width: '100%',
                flex: '1 1 auto',
                minWidth: 0,
                maxWidth: '100%',
                height: 'auto',
                whiteSpace: 'normal',
                textAlign: 'left',
                '& .MuiButton-startIcon, & .MuiButton-endIcon': {
                  flexShrink: 0,
                },
              },
              '& [data-navigation-record-name="true"]': {
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: 2,
                overflow: 'hidden',
                overflowWrap: 'anywhere',
                whiteSpace: 'normal',
                minWidth: 0,
              },
              '@media (max-width: 1200px)': {
                flexWrap: record?.kind ? 'wrap' : 'nowrap',
                '&& [data-navigation-horizontal-level="true"]': {
                  maxWidth: record?.kind ? '100%' : 'none',
                },
              },
              '& [data-navigation-horizontal-first="true"]::before': {
                display: 'none',
              },
              '& [data-compact-navigation-node="true"]': {
                whiteSpace: 'nowrap',
                maxWidth: '420px',
              },
              '&&&& [data-compact-navigation-node="true"][data-navigation-roulette-current="true"]':
                {
                  color: getCompanyNavigationColor(theme),
                  background: 'transparent',
                  '& .MuiSvgIcon-root, & .MuiButton-startIcon, & .MuiButton-endIcon':
                    {
                      color: 'inherit',
                    },
                  '&:hover': { background: 'transparent' },
                },
              '&& [data-navigation-horizontal-root-container="true"]': {
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                mt: 0,
                mb: 0,
                flex: '0 0 auto',
              },
              '& [data-navigation-history-outlet="true"]': {
                order: 99,
                flex: '0 0 auto',
                paddingTop: '0px',
              },
            })
          : { display: 'contents' }
      }
    >
      {children}
    </Box>
  );
}
