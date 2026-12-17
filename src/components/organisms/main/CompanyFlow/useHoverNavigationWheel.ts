import { PointerEvent, useCallback, useEffect, useRef, useState } from 'react';

const OPEN_DELAY = 220;
const CLOSE_DELAY = 140;

/** Hover previews a picker; only its option buttons are allowed to navigate. */
export function useHoverNavigationWheel({
  enabled,
  anchor,
  setAnchor,
  onClose,
  disabled = false,
}: {
  enabled: boolean;
  anchor: HTMLElement | null;
  setAnchor: (anchor: HTMLElement | null) => void;
  onClose: () => void;
  disabled?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressUntilLeave = useRef(false);
  const keyboardNavigation = useRef(false);
  const pointer = useRef({ x: -1, y: -1 });
  const [focusOnOpen, setFocusOnOpen] = useState(false);
  const cancelPending = useCallback(() => {
    if (openTimer.current !== null) clearTimeout(openTimer.current);
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);
  useEffect(() => cancelPending, [enabled, disabled, anchor, cancelPending]);
  const rememberPointer = (event: PointerEvent<HTMLElement>) => {
    pointer.current = { x: event.clientX, y: event.clientY };
    if (event.type === 'pointermove' && (event.movementX || event.movementY))
      keyboardNavigation.current = false;
  };
  const close = useCallback(() => {
    cancelPending();
    const rect = anchor?.getBoundingClientRect();
    suppressUntilLeave.current = Boolean(
      rect &&
        pointer.current.x >= rect.left &&
        pointer.current.x <= rect.right &&
        pointer.current.y >= rect.top &&
        pointer.current.y <= rect.bottom,
    );
    onClose();
  }, [anchor, cancelPending, onClose]);
  const registerPanel = useCallback((panel: HTMLDivElement | null) => {
    panelRef.current = panel;
  }, []);
  const enterTrigger = (event: PointerEvent<HTMLElement>) => {
    if (!enabled || disabled || event.pointerType !== 'mouse') return;
    rememberPointer(event);
    cancelPending();
    if (anchor || suppressUntilLeave.current) return;
    const target = event.currentTarget;
    openTimer.current = setTimeout(() => {
      openTimer.current = null;
      if (!target.isConnected) return;
      keyboardNavigation.current = false;
      setFocusOnOpen(false);
      setAnchor(target);
    }, OPEN_DELAY);
  };
  const leave = (event: PointerEvent<HTMLElement>) => {
    if (!enabled || event.pointerType !== 'mouse') return;
    rememberPointer(event);
    if (keyboardNavigation.current) return;
    cancelPending();
    if (!anchor) {
      suppressUntilLeave.current = false;
      return;
    }
    closeTimer.current = setTimeout(() => {
      closeTimer.current = null;
      if (keyboardNavigation.current) return;
      const underPointer = document.elementFromPoint(
        pointer.current.x,
        pointer.current.y,
      );
      // Opening the floating picker hides the trigger. That synthetic leave must
      // not dismiss it when the pointer is already inside the newly mounted panel.
      if (
        underPointer &&
        (panelRef.current?.contains(underPointer) ||
          anchor.contains(underPointer))
      )
        return;
      close();
    }, CLOSE_DELAY);
  };
  const openByClick = (event: {
    currentTarget: HTMLElement;
    type?: string;
  }) => {
    cancelPending();
    if (disabled) return;
    keyboardNavigation.current = event.type === 'keydown';
    setFocusOnOpen(true);
    setAnchor(event.currentTarget);
  };
  return {
    registerPanel,
    close,
    focusOnOpen,
    triggerProps: {
      onPointerEnter: enterTrigger,
      onPointerLeave: leave,
      onPointerMove: enabled ? rememberPointer : undefined,
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        if (enabled && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
          event.preventDefault();
          openByClick(event);
        }
      },
    },
    panelProps: {
      onKeyDownCapture: () => {
        keyboardNavigation.current = true;
      },
      onPointerEnter: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== 'mouse') return;
        rememberPointer(event);
        cancelPending();
      },
      onPointerLeave: leave,
      onPointerMove: rememberPointer,
    },
    openByClick,
  };
}
