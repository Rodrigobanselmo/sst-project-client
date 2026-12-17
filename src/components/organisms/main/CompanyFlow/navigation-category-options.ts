import type { GridNavigationItem } from './GridNavigationSelector';
import {
  getNavigationAncestors,
  NavigationGroup,
} from './navigation-hierarchy';

const categoryOrder = [
  'companyManagement',
  'technicalRegistrations',
  'librariesAndCuration',
  'administration',
  'general',
];

/** Root destinations come exclusively from the already permission-filtered catalogue. */
export function getNavigationCategoryOptions(
  items: GridNavigationItem[],
  groups: NavigationGroup[],
  currentSection?: string,
): GridNavigationItem[] {
  return categoryOrder.flatMap((id) => {
    const category = groups.find((group) => group.id === id && !group.parentId);
    if (!category) return [];
    const descendants = items.filter((item) =>
      getNavigationAncestors(item.group, groups).some(
        (ancestor) => ancestor.id === id,
      ),
    );
    const landing =
      descendants.find((item) => item.href !== '#' && !item.onClick) ??
      descendants[0];
    if (!landing) return [];
    return [
      {
        ...landing,
        id,
        label: category.label,
        href: category.href ?? landing.href,
        group: undefined,
        // Confirming the current root should preserve the open record/page.
        onClick: id === currentSection ? () => undefined : landing.onClick,
      },
    ];
  });
}
