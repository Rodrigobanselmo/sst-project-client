import { alpha } from '@mui/material/styles';
import Drawer from '@mui/material/Drawer';

import { useSidebarDrawer } from '../../../../core/contexts/SidebarContext';
import { SideBarNav } from './SideBarNav';
import { FlexStyle } from './styles';

export function Sidebar(): JSX.Element {
  const { isOpen, close, isTablet } = useSidebarDrawer();
  return (
    <>
      {isTablet ? (
        <Drawer
          open={isOpen}
          onClose={close}
          ModalProps={{
            keepMounted: false,
          }}
          PaperProps={{
            sx: {
              backgroundColor: 'sidebar.background',
              backgroundImage: 'none',
              borderRight: '1px solid',
              borderColor: (theme) =>
                theme.palette.mode === 'light'
                  ? alpha(theme.palette.text.primary, 0.08)
                  : alpha(theme.palette.common.white, 0.08),
              boxShadow: (theme) =>
                theme.palette.mode === 'light'
                  ? '2px 0 4px rgba(20,25,32,0.025)'
                  : undefined,
            },
          }}
        >
          <FlexStyle is_close={!isOpen ? 1 : 0} as="aside">
            <SideBarNav />
          </FlexStyle>
        </Drawer>
      ) : (
        <FlexStyle is_close={!isOpen ? 1 : 0} as="aside">
          <SideBarNav />
        </FlexStyle>
      )}
    </>
  );
}
