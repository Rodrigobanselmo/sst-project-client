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

type Kind = 'gse' | 'element';
const RecordContext = createContext<{
  registerBack: (callback: () => void) => void;
  goBack: () => void;
  kind: Kind | null;
  setKind: (kind: Kind | null) => void;
  recordKey: string;
  setRecordKey: (key: string) => void;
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
  const back = useRef<() => void>(undefined);
  const registerBack = useCallback((callback: () => void) => {
    back.current = callback;
  }, []);
  const goBack = useCallback(() => back.current?.(), []);
  const [kind, setKind] = useState<Kind | null>(null);
  const [recordKey, setRecordKey] = useState('');
  const [pagesTarget, setPagesTarget] = useState<HTMLDivElement | null>(null);
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const value = useMemo(
    () => ({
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
    [kind, target, recordKey, pagesTarget, registerBack, goBack],
  );
  return (
    <RecordContext.Provider value={value}>{children}</RecordContext.Provider>
  );
}

export const useCharacterizationRecord = () => useContext(RecordContext);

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
  return <div key={context?.recordKey} ref={setTarget} />;
}

export function CharacterizationRecordPagesOutlet() {
  const context = useCharacterizationRecord();
  return <div key={context?.recordKey} ref={context?.setPagesTarget} />;
}
