import { Box } from '@mui/material';
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

type Targets = Record<string, HTMLSpanElement | null>;
const TargetsContext = createContext<{
  targets: Targets;
  register: (key: string, target: HTMLSpanElement | null) => void;
} | null>(null);
const ScopeContext = createContext(false);
export function GeneralInformationActionsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [targets, setTargets] = useState<Targets>({});
  const register = useCallback(
    (key: string, target: HTMLSpanElement | null) =>
      setTargets((old) =>
        old[key] === target ? old : { ...old, [key]: target },
      ),
    [],
  );
  const value = useMemo(() => ({ targets, register }), [targets, register]);
  return (
    <TargetsContext.Provider value={value}>{children}</TargetsContext.Provider>
  );
}
export const GeneralInformationScope = ScopeContext.Provider;
export function GeneralInformationActionOutlet({
  column,
}: {
  column?: string;
}) {
  const context = useContext(TargetsContext);
  const register = context?.register;
  const ref = useCallback(
    (target: HTMLSpanElement | null) => {
      if (column) register?.(column, target);
    },
    [column, register],
  );
  if (!context || !column) return null;
  return (
    <Box
      component="span"
      ref={ref}
      sx={{ display: 'inline-flex', flexShrink: 0, ml: 2 }}
      onClick={(e) => e.stopPropagation()}
    />
  );
}
const actionColumn: Record<string, string> = {
  'Adicionar fonte geradora': 'generateSources',
  'Adicionar EPI': 'epis',
  'Adicionar EPC / engenharia': 'engs',
  'Adicionar medida administrativa': 'adms',
  'Adicionar exame': 'exams',
  'Adicionar recomendação': 'recs',
};
export function GeneralInformationAddAction({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const general = useContext(ScopeContext);
  const context = useContext(TargetsContext);
  const target = general ? context?.targets[actionColumn[label]] : null;
  return target ? createPortal(children, target) : <>{children}</>;
}
export const useGeneralInformationScope = () => useContext(ScopeContext);
