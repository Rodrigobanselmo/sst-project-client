import { ReactNode } from 'react';
import { isNr15ActivityRisk } from 'core/utils/nr15-activity-review';
import { biologicalCodes } from 'core/utils/biological-annex14';
import { isBenzeneRisk } from 'core/utils/benzene-assessment';
import { EsocialFormSection } from './EsocialFormSection';

/** One presentation boundary for all NR-15 annexes; never writes assessment data. */
export function InsalubridadeDiagnosticSection({ risk, row, children }: {
  risk: any;
  row: any;
  children: ReactNode;
}) {
  const applicable = isNr15ActivityRisk(risk) || biologicalCodes(risk).length > 0 ||
    isBenzeneRisk(risk) || String(risk?.appendix) === '12' ||
    row?.json?.chemicalMeasurementVersion === 1;
  if (!applicable) return <>{children}</>;
  return <EsocialFormSection title="Diagnóstico de insalubridade — NR-15">
    {children}
  </EsocialFormSection>;
}
