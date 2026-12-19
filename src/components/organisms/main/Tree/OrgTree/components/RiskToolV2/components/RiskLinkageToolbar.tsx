import type { ReactNode } from 'react';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SSearchActionBar } from 'components/atoms/SSearchActionBar';

/** Keep the optical edges stationary while long desktop command groups scroll. */
export function RiskLinkageToolbar({
  search,
  children,
}: {
  search?: ReactNode;
  children: ReactNode;
}) {
  return (
    <SToolbarBar sx={{ width: '100%', minWidth: 0, flexShrink: 0 }}>
      <SSearchActionBar
        search={search}
        sx={{
          width: '100%',
          minWidth: 0,
          flexWrap: { xs: 'wrap', md: 'nowrap' },
          overflowX: { xs: 'visible', md: 'auto' },
          '& [data-search-toolbar-actions]': {
            flexWrap: { xs: 'wrap', md: 'nowrap' },
            flexShrink: { md: 0 },
            maxWidth: { xs: '100%', md: 'none' },
          },
          '& button': { flexShrink: 0, whiteSpace: 'nowrap' },
        }}
      >
        {children}
      </SSearchActionBar>
    </SToolbarBar>
  );
}
