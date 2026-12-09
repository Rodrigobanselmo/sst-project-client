import { Box } from '@mui/material';
import { GridNavigationSelector } from './GridNavigationSelector';
import { useAuth } from 'core/contexts/AuthContext';
import { useMainMenuNavigation } from './hooks/useMainMenuNavigation';

/** Global pages added to the main menu share one contextual entry point. */
export function MainMenuPageNav() {
  const { user } = useAuth();
  const { active, items, groups, favoriteCatalog } = useMainMenuNavigation();
  if (!active) return null;
  return (
    <Box
      component="nav"
      aria-label="Central de navegação e localização atual"
      sx={{
        px: [10, 10, 15],
        pt: 8,
        pb: 2,
        '& #main-menu-page-switcher': {
          maxWidth: '100%',
          whiteSpace: 'normal',
          textAlign: 'left',
        },
      }}
    >
      <GridNavigationSelector
        id="main-menu-page"
        navigationCenter
        favoriteUserId={user?.id}
        favoriteCatalog={favoriteCatalog}
        title="Central de navegação"
        triggerLabel={active.trail[active.trail.length - 1]}
        activeId={active.id}
        items={items}
        groups={groups}
      />
    </Box>
  );
}
