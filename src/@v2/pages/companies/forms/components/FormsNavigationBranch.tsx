import { navigationBranchLineSx } from 'components/organisms/main/CompanyFlow/navigation-connectors';
import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { getCompanyNavigationColor } from 'components/organisms/main/CompanyFlow/navigation-colors';

export function FormsNavigationBranch({
  children,
  activeIndex = 0,
  columns = 4,
}: {
  children: ReactNode;
  activeIndex?: number;
  columns?: number;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        ml: {
          xs: '12px',
          md: `calc(${(activeIndex * 100) / columns}% + ${12 + (activeIndex * 6) / columns}px)`,
        },
        minWidth: 0,
      }}
    >
      <Box
        aria-hidden
        sx={{
          ...navigationBranchLineSx,
        }}
      />
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          mt: 6,
          pl: 6,
          borderLeft: '1px solid',
          borderColor: getCompanyNavigationColor,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
