import { useCallback, useState } from 'react';

import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { IconButton, Menu, MenuItem } from '@mui/material';
import { useRouter } from 'next/router';

import {
  COMPANY_SST_PATHNAME,
  COMPANY_SST_STAGE,
  parseCharacterizationActiveTab,
} from 'core/constants/characterization-navigation.constants';
import { RISK_AREA_NAV_ITEMS } from 'core/constants/risk-area-navigation.constants';

type Props = {
  companyId: string;
};

export function RiskBreadcrumbSubareaMenu({ companyId }: Props): JSX.Element {
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const items = RISK_AREA_NAV_ITEMS;
  const active = parseCharacterizationActiveTab(router.query.active);

  const handleOpen = useCallback((event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  }, []);

  const handleClose = useCallback(() => {
    setAnchorEl(null);
  }, []);

  const handleNavigate = useCallback(
    (item: (typeof RISK_AREA_NAV_ITEMS)[number]) => {
      handleClose();
      void router.push(
        {
          pathname: COMPANY_SST_PATHNAME,
          query: {
            ...router.query,
            companyId,
            stage: COMPANY_SST_STAGE,
            active: String(item.value),
          },
        },
        undefined,
        { shallow: true },
      );
    },
    [companyId, handleClose, router],
  );

  if (!companyId || items.length === 0) return <></>;

  return (
    <>
      <IconButton
        size="small"
        aria-label="Ir para outra página de Riscos"
        aria-controls={open ? 'risk-page-breadcrumb-menu' : undefined}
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
        id="risk-page-breadcrumb-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        {items.map((item) => (
          <MenuItem
            key={item.value}
            selected={active === item.value}
            onClick={() => handleNavigate(item)}
          >
            {item.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
