import { useSyncExternalStore } from 'react';
export type ExceptionState = {
  pageKey: string;
  ids: string[];
  draft: string[];
  revision: number;
  editing: boolean;
  ready: boolean;
};
const initial: ExceptionState = {
  pageKey: '',
  ids: [],
  draft: [],
  revision: 0,
  editing: false,
  ready: false,
};
let state = initial;
export function getExceptionState() {
  return state;
}
const listeners = new Set<() => void>();
export function setExceptionState(update: Partial<ExceptionState>) {
  state = { ...state, ...update };
  listeners.forEach((notify) => notify());
}
export function useExceptionState() {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
    () => state,
    () => initial,
  );
}
export function toggleException(id: string) {
  if (state.editing)
    setExceptionState({
      draft: state.draft.includes(id)
        ? state.draft.filter((value) => value !== id)
        : [...state.draft, id],
    });
}
export function actionDisplayId(label: string) {
  return label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}
export function actionExceptionAttributes(
  id: string | undefined,
  value: ExceptionState,
) {
  return id
    ? {
        'data-action-display-id': id,
        'data-action-exception-selected': value.editing
          ? String(value.draft.includes(id))
          : undefined,
      }
    : {};
}
export function actionDisplayPageKey(
  pathname: string,
  query: Record<string, unknown>,
) {
  const entries = ['formPage', 'active', 'tab', 'prioritizationView'].flatMap(
    (key) =>
      typeof query[key] === 'string' &&
      /^[A-Za-z0-9_-]+$/.test(query[key] as string)
        ? [[key, query[key]]]
        : [],
  );
  return (
    pathname +
    (entries.length
      ? '?' + entries.map(([key, value]) => `${key}=${value}`).join('&')
      : '')
  );
}
