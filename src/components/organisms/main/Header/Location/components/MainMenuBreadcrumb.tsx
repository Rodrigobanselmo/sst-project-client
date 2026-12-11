import { useSidebarDrawer } from 'core/contexts/SidebarContext';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import { Box, Link, Typography } from '@mui/material';
import NextLink from 'next/link';
import { getCompanyNavigationColor } from '../../../CompanyFlow/navigation-colors';
import { GroupedBreadcrumbArea } from './GroupedBreadcrumbArea';
import { useNavigationHref } from 'core/hooks/useNavigationHref';

export function MainMenuBreadcrumb({
  trail,
  companyId,
}: {
  trail: string[];
  companyId: string;
}) {
  const { isTablet } = useSidebarDrawer();
  const navigationHref = useNavigationHref(companyId);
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
      <NextLink href={navigationHref('/dashboard')} passHref>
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
          <GroupedBreadcrumbArea
            companyId={companyId}
            label={label}
            presentation="line"
            parentTrail={trail.slice(0, index)}
          />
          <Typography
            component="span"
            sx={{
              color:
                index === trail.length - 1
                  ? (theme) => getCompanyNavigationColor(theme)
                  : 'text.primary',
              fontSize: '0.825rem',
              fontWeight: index === trail.length - 1 ? 700 : 500,
            }}
          >
            {label}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
