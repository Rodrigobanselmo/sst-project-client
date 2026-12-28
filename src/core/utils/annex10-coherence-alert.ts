import { resolveDisplayedOccupationalRisk } from './helpers/matriz';
/** Advisory only: never changes the legal result, assessment or projected residual. */
export function annex10CoherenceAlert(
  result: { hasInsalubridade?: boolean; pending?: boolean } | undefined,
  risk: any,
  row: any,
) {
  if (!result?.hasInsalubridade || result.pending) return null;
  const classification = resolveDisplayedOccupationalRisk({
    ...row,
    severity: risk?.severity ?? row?.evaluatedSeverity,
  });
  if (!classification || ![1, 2, 3].includes(classification.level)) return null;
  return classification;
}
