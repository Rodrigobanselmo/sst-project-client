export type NavigationGroup = {
  id: string;
  label: string;
  parentId?: string;
  href?: string;
};
export type NavigationDestination = {
  id: string;
  label: string;
  href: string;
  group?: string;
};

/** Resolve ancestors by identity; labels can repeat in different branches. */
export function getNavigationAncestors(
  groupId: string | undefined,
  groups: readonly NavigationGroup[],
) {
  const ancestors: NavigationGroup[] = [];
  const visited = new Set<string>();
  let group = groups.find((candidate) => candidate.id === groupId);
  while (group && !visited.has(group.id)) {
    visited.add(group.id);
    ancestors.unshift(group);
    group = groups.find((candidate) => candidate.id === group!.parentId);
  }
  return ancestors;
}

export function getNavigationLevels<T extends NavigationDestination>(
  activeId: string,
  items: readonly T[],
  groups: readonly NavigationGroup[],
) {
  const active = items.find((item) => item.id === activeId);
  if (!active) return [];
  const ancestors = getNavigationAncestors(active.group, groups);
  return ancestors.map((group, index) => {
    const children = items.filter((item) => item.group === group.id);
    const childGroups = groups.filter((child) => child.parentId === group.id);
    for (const child of childGroups) {
      if (children.some((item) => item.id === child.id)) continue;
      const firstDestination = items.find((item) =>
        getNavigationAncestors(item.group, groups).some(
          (ancestor) => ancestor.id === child.id,
        ),
      );
      if (firstDestination)
        children.push({
          ...firstDestination,
          id: child.id,
          label: child.label,
          group: group.id,
        });
    }
    return {
      id: group.id,
      label: group.label,
      href: group.href,
      activeId: ancestors[index + 1]?.id ?? active.id,
      items: children.map((item) => ({ ...item, group: undefined })),
    };
  });
}

export type NavigationBreadcrumbSegment = {
  name: string;
  value: string;
  action?: () => string | void;
  onDropSelect?: () => void;
  navigationParentTrail?: string[];
};

/** Replace catalogue ancestors only; retain record, tab and query-specific detail. */
export function alignCompanyBreadcrumbs(
  segments: readonly NavigationBreadcrumbSegment[],
  companyId: string,
  destination:
    | {
        section: string;
        trail: readonly string[];
        href: string;
        navigationHref?: string;
      }
    | undefined,
  levels: ReturnType<typeof getNavigationLevels>,
) {
  if (!destination) return [...segments];
  const companyIndex = segments.findIndex(
    (segment) => segment.value === companyId,
  );
  if (companyIndex < 0) return [...segments];
  const trail = destination.trail;
  const leaf = trail[trail.length - 1];
  const path = destination.href.split('?')[0];
  const tail = segments.slice(companyIndex + 1);
  let anchor = tail.findIndex((segment) => segment.name === leaf);
  if (anchor < 0) {
    for (let index = 0; index < tail.length; index++) {
      const href = tail[index].action?.();
      if (
        (href && `/${href.replace(/^\//, '')}`.split('?')[0] === path) ||
        tail[index].value === path.split('/').pop()
      )
        anchor = index;
    }
  }
  if (anchor < 0) {
    if (destination.section !== 'companyManagement') return [...segments];
    return [
      ...segments.slice(0, companyIndex + 1),
      {
        name: trail[0],
        value: `catalogue-0-${trail[0]}`,
        navigationParentTrail: [],
      },
      ...tail,
    ];
  }
  const prefix = tail.slice(0, anchor + 1);
  const canonical = trail.map((name, index) => {
    const existing = prefix.find((segment) => segment.name === name);
    const href =
      index === trail.length - 1
        ? (destination.navigationHref ?? destination.href)
        : levels.find((level) => level.label === name)?.href;
    return {
      ...existing,
      name,
      value: existing?.value ?? `catalogue-${index}-${name}`,
      ...(!existing?.action && href ? { action: () => href } : {}),
      navigationParentTrail: destination.trail.slice(0, index),
    };
  });
  return [
    ...segments.slice(0, companyIndex + 1),
    ...canonical,
    ...tail.slice(anchor + 1),
  ];
}
