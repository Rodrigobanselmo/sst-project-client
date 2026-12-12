import { Box } from '@mui/material';
import { GridNavigationSelector } from './GridNavigationSelector';
import { NavigationCatalogueLevels } from './NavigationCatalogueLevels';
import { useAuth } from 'core/contexts/AuthContext';
import { useMainMenuNavigation } from './hooks/useMainMenuNavigation';
import { NavigationLevelLabel } from './NavigationLevelLabel';

/** All global levels share the permission-filtered Central catalogue. */
export function MainMenuPageNav() {
  const { user } = useAuth();
  const { active, items, groups, favoriteCatalog, rootLabel, levels } =
    useMainMenuNavigation();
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
        triggerLabel="Central de navegação"
        captionTrigger
        activeId={active.id}
        items={items}
        groups={groups}
      />
      {rootLabel && <NavigationLevelLabel label={rootLabel} />}
      <NavigationCatalogueLevels
        levels={levels.filter((level) => level.id !== 'profile')}
      />
    </Box>
  );
}
