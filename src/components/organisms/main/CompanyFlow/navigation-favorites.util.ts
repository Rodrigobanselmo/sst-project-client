/** Store stable catalogue IDs only; destinations and permissions come from the current menu. */
export function parseNavigationFavorites(raw: string | null): string[] {
  try {
    const value: unknown = JSON.parse(raw || '[]');
    return Array.isArray(value)
      ? [
          ...new Set(
            value.filter(
              (id): id is string => typeof id === 'string' && id.length > 0,
            ),
          ),
        ]
      : [];
  } catch {
    return [];
  }
}

export function moveNavigationFavorite(
  ids: string[],
  id: string,
  direction: -1 | 1,
  visibleIds: string[] = ids,
): string[] {
  const index = ids.indexOf(id);
  const visibleIndex = visibleIds.indexOf(id);
  const target = ids.indexOf(visibleIds[visibleIndex + direction]);
  if (index < 0 || visibleIndex < 0 || target < 0) return ids;
  const next = [...ids];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
