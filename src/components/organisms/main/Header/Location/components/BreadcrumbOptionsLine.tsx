import { getCompanyNavigationColor } from 'components/organisms/main/CompanyFlow/navigation-colors';
import { useEffect, useRef, useState } from 'react';
import {
  Box,
  ButtonBase,
  ClickAwayListener,
  MenuItem,
  MenuList,
  ListSubheader,
  Typography,
  Paper,
  Popper,
} from '@mui/material';
import { useRouter } from 'next/router';
import { useNavigationHref } from 'core/hooks/useNavigationHref';

export type BreadcrumbOption = {
  id?: string;
  label: string;
  href?: string;
  onClick?: () => void;
  heading?: boolean;
  depth?: number;
};
type Props = {
  id: string;
  label: string;
  items: BreadcrumbOption[];
  trigger?: 'line' | 'label';
};

export function BreadcrumbOptionsLine({
  id,
  label,
  items,
  trigger = 'line',
}: Props) {
  const router = useRouter();
  const navigationHref = useNavigationHref();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const cancelClose = () => clearTimeout(closeTimer.current);
  const close = () => {
    cancelClose();
    setAnchor(null);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setAnchor(null), 140);
  };
  useEffect(() => {
    const onOpen = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) setAnchor(null);
    };
    window.addEventListener('company-navigation-wheel-open', onOpen);
    return () => {
      clearTimeout(closeTimer.current);
      window.removeEventListener('company-navigation-wheel-open', onOpen);
    };
  }, [id]);
  return (
    <ClickAwayListener onClickAway={close}>
      <Box
        sx={{ display: 'flex', flexShrink: 0 }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') close();
        }}
      >
        <ButtonBase
          aria-label={
            trigger === 'label' ? label : `Ver todas as opções: ${label}`
          }
          aria-haspopup="menu"
          aria-expanded={Boolean(anchor)}
          aria-controls={anchor ? `${id}-options` : undefined}
          onMouseEnter={(event) => {
            cancelClose();
            window.dispatchEvent(
              new CustomEvent('company-navigation-wheel-open', { detail: id }),
            );
            setAnchor(event.currentTarget);
          }}
          onMouseLeave={scheduleClose}
          onClick={(event) => {
            cancelClose();
            setAnchor(event.currentTarget);
          }}
          sx={{
            width: trigger === 'label' ? 'auto' : { xs: 32, sm: 40 },
            minWidth: 0,
            height: { xs: 44, sm: 30 },
            borderRadius: '6px',
            '&:hover, &.Mui-focusVisible': { bgcolor: 'action.hover' },
            '&.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: getCompanyNavigationColor,
            },
          }}
        >
          {trigger === 'label' ? (
            <Typography
              component="span"
              sx={{
                fontSize: { xs: 12, sm: 13 },
                fontWeight: 500,
                color: getCompanyNavigationColor,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {label}
            </Typography>
          ) : (
            <Box
              aria-hidden
              sx={{
                width: 20,
                height: '1px',
                opacity: (theme) =>
                  anchor ? 0.85 : theme.palette.mode === 'light' ? 0.55 : 0.4,
                bgcolor: getCompanyNavigationColor,
                position: 'relative',
                '&::before, &::after': {
                  content: '""',
                  position: 'absolute',
                  height: 5,
                  width: '1px',
                  top: -2,
                  bgcolor: getCompanyNavigationColor,
                },
                '&::before': { left: 0 },
                '&::after': { right: 0 },
              }}
            />
          )}
        </ButtonBase>
        <Popper
          open={Boolean(anchor)}
          anchorEl={anchor}
          placement="bottom-start"
          sx={{ zIndex: 1400 }}
          modifiers={[{ name: 'offset', options: { offset: [0, 2] } }]}
        >
          <Paper
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
            elevation={8}
            sx={{
              borderRadius: '10px',
              border: '1px solid',
              borderColor: 'divider',
              minWidth: 200,
              maxWidth: 'min(360px, calc(100vw - 24px))',
              overflow: 'hidden',
            }}
          >
            <MenuList
              id={`${id}-options`}
              aria-label={`Opções de ${label}`}
              sx={{
                py: 2,
                maxHeight: 'calc(100vh - 110px)',
                overflowY: 'auto',
              }}
            >
              {items.map((item, index) =>
                item.heading ? (
                  <ListSubheader
                    key={item.id ?? `${item.label}-${index}`}
                    disableSticky
                    sx={{
                      fontWeight: 700,
                      color: 'text.primary',
                      bgcolor: 'background.paper',
                      lineHeight: 1.5,
                      pt: index ? 5 : 3,
                      pb: 2,
                      pl: 6 + (item.depth ?? 0) * 6,
                      whiteSpace: 'normal',
                    }}
                  >
                    {item.label}
                  </ListSubheader>
                ) : (
                  <MenuItem
                    key={item.id ?? item.href ?? `${item.label}-${index}`}
                    selected={item.label === label}
                    onClick={() => {
                      close();
                      if (item.href)
                        void router.push(navigationHref(item.href));
                      else item.onClick?.();
                    }}
                    sx={{
                      fontSize: 13,
                      minHeight: 34,
                      pl: 6 + (item.depth ?? 0) * 6,
                      pr: 6,
                      whiteSpace: 'normal',
                      color: 'text.primary',
                      '&.Mui-selected': { color: getCompanyNavigationColor },
                    }}
                  >
                    {item.label}
                  </MenuItem>
                ),
              )}
            </MenuList>
          </Paper>
        </Popper>
      </Box>
    </ClickAwayListener>
  );
}
