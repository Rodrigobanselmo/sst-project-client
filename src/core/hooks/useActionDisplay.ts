import {
  actionDisplayId,
  actionExceptionAttributes,
  useExceptionState,
} from './actionDisplayExceptions';
import { ReactNode, useSyncExternalStore } from 'react';

export type ActionDisplay = 'icons-text' | 'icons' | 'text';
const key = 'simplesst.action-display';
const eventName = 'simplesst:action-display';
let fallback: ActionDisplay | 'auto' = 'auto';
const subscribe = (notify: () => void) => {
  window.addEventListener(eventName, notify);
  window.addEventListener('storage', notify);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener('storage', notify);
  };
};
const snapshot = (): ActionDisplay | 'auto' => {
  try {
    const value = window.localStorage.getItem(key);
    return value === 'icons-text' || value === 'icons' || value === 'text'
      ? value
      : 'auto';
  } catch {
    return fallback;
  }
};
export function setActionDisplay(value: ActionDisplay) {
  fallback = value;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* Memory fallback. */
  }
  window.dispatchEvent(new Event(eventName));
}
export function useActionDisplay() {
  const stored = useSyncExternalStore(
    subscribe,
    snapshot,
    () => 'auto' as const,
  );
  return {
    mode: stored === 'auto' ? ('icons-text' as const) : stored,
    explicit: stored !== 'auto',
  };
}
/** Only labelled actions with an icon participate; navigation and icon-only controls remain identifiable. */
export function useActionButtonDisplay({
  children,
  startIcon,
  endIcon,
  fixed = false,
  actionId,
}: {
  children?: ReactNode;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  fixed?: boolean;
  actionId?: string;
}) {
  const { mode } = useActionDisplay();
  const label =
    typeof children === 'string' || typeof children === 'number'
      ? String(children)
      : undefined;
  const exceptions = useExceptionState();
  const eligible = !fixed && Boolean(label && (startIcon || endIcon));
  const id = eligible ? actionId || actionDisplayId(label!) : undefined;
  const effectiveMode =
    exceptions.editing || (id && exceptions.ids.includes(id))
      ? 'icons-text'
      : mode;
  const iconsOnly = eligible && effectiveMode === 'icons';
  return {
    label,
    attributes: actionExceptionAttributes(id, exceptions),
    iconsOnly,
    children: iconsOnly ? startIcon || endIcon : children,
    startIcon:
      eligible && effectiveMode !== 'icons-text' ? undefined : startIcon,
    endIcon: eligible && effectiveMode !== 'icons-text' ? undefined : endIcon,
  };
}
