import { navigationBranchLineSx } from 'components/organisms/main/CompanyFlow/navigation-connectors';
import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { getCompanyNavigationColor } from 'components/organisms/main/CompanyFlow/navigation-colors';

export function RecordNavigationBranch({
  children,
  activeIndex = 0,
  columns = 4,
  compact = false,
  minContentWidth,
  horizontalOffset,
}: {
  children: ReactNode;
  activeIndex?: number;
  columns?: number;
  compact?: boolean;
  minContentWidth?: number;
  horizontalOffset?: number;
}) {
  return (
    <Box
      data-navigation-record-branch="true"
      sx={{
        display: 'flex',
        alignItems: 'center',
        ml: {
          xs: '12px',
          md:
            horizontalOffset !== undefined
              ? `${horizontalOffset + 12}px`
              : `calc(${(activeIndex * 100) / columns}% + ${12 + (activeIndex * 6) / columns}px)`,
        },
        minWidth: minContentWidth ? { xs: 0, md: minContentWidth + 40 } : 0,
      }}
    >
      <Box
        data-navigation-branch-line="true"
        aria-hidden
        sx={{
          ...navigationBranchLineSx,
          ...(compact ? { height: 18 } : {}),
        }}
      />
      <Box
        data-navigation-branch-content="true"
        sx={{
          flex: 1,
          minWidth: 0,
          mt: compact ? 1 : 6,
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
