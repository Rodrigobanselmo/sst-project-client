import { ReactNode } from 'react';
import { Box } from '@mui/material';
import { getCompanyNavigationColor } from './navigation-colors';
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
  return (
    <Box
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
              // Five 30px rows plus 4px of clearance at each end.
              pt: '63px',
              pb: '63px',
              ...{
                transition: 'padding-bottom 180ms ease',
                '&:has([data-navigation-expanded-rows="4"][aria-expanded="true"])':
                  { pb: '63px' },
                '&:has([data-navigation-expanded-rows="5"][aria-expanded="true"])':
                  { pb: '63px' },
                '&:has([data-navigation-expanded-rows="6"][aria-expanded="true"])':
                  { pb: '93px' },
                '&:has([data-navigation-expanded-rows="7"][aria-expanded="true"])':
                  { pb: '123px' },
                '&:has([data-navigation-expanded-rows="8"][aria-expanded="true"])':
                  { pb: '153px' },
                '&:has([data-navigation-expanded-rows="9"][aria-expanded="true"])':
                  { pb: '183px' },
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
                height: '32px',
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
              '& [data-navigation-horizontal-first="true"]::before': {
                display: 'none',
              },
              '& [data-compact-navigation-node="true"]': {
                whiteSpace: 'nowrap',
                maxWidth: '420px',
              },
              '&& [data-navigation-horizontal-root-container="true"]': {
                height: '32px',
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
