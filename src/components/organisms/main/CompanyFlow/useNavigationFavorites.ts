import { useCallback, useSyncExternalStore } from 'react';
import {
  moveNavigationFavorite,
  parseNavigationFavorites,
} from './navigation-favorites.util';

const empty: string[] = [];
const cache = new Map<string, { raw: string | null; ids: string[] }>();
const eventName = 'simplesst:navigation-favorites';
const memoryOnly = new Set<string>();

function read(key: string | null): string[] {
  if (!key || typeof window === 'undefined') return empty;
  if (memoryOnly.has(key)) return cache.get(key)?.ids ?? empty;
  try {
    const raw = window.localStorage.getItem(key);
    const previous = cache.get(key);
    if (previous?.raw === raw) return previous.ids;
    const ids = parseNavigationFavorites(raw);
    cache.set(key, { raw, ids });
    return ids;
  } catch {
    return cache.get(key)?.ids ?? empty;
  }
}

export function useNavigationFavorites(userId?: number) {
  const key =
    userId == null ? null : `simplesst:navigation-favorites:v1:${userId}`;
  const subscribe = useCallback(
    (notify: () => void) => {
      const onStorage = (event: StorageEvent) => {
        if (event.key === key || event.key === null) notify();
      };
      window.addEventListener('storage', onStorage);
      window.addEventListener(eventName, notify);
      return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(eventName, notify);
      };
    },
    [key],
  );
  const snapshot = useCallback(() => read(key), [key]);
  const ids = useSyncExternalStore(subscribe, snapshot, () => empty);
  const update = (change: (current: string[]) => string[]) => {
    if (!key) return;
    const next = change(read(key));
    const raw = JSON.stringify(next);
    cache.set(key, { raw, ids: next });
    try {
      window.localStorage.setItem(key, raw);
    } catch {
      // The current page still works when browser storage is unavailable.
      memoryOnly.add(key);
    }
    window.dispatchEvent(new Event(eventName));
  };
  return {
    ids,
    enabled: key !== null,
    toggle: (id: string) =>
      update((current) =>
        current.includes(id)
          ? current.filter((value) => value !== id)
          : [...current, id],
      ),
    move: (id: string, direction: -1 | 1, visibleIds?: string[]) =>
      update((current) =>
        moveNavigationFavorite(current, id, direction, visibleIds),
      ),
  };
}
