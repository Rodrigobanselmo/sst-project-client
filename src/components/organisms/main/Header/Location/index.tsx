import { RoutesEnum } from 'core/enums/routes.enums';
import { useMainMenuNavigation } from '../../CompanyFlow/hooks/useMainMenuNavigation';
import { MainMenuBreadcrumb } from './components/MainMenuBreadcrumb';
import { GroupedBreadcrumbArea } from './components/GroupedBreadcrumbArea';
import { getCompanyNavigationColor } from 'components/organisms/main/CompanyFlow/navigation-colors';
import { useTheme } from '@mui/material/styles';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import {
  BreadcrumbWheel,
  BreadcrumbWheelGroup,
} from './components/BreadcrumbWheel';
import { GseBreadcrumbSubareaMenu } from './components/GseBreadcrumbSubareaMenu';
import { RiskBreadcrumbSubareaMenu } from './components/RiskBreadcrumbSubareaMenu';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { isCompanyFlowPathname } from 'core/constants/company-breadcrumb.constants';
import { useSidebarDrawer } from 'core/contexts/SidebarContext';
import NextLink from 'next/link';
import { useRouter } from 'next/router';

import { CharacterizationBreadcrumbSubareaMenu } from './components/CharacterizationBreadcrumbSubareaMenu';
import { CompanyBreadcrumbAreaMenu } from './components/CompanyBreadcrumbAreaMenu';
import { DocumentsBreadcrumbSubareaMenu } from './components/DocumentsBreadcrumbSubareaMenu';
import { FormsBreadcrumbSubareaMenu } from './components/FormsBreadcrumbSubareaMenu';
import { useLocation } from './hooks/useLocation';

export function Location(): JSX.Element {
  const { pathname } = useRouter();
  const mainMenu = useMainMenuNavigation();
  const theme = useTheme();
  const navigationColor = getCompanyNavigationColor(theme);
  const { isTablet } = useSidebarDrawer();
  const isCompanyFlow = isCompanyFlowPathname(pathname);
  const {
    getRoutePath,
    routes,
    companyBreadcrumbIndex,
    showCompanyAreaMenu,
    characterizationBreadcrumbIndex,
    showCharacterizationSubareaMenu,
    formsBreadcrumbIndex,
    showFormsSubareaMenu,
    documentsBreadcrumbIndex,
    showDocumentsSubareaMenu,
    companyId,
  } = useLocation(mainMenu);

  if (pathname === RoutesEnum.PROFILE) {
    return (
      <MainMenuBreadcrumb trail={['Perfil']} companyId={mainMenu.companyId} />
    );
  }

  if (mainMenu.active) {
    return (
      <MainMenuBreadcrumb
        trail={mainMenu.active.trail}
        companyId={mainMenu.companyId}
      />
    );
  }

  if (
    (isTablet && !isCompanyFlow) ||
    (isCompanyFlow && !routes.some((r) => r.name))
  ) {
    return <Box />;
  }

  const lastVisibleIndex = routes.reduce(
    (last, route, index) =>
      route.name &&
      route.name !== 'Início da empresa' &&
      !/^\[.*\]$/.test(route.name)
        ? index
        : last,
    -1,
  );

  return (
    <Box
      data-header-breadcrumb-container="true"
      sx={{
        display: 'flex',
        alignItems: 'center',
        minWidth: isTablet ? 0 : isCompanyFlow ? 'min(400px, 100%)' : 0,
        minHeight: isCompanyFlow ? 48 : undefined,
        flex: isTablet ? '1 1 100%' : 1,
        order: isTablet ? 2 : undefined,
        width: isTablet ? '100%' : undefined,
      }}
    >
      <Breadcrumbs
        aria-label="breadcrumb"
        maxItems={8}
        itemsBeforeCollapse={2}
        itemsAfterCollapse={1}
        sx={{
          width: '100%',
          '& .MuiBreadcrumbs-ol': {
            flexWrap: isTablet ? 'wrap' : 'nowrap',
            minWidth: 0,
          },
          '& .MuiBreadcrumbs-li': {
            minWidth: 0,
            flex: '0 1 auto',
            maxWidth: '100%',
            overflow: 'hidden',
          },
          '& .MuiBreadcrumbs-li a': {
            display: 'block',
            minWidth: 0,
            maxWidth: '100%',
            overflow: 'hidden',
          },
          '& .MuiBreadcrumbs-li:first-of-type': {
            maxWidth: 'clamp(100px, 13vw, 230px)',
            flexShrink: 2,
          },
          ...(companyBreadcrumbIndex >= 0 && {
            '& .MuiBreadcrumbs-separator': { display: 'none' },
            '& .MuiBreadcrumbs-li [data-breadcrumb-emphasis="context"], & .MuiBreadcrumbs-li [data-breadcrumb-emphasis="context"] .MuiLink-root, & .MuiBreadcrumbs-li [data-breadcrumb-emphasis="context"] .MuiTypography-root':
              {
                color: 'text.primary',
                fontWeight: 500,
              },
            '& .MuiBreadcrumbs-li [data-breadcrumb-emphasis="active"], & .MuiBreadcrumbs-li [data-breadcrumb-emphasis="active"] .MuiLink-root, & .MuiBreadcrumbs-li [data-breadcrumb-emphasis="active"] .MuiTypography-root':
              {
                color: navigationColor,
                fontWeight: 700,
              },
          }),
        }}
        separator={false}
      >
        {routes.map((route, index) => {
          if (!route.name || route.name === 'Início da empresa') return null;
          if (
            route.name.substring(0, 1) == '[' &&
            route.name.substring(route.name.length - 1) == ']'
          )
            return null;

          const prevIndex = routes
            .slice(0, index)
            .reduce(
              (previous, segment, segmentIndex) =>
                segment.name &&
                segment.name !== 'Início da empresa' &&
                !/^\[.*\]$/.test(segment.name)
                  ? segmentIndex
                  : previous,
              -1,
            );
          const wheelGroup: BreadcrumbWheelGroup | null =
            showCompanyAreaMenu && prevIndex === companyBreadcrumbIndex
              ? 'area'
              : showCharacterizationSubareaMenu &&
                  prevIndex === characterizationBreadcrumbIndex
                ? 'section'
                : route.value.startsWith('company-settings-page-')
                  ? 'company-settings'
                  : route.value.startsWith('esocial-event-')
                    ? 'esocial-event'
                    : route.value.startsWith('esocial-page-')
                      ? 'esocial'
                      : route.value.startsWith('absenteeism-page-')
                        ? 'absenteeism'
                        : route.value.startsWith('gse-page-')
                          ? 'gse'
                          : route.value === 'chemical-products-view'
                            ? 'chemical-products'
                            : route.value === 'risk-linkage-view'
                              ? 'risk-linkage'
                              : route.value.startsWith('risk-view-')
                                ? 'risk-view'
                                : route.value === 'risk-family'
                                  ? 'risk-family'
                                  : route.value.startsWith('risk-page-')
                                    ? 'risk'
                                    : showDocumentsSubareaMenu &&
                                        prevIndex === documentsBreadcrumbIndex
                                      ? 'documents'
                                      : showFormsSubareaMenu &&
                                          prevIndex === formsBreadcrumbIndex
                                        ? 'forms'
                                        : null;
          const separator =
            index > 0 ? (
              showCompanyAreaMenu && prevIndex === companyBreadcrumbIndex ? (
                <CompanyBreadcrumbAreaMenu
                  key={`company-area-menu-${index}`}
                  companyId={companyId}
                />
              ) : showCharacterizationSubareaMenu &&
                prevIndex === characterizationBreadcrumbIndex ? (
                <CharacterizationBreadcrumbSubareaMenu
                  key={`characterization-subarea-menu-${index}`}
                  companyId={companyId}
                />
              ) : route.value.startsWith('gse-page-') ? (
                <GseBreadcrumbSubareaMenu companyId={companyId} />
              ) : route.value.startsWith('risk-page-') ? (
                <RiskBreadcrumbSubareaMenu companyId={companyId} />
              ) : showDocumentsSubareaMenu &&
                prevIndex === documentsBreadcrumbIndex ? (
                <DocumentsBreadcrumbSubareaMenu
                  key={`documents-subarea-menu-${index}`}
                  companyId={companyId}
                />
              ) : showFormsSubareaMenu && prevIndex === formsBreadcrumbIndex ? (
                <FormsBreadcrumbSubareaMenu
                  key={`forms-subarea-menu-${index}`}
                  companyId={companyId}
                />
              ) : (
                <NavigateNextIcon
                  key={`breadcrumb-sep-${index}`}
                  sx={{
                    color: 'inherit',
                    opacity: 0.72,
                    ml: -2,
                    mr: -4,
                    fontSize: '20px',
                  }}
                />
              )
            ) : null;

          const label = route.name;
          const isClickable = Boolean(route.action);
          const isCompanyWorkspace = companyBreadcrumbIndex >= 0;
          const isActiveNav = isCompanyWorkspace && index === lastVisibleIndex;
          const itemColor = isCompanyWorkspace
            ? isActiveNav
              ? navigationColor
              : 'text.primary'
            : 'inherit';
          const itemWeight = isCompanyWorkspace && isActiveNav ? 700 : 500;

          return (
            <SFlex
              align="center"
              sx={{ minWidth: 0, maxWidth: '100%' }}
              gap={companyBreadcrumbIndex >= 0 ? 0 : 1}
              key={`${route.value}-${index}`}
              data-breadcrumb-emphasis={
                isCompanyWorkspace
                  ? isActiveNav
                    ? 'active'
                    : 'context'
                  : undefined
              }
            >
              {isCompanyWorkspace ? (
                index > companyBreadcrumbIndex ? (
                  route.navigationParentTrail ? (
                    <GroupedBreadcrumbArea
                      companyId={companyId}
                      label={route.name}
                      presentation="line"
                      parentTrail={route.navigationParentTrail}
                    />
                  ) : wheelGroup ? (
                    <BreadcrumbWheel
                      companyId={companyId}
                      group={wheelGroup}
                      label={route.name}
                      href={'/' + getRoutePath(route, index)}
                      presentation="line"
                    />
                  ) : (
                    <Box
                      aria-hidden
                      sx={{
                        width: 20,
                        height: '1px',
                        mx: '10px',
                        opacity: theme.palette.mode === 'light' ? 0.55 : 0.4,
                        bgcolor: navigationColor,
                        flexShrink: 0,
                        position: 'relative',
                        '&::before, &::after': {
                          content: '""',
                          position: 'absolute',
                          height: 5,
                          width: '1px',
                          top: -2,
                          bgcolor: navigationColor,
                        },
                        '&::before': { left: 0 },
                        '&::after': { right: 0 },
                      }}
                    />
                  )
                ) : null
              ) : (
                separator
              )}
              {isCompanyWorkspace && index === companyBreadcrumbIndex ? (
                <NextLink href={'/' + getRoutePath(route, index)} passHref>
                  <Link
                    aria-label="Início da empresa"
                    title="Início da empresa"
                    sx={{
                      display: 'inline-flex !important',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 26,
                      height: { xs: 44, sm: 30 },
                      flexShrink: 0,
                      color: 'text.primary',
                      borderRadius: '6px',
                      '&:hover': {
                        color: navigationColor,
                        bgcolor: 'action.hover',
                      },
                      '&:focus-visible': {
                        outline: '2px solid',
                        outlineColor: navigationColor,
                      },
                    }}
                  >
                    <HomeOutlined
                      sx={{
                        fontSize: 22,
                        '& path': {
                          fill: (theme) =>
                            `${isActiveNav ? getCompanyNavigationColor(theme) : theme.palette.text.primary} !important`,
                        },
                      }}
                    />
                  </Link>
                </NextLink>
              ) : isClickable ? (
                <NextLink href={'/' + getRoutePath(route, index)} passHref>
                  <Link
                    underline="hover"
                    title={route.name}
                    sx={{ color: 'inherit' }}
                  >
                    <SText
                      sx={{
                        textTransform: 'none',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      fontSize="0.825rem"
                      fontWeight={itemWeight}
                      color={itemColor}
                    >
                      {label}
                    </SText>
                  </Link>
                </NextLink>
              ) : (
                <SText
                  sx={{
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  fontSize="0.825rem"
                  fontWeight={itemWeight}
                  color={itemColor}
                >
                  {label}
                </SText>
              )}
            </SFlex>
          );
        })}
      </Breadcrumbs>
    </Box>
  );
}
