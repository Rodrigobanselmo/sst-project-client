import { NAVIGATION_MODES_ENABLED } from 'core/constants/navigation-modes';
import { useContext } from 'react';
import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';
import { CompanyWorkspaceContextualNav } from './CompanyWorkspaceContextualNav';
import { getNavigationCategoryOptions } from './navigation-category-options';
import { Box } from '@mui/material';
import { GridNavigationSelector } from './GridNavigationSelector';
import { NavigationCatalogueLevels } from './NavigationCatalogueLevels';
import { useAuth } from 'core/contexts/AuthContext';
import { useMainMenuNavigation } from './hooks/useMainMenuNavigation';
import { NavigationLevelLabel } from './NavigationLevelLabel';

/** All global levels share the permission-filtered Central catalogue. */
export function MainMenuPageNav() {
  const { active } = useMainMenuNavigation();
  if (!active) return null;
  const localPreview = NAVIGATION_MODES_ENABLED;
  if (
    localPreview &&
    ['general', 'librariesAndCuration', 'administration'].includes(
      active.section,
    )
  )
    return (
      <Box sx={{ px: [10, 10, 15] }}>
        <CompanyWorkspaceContextualNav catalogueOnly>
          <MainMenuPageNavContent />
        </CompanyWorkspaceContextualNav>
      </Box>
    );
  return <MainMenuPageNavContent />;
}

function MainMenuPageNavContent() {
  const compact = useContext(CompactNavigationPreviewContext);
  const { user } = useAuth();
  const { active, items, groups, favoriteCatalog, rootLabel, levels } =
    useMainMenuNavigation();
  if (!active) return null;
  if (compact)
    return (
      <>
        <GridNavigationSelector
          id="global-navigation-category"
          title="Categorias da navegação"
          presentation="node"
          activeId={active.section}
          items={getNavigationCategoryOptions(items, groups, active.section)}
        />
        <NavigationCatalogueLevels
          levels={levels.filter((level) => level.id !== 'profile')}
        />
      </>
    );
  return (
    <Box
      component="nav"
      data-navigation-tree
      aria-label="Central de navegação e localização atual"
      sx={{
        px:
          NAVIGATION_MODES_ENABLED &&
          ['general', 'librariesAndCuration', 'administration'].includes(
            active.section,
          )
            ? 0
            : [10, 10, 15],
        ...(NAVIGATION_MODES_ENABLED &&
          ['general', 'librariesAndCuration', 'administration'].includes(
            active.section,
          ) && {
            '& [data-navigation-catalogue-level="true"]': { maxWidth: 'none' },
            '& [data-navigation-record-branch="true"]': {
              minWidth: 0,
            },
            '& [data-compact-navigation-layout="true"]': {
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              minWidth: 0,
            },
            '& [data-compact-navigation-node="true"]': {
              flex: '0 0 auto',
              width: 'max-content',
              minWidth: 'max-content',
              whiteSpace: 'nowrap',
              px: '16px',
            },
            '& [data-compact-navigation-node="true"] *': {
              whiteSpace: 'nowrap',
            },
          }),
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
        fitContent
        levels={levels.filter((level) => level.id !== 'profile')}
      />
    </Box>
  );
}
