import { ActionDisplayControl } from './ActionDisplayControl';
import { NavigationModeToggle } from '../CompanyFlow/CompanyWorkspaceContextualNav';
import { GridNavigationSelector } from '../CompanyFlow/GridNavigationSelector';
import { useAuth } from 'core/contexts/AuthContext';
import { RoutesEnum } from 'core/enums/routes.enums';
import { useMainMenuNavigation } from '../CompanyFlow/hooks/useMainMenuNavigation';
import MenuIcon from '@mui/icons-material/Menu';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import STooltip from 'components/atoms/STooltip';
import { isCompanyFlowPathname } from 'core/constants/company-breadcrumb.constants';
import { useRouter } from 'next/router';

import { setInterfaceThemeOverride } from '../../../../configs/theme/interface-theme-preference';
import { useSidebarDrawer } from '../../../../core/contexts/SidebarContext';
import { HeaderBusinessGroupSelect } from './HeaderBusinessGroupSelect/HeaderBusinessGroupSelect';
import { HeaderCompanySelect } from './HeaderCompanySelect/HeaderCompanySelect';
import { HeaderWorkspaceSelect } from './HeaderWorkspaceSelect/HeaderWorkspaceSelect';
import { Location } from './Location';
import { NotificationNav } from './NotificationNav';
import { Profile } from './Profile';
import { SearchBar } from './SearchBar/SearchBar';

export function Header(): JSX.Element {
  const { pathname } = useRouter();
  const { user } = useAuth();
  const { open, isTablet } = useSidebarDrawer();
  const mainMenu = useMainMenuNavigation();
  const isCompanyFlow =
    isCompanyFlowPathname(pathname) ||
    Boolean(mainMenu.active) ||
    pathname === RoutesEnum.PROFILE;
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Stack
      direction="row"
      component="header"
      mx={isCompanyFlow ? [2, 3, 4] : [2, 4, 6]}
      px={isCompanyFlow ? [3, 4, 5] : [4, 6, 8]}
      sx={{
        flexShrink: 0,
        borderBottom: '1px solid',
        borderColor: isDark ? 'divider' : 'background.border',
        alignItems: 'center',
        height: isCompanyFlow ? '3rem' : ['3rem', '4rem', '5rem'],
        minHeight: isCompanyFlow ? '3rem' : undefined,
        backgroundColor: isDark ? 'transparent' : 'background.default',
        ...(isCompanyFlow && {
          flexWrap: 'wrap',
          height: 'auto',
          minHeight: 48,
        }),
      }}
    >
      {isTablet && (
        <IconButton
          aria-label="Open navigation"
          onClick={open}
          sx={{
            ml: '-3px',
          }}
        >
          <MenuIcon sx={{ fontSize: '1.6rem' }} />
        </IconButton>
      )}

      <Location />
      <Stack
        direction="row"
        data-header-actions="true"
        sx={{
          alignItems: 'center',
          flexShrink: 0,
          minHeight: isCompanyFlow ? 48 : undefined,
          maxWidth: '100%',
        }}
        ml="auto"
      >
        <Stack
          direction="row"
          data-header-company-selectors="true"
          sx={{ alignItems: 'center' }}
        >
          <HeaderBusinessGroupSelect />
          <HeaderCompanySelect />
          <HeaderWorkspaceSelect />
        </Stack>
        <Stack
          id="wheel-navigation-center-header"
          direction="row"
          sx={{
            alignItems: 'center',
            ...(pathname === RoutesEnum.PROFILE && {
              position: 'relative',
              '&::after': {
                content: '""',
                position: 'absolute',
                right: 0,
                top: '50%',
                transform: 'translateY(-50%)',
                width: '1px',
                height: '32px',
                bgcolor: 'gray.500',
              },
              pr: '12px',
              mr: '12px',
              minHeight: '32px',
            }),
          }}
        >
          {pathname === RoutesEnum.PROFILE && (
            <GridNavigationSelector
              id="profile-navigation-center"
              title="Central de navegação"
              triggerLabel="Central de navegação"
              captionTrigger
              navigationCenter
              presentation="node"
              favoriteUserId={user?.id}
              favoriteCatalog={mainMenu.favoriteCatalog}
              groups={mainMenu.groups}
              items={mainMenu.items}
              activeId={null}
            />
          )}
        </Stack>
        <Stack
          direction="row"
          data-header-tools="true"
          sx={
            pathname === RoutesEnum.PROFILE
              ? {
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  pr: '12px',
                  mr: '12px',
                  borderRight: '1px solid',
                  borderColor: 'gray.500',
                  height: '32px',
                  '& [data-header-notifications="true"]': {
                    display: 'contents',
                  },
                  '& button': {
                    width: '36px',
                    minWidth: '36px',
                    height: '36px',
                    margin: 0,
                    padding: 0,
                  },
                }
              : { display: 'contents' }
          }
        >
          <Stack
            direction="row"
            data-header-search="true"
            sx={{ alignItems: 'center' }}
          >
            <SearchBar />
          </Stack>
          <STooltip withWrapper title={isDark ? 'Modo claro' : 'Modo escuro'}>
            <IconButton
              aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
              onClick={() =>
                setInterfaceThemeOverride(isDark ? 'light' : 'dark')
              }
              sx={{ color: 'text.main' }}
            >
              {isDark ? (
                <LightModeOutlinedIcon sx={{ fontSize: '1.35rem' }} />
              ) : (
                <DarkModeOutlinedIcon sx={{ fontSize: '1.35rem' }} />
              )}
            </IconButton>
          </STooltip>
          <Stack id="classic-navigation-mode-toggle" direction="row">
            {pathname === RoutesEnum.PROFILE && <NavigationModeToggle />}
          </Stack>
          <ActionDisplayControl />
          <NotificationNav />
        </Stack>
        <Stack data-header-profile="true">
          <Profile showProfileData={!isTablet} compact={isCompanyFlow} />
        </Stack>
      </Stack>
    </Stack>
  );
}
