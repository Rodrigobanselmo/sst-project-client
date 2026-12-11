export type NavigationLayout = {
  revision: number;
  blocks: string[];
  blockColumns?: { id: string; items: string[] }[];
  groups: { id: string; items: string[] }[];
};

/** Unknown/hidden IDs survive saves; only currently permitted items are rendered. */
export function orderNavigation<T>(
  items: readonly T[],
  ids: readonly string[],
  key: (item: T) => string,
): T[] {
  const rank = new Map(ids.map((id, index) => [id, index]));
  return [...items].sort(
    (a, b) =>
      (rank.get(key(a)) ?? ids.length) - (rank.get(key(b)) ?? ids.length),
  );
}

export function moveNavigation(
  ids: readonly string[],
  visible: readonly string[],
  source: string,
  target: string,
) {
  if (
    source === target ||
    !visible.includes(source) ||
    !visible.includes(target)
  )
    return [...ids];
  const complete = [...ids, ...visible.filter((id) => !ids.includes(id))];
  const targetIndex = complete.indexOf(target);
  const next = complete.filter((id) => id !== source);
  next.splice(targetIndex, 0, source);
  return next;
}

export function navigationGroupKey(
  groups: readonly { id: string; label: string; parentId?: string }[],
  id: string,
) {
  const trail: string[] = [];
  const visited = new Set<string>();
  let current = groups.find((group) => group.id === id);
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    trail.unshift(current.parentId ? current.label : current.id);
    current = groups.find((group) => group.id === current?.parentId);
  }
  return JSON.stringify(trail);
}

/** Four persistent columns; hidden blocks keep their positions across permissions. */
export function navigationColumns(
  layout: NavigationLayout | undefined,
  visible: string[],
) {
  const columns = Array.from({ length: 4 }, (_, index) => ({
    id: `column-${index + 1}`,
    items: [
      ...(layout?.blockColumns?.find(
        (column) => column.id === `column-${index + 1}`,
      )?.items ?? []),
    ],
  }));
  const assigned = new Set(columns.flatMap((column) => column.items));
  const ordered = [
    ...(layout?.blocks ?? []),
    ...visible.filter((id) => !layout?.blocks.includes(id)),
  ];
  ordered.forEach((id, index) => {
    if (!assigned.has(id)) {
      columns[index % 4].items.push(id);
      assigned.add(id);
    }
  });
  return columns;
}

export function placeNavigationBlock(
  columns: { id: string; items: string[] }[],
  source: string,
  columnId: string,
  before: string | null,
) {
  if (before === source || !columns.some((column) => column.id === columnId))
    return columns;
  const next = columns.map((column) => ({
    ...column,
    items: column.items.filter((id) => id !== source),
  }));
  const target = next.find((column) => column.id === columnId)!;
  const index = before ? target.items.indexOf(before) : -1;
  target.items.splice(index < 0 ? target.items.length : index, 0, source);
  return next;
}
