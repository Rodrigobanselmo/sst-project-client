import { useCallback, useState } from 'react';

import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { IconButton, Menu, MenuItem } from '@mui/material';
import { useRouter } from 'next/router';
import { useNavigationHref } from 'core/hooks/useNavigationHref';

import { getGseAreaNavItems } from 'core/constants/gse-area-navigation.constants';

type Props = {
  companyId: string;
};

export function GseBreadcrumbSubareaMenu({ companyId }: Props): JSX.Element {
  const router = useRouter();
  const navigationHref = useNavigationHref(companyId);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const items = getGseAreaNavItems({
    companyId,
    tabWorkspaceId:
      typeof router.query.tabWorkspaceId === 'string'
        ? router.query.tabWorkspaceId
        : undefined,
  });
  const active = router.pathname.includes('/assistente-gse')
    ? 'assistant'
    : 'management';

  const handleOpen = useCallback((event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  }, []);

  const handleClose = useCallback(() => {
    setAnchorEl(null);
  }, []);

  const handleNavigate = (item: (typeof items)[number]) => {
    handleClose();
    void router.push(navigationHref(item.href));
  };

  if (!companyId || items.length === 0) return <></>;

  return (
    <>
      <IconButton
        size="small"
        aria-label="Ir para outra página de GSE"
        aria-controls={open ? 'gse-page-breadcrumb-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={handleOpen}
        sx={{
          p: 0,
          ml: -2,
          mr: -4,
          color: 'gray.500',
          '&:hover': { backgroundColor: 'grey.100' },
        }}
      >
        <NavigateNextIcon sx={{ fontSize: '20px' }} />
      </IconButton>
      <Menu
        id="gse-page-breadcrumb-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        {items.map((item) => (
          <MenuItem
            key={item.id}
            selected={active === item.id}
            onClick={() => handleNavigate(item)}
          >
            {item.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
