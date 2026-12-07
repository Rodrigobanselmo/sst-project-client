import { useSidebarDrawer } from 'core/contexts/SidebarContext';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import { Box, Link, Typography } from '@mui/material';
import NextLink from 'next/link';
import { getCompanyNavigationColor } from '../../../CompanyFlow/navigation-colors';
import { GroupedBreadcrumbArea } from './GroupedBreadcrumbArea';

export function MainMenuBreadcrumb({
  trail,
  companyId,
}: {
  trail: string[];
  companyId: string;
}) {
  const { isTablet } = useSidebarDrawer();
  return (
    <Box
      component="nav"
      aria-label="breadcrumb"
      sx={{
        display: 'flex',
        alignItems: 'center',
        minWidth: 0,
        flex: isTablet ? '1 1 100%' : 1,
        order: isTablet ? 2 : undefined,
        width: isTablet ? '100%' : undefined,
        flexWrap: 'wrap',
        py: 3,
        gap: 3,
      }}
    >
      <NextLink href="/dashboard" passHref>
        <Link
          aria-label="Home"
          title="Home"
          sx={{
            display: 'inline-flex',
            color: 'text.primary',
            borderRadius: '50%',
            p: 2,
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          <HomeOutlined sx={{ fontSize: 22 }} />
        </Link>
      </NextLink>
      {trail.map((label, index) => (
        <Box
          key={`${index}-${label}`}
          sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}
        >
          <Box
            aria-hidden
            sx={{
              width: 20,
              height: '1px',
              mx: 3,
              bgcolor: (theme) => getCompanyNavigationColor(theme),
              opacity: 0.5,
              flexShrink: 0,
              position: 'relative',
              '&::before, &::after': {
                content: '""',
                position: 'absolute',
                height: 5,
                width: '1px',
                top: -2,
                bgcolor: (theme) => getCompanyNavigationColor(theme),
              },
              '&::before': { left: 0 },
              '&::after': { right: 0 },
            }}
          />
          {index === trail.length - 1 ? (
            <Box
              sx={{
                color: (theme) => getCompanyNavigationColor(theme),
                fontWeight: 700,
                minWidth: 0,
              }}
            >
              <GroupedBreadcrumbArea
                companyId={companyId}
                label={label}
                presentation="wheel"
              />
            </Box>
          ) : (
            <Typography
              sx={{
                color: 'text.primary',
                fontSize: '0.825rem',
                fontWeight: 500,
              }}
            >
              {label}
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}
