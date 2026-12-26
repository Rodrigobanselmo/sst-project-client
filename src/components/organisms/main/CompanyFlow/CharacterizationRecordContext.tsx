import { NAVIGATION_MODES_ENABLED } from 'core/constants/navigation-modes';
import {
  createContext,
  useCallback,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { CompactNavigationPreviewContext } from './CompactNavigationPreviewContext';

type Kind = 'gse' | 'element';
const RecordContext = createContext<{
  compactPreview: boolean;
  setCompactPreview: (value: boolean) => void;
  registerBack: (callback: () => void) => void;
  goBack: () => void;
  kind: Kind | null;
  setKind: (kind: Kind | null) => void;
  recordKey: string;
  setRecordKey: (key: string) => void;
  historyTarget: HTMLDivElement | null;
  setHistoryTarget: (target: HTMLDivElement | null) => void;
  pagesTarget: HTMLDivElement | null;
  setPagesTarget: (target: HTMLDivElement | null) => void;
  target: HTMLDivElement | null;
  setTarget: (target: HTMLDivElement | null) => void;
} | null>(null);

export function CharacterizationRecordProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [compactPreview, setCompactPreview] = useState(false);
  const back = useRef<() => void>(undefined);
  const registerBack = useCallback((callback: () => void) => {
    back.current = callback;
  }, []);
  const goBack = useCallback(() => back.current?.(), []);
  const [kind, setKind] = useState<Kind | null>(null);
  const [recordKey, setRecordKey] = useState('');
  const [historyTarget, setHistoryTarget] = useState<HTMLDivElement | null>(
    null,
  );
  const [pagesTarget, setPagesTarget] = useState<HTMLDivElement | null>(null);
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const value = useMemo(
    () => ({
      compactPreview,
      setCompactPreview,
      historyTarget,
      setHistoryTarget,
      kind,
      setKind,
      target,
      setTarget,
      recordKey,
      setRecordKey,
      pagesTarget,
      setPagesTarget,
      registerBack,
      goBack,
    }),
    [
      compactPreview,
      kind,
      target,
      recordKey,
      pagesTarget,
      historyTarget,
      registerBack,
      goBack,
    ],
  );
  return (
    <RecordContext.Provider value={value}>{children}</RecordContext.Provider>
  );
}

export const useCharacterizationRecord = () => useContext(RecordContext);
export const useLocalRecordActions = () => {
  const record = useCharacterizationRecord();
  return Boolean(record?.kind) && NAVIGATION_MODES_ENABLED;
};

/** The editor owns its selector and guard; the navigation tree owns its position. */
export function CharacterizationRecordPortal({
  kind,
  recordKey,
  children,
  onBack,
}: {
  kind: Kind;
  recordKey: string;
  children: ReactNode;
  onBack: () => void;
}) {
  const context = useCharacterizationRecord();
  const setKind = context?.setKind;
  const registerBack = context?.registerBack;
  const setRecordKey = context?.setRecordKey;
  useEffect(() => {
    setRecordKey?.(recordKey);
  }, [recordKey, setRecordKey]);
  useEffect(() => {
    registerBack?.(onBack);
  }, [registerBack, onBack]);
  useEffect(() => {
    setKind?.(kind);
    return () => setKind?.(null);
  }, [kind, setKind]);
  if (!context) return <>{children}</>;
  return context.target ? createPortal(children, context.target) : null;
}

export function CharacterizationRecordOutlet() {
  const context = useCharacterizationRecord();
  const setTarget = context?.setTarget;
  const compact = useContext(CompactNavigationPreviewContext);
  const setCompactPreview = context?.setCompactPreview;
  const registerTarget = useCallback(
    (target: HTMLDivElement | null) => {
      setTarget?.(target);
      setCompactPreview?.(Boolean(target) && compact);
    },
    [setTarget, setCompactPreview, compact],
  );
  return (
    <div
      data-navigation-record-level="true"
      data-navigation-horizontal-level={compact ? 'true' : undefined}
      key={context?.recordKey}
      ref={registerTarget}
    />
  );
}

export function CharacterizationRecordPagesOutlet() {
  const context = useCharacterizationRecord();
  return (
    <div
      data-navigation-horizontal-pass-through="true"
      key={context?.recordKey}
      ref={context?.setPagesTarget}
    />
  );
}

/** Only record pages opt into this outlet; modal editors keep their own header. */
export function CharacterizationHistoryPortal({
  children,
}: {
  children: ReactNode;
}) {
  const context = useCharacterizationRecord();
  return context?.historyTarget ? (
    createPortal(children, context.historyTarget)
  ) : (
    <>{children}</>
  );
}
export function CharacterizationHistoryOutlet({
  actions = false,
}: {
  actions?: boolean;
}) {
  const context = useCharacterizationRecord();
  const localActions = useLocalRecordActions();
  const compact = useContext(CompactNavigationPreviewContext) || localActions;
  if (compact !== actions) return null;
  return (
    <div
      data-navigation-history-outlet="true"
      ref={context?.setHistoryTarget}
      style={{
        marginLeft: compact ? undefined : 'auto',
        maxWidth: '100%',
        paddingTop: compact ? 0 : '8px',
        height: compact ? '32px' : undefined,
        display: compact ? 'flex' : undefined,
        alignItems: compact ? 'center' : undefined,
      }}
    />
  );
}
