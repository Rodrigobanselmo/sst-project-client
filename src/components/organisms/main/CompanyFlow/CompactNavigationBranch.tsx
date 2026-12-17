import { ReactNode } from 'react';
import NextLink from 'next/link';
import { Box, ButtonBase, Popover } from '@mui/material';
import { useNavigationHref } from 'core/hooks/useNavigationHref';
import type { GridNavigationItem } from './GridNavigationSelector';
import { navigationBracketPreviewSx } from './navigation-bracket-preview.styles';
import { getCompanyNavigationColor } from './navigation-colors';

/** The original selector destinations, presented as a downward branch instead of a card dialog. */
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
}) {
  const navigationHref = useNavigationHref();
  return (
    <Popover
      open={Boolean(anchor)}
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      marginThreshold={12}
      BackdropProps={{ invisible: true }}
      PaperProps={{
        id: `${id}-panel`,
        role: 'dialog',
        'aria-label': title,
        sx: {
          background: 'transparent',
          boxShadow: 'none',
          border: 0,
          borderRadius: 0,
          overflow: 'visible',
          mt: 0,
          maxWidth: 'calc(100vw - 24px)',
        },
      }}
    >
      <Box
        data-compact-navigation-branch="true"
        sx={navigationBracketPreviewSx}
      >
        {header}
        <Box
          onScroll={(event) => {
            const list = event.currentTarget;
            if (list.scrollHeight - list.scrollTop - list.clientHeight < 40)
              onScrollEnd?.();
          }}
          component="ul"
          aria-label={title}
          sx={{
            listStyle: 'none',
            m: 0,
            p: 0,
            pt: '8px',
            pr: '4px',
            maxHeight: 'min(360px, 55vh)',
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            scrollbarWidth: 'thin',
            width: 'max-content',
            maxWidth: 'min(340px, calc(100vw - 24px))',
            bgcolor: 'background.default',
          }}
        >
          {items.map((item, index) => {
            const Icon = item.icon;
            const selected = item.id === activeId;
            return (
              <Box
                component="li"
                key={item.id}
                sx={{
                  position: 'relative',
                  pl: '20px',
                  pb: index === items.length - 1 ? 0 : '8px',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    left: 0,
                    top: index === 0 ? '-8px' : 0,
                    width: '16px',
                    height: index === 0 ? '24px' : '16px',
                    borderLeft: '1px solid',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                  },
                  '&::after':
                    index < items.length - 1
                      ? {
                          content: '""',
                          position: 'absolute',
                          left: 0,
                          top: '16px',
                          bottom: 0,
                          borderLeft: '1px solid',
                          borderColor: 'divider',
                        }
                      : {},
                }}
              >
                <ButtonBase
                  component={item.onClick ? 'button' : NextLink}
                  href={item.onClick ? undefined : navigationHref(item.href)}
                  shallow={item.shallow}
                  onClick={(event) => {
                    onClose();
                    if (item.onClick) {
                      event.preventDefault();
                      item.onClick();
                    }
                  }}
                  data-compact-navigation-node="true"
                  data-nav-active={selected ? 'true' : 'false'}
                  aria-current={selected ? 'page' : undefined}
                  title={item.description}
                  sx={{
                    width: '100%',
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    color: selected
                      ? getCompanyNavigationColor
                      : 'text.primary',
                  }}
                >
                  {Icon && <Icon sx={{ flexShrink: 0 }} />}
                  <Box component="span">{item.label}</Box>
                </ButtonBase>
              </Box>
            );
          })}
        </Box>
        {footer}
      </Box>
    </Popover>
  );
}
