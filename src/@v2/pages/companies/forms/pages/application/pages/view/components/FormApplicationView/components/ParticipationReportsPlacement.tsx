import { createContext, useContext, useMemo, useState, ReactNode } from 'react';

type Placement = {
  container: HTMLDivElement | null;
  setContainer: (element: HTMLDivElement | null) => void;
};
const Context = createContext<Placement | undefined>(undefined);

/** Keep each report's existing data scope and actions while placing its UI in the summary. */
export function ParticipationReportsPlacement({
  children,
}: {
  children: ReactNode;
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const value = useMemo(() => ({ container, setContainer }), [container]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useParticipationReportsPlacement = () => useContext(Context);
