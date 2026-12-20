import { PointerEvent, useCallback, useEffect, useRef, useState } from 'react';

const OPEN_DELAY = 220;
const CLOSE_DELAY = 140;
const ROULETTE_POINTER_LOCK = 'roulettePointerLock';

function lockRoulettePointer() {
  document.body.dataset[ROULETTE_POINTER_LOCK] = 'true';
}

function unlockRoulettePointer() {
  delete document.body.dataset[ROULETTE_POINTER_LOCK];
}

function roulettePointerLocked() {
  return document.body.dataset[ROULETTE_POINTER_LOCK] === 'true';
}

export function unlockRoulettePointerLock() {
  unlockRoulettePointer();
}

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
  const openPointer = useRef({ x: -1, y: -1 });
  const [focusOnOpen, setFocusOnOpen] = useState(false);
  const cancelPending = useCallback(() => {
    if (openTimer.current !== null) clearTimeout(openTimer.current);
    if (closeTimer.current !== null) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);
  useEffect(() => cancelPending, [enabled, disabled, anchor, cancelPending]);
  useEffect(() => {
    if (!anchor) return;
    const onMove = (event: globalThis.PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
      if (event.movementX || event.movementY) unlockRoulettePointer();
    };
    document.addEventListener('pointermove', onMove);
    return () => document.removeEventListener('pointermove', onMove);
  }, [anchor]);
  const rememberPointer = (event: PointerEvent<HTMLElement>) => {
    pointer.current = { x: event.clientX, y: event.clientY };
    if (event.type === 'pointermove' && (event.movementX || event.movementY)) {
      keyboardNavigation.current = false;
      unlockRoulettePointer();
    }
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
    unlockRoulettePointer();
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
    // A stationary pointer must not open another level while the axis is moving.
    if (
      roulettePointerLocked() &&
      document.querySelector('[data-compact-navigation-branch="true"]')
    )
      return;
    const target = event.currentTarget;
    openTimer.current = setTimeout(() => {
      openTimer.current = null;
      if (!target.isConnected) return;
      keyboardNavigation.current = false;
      setFocusOnOpen(false);
      lockRoulettePointer();
      openPointer.current = { ...pointer.current };
      setAnchor(target);
    }, OPEN_DELAY);
  };
  const leave = (event: PointerEvent<HTMLElement>) => {
    if (!enabled || event.pointerType !== 'mouse') return;
    rememberPointer(event);
    if (keyboardNavigation.current) return;
    // Padding animation moves the axis under a stationary cursor. Keep the
    // open wheel until the pointer itself moves.
    const pointerMoved =
      Math.hypot(
        event.clientX - openPointer.current.x,
        event.clientY - openPointer.current.y,
      ) > 2;
    if (anchor && roulettePointerLocked() && !pointerMoved) return;
    if (pointerMoved) unlockRoulettePointer();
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
    lockRoulettePointer();
    openPointer.current = { ...pointer.current };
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
