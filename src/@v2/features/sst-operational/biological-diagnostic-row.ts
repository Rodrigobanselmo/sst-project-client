import {
  biologicalConditionsWithExposure,
  validBiologicalConditions,
} from 'core/utils/biological-annex14';

/** Render the same exposure shown below probability, including changes awaiting a server response. */
export function biologicalDiagnosticRow(row: any, patch?: any) {
  const next = { ...row, ...patch };
  const conditions = next.activities?.biologicalConditions;
  if (
    !validBiologicalConditions(conditions) ||
    ![null, 'HP', 'HI', 'O'].includes(next.exposure)
  )
    return next;
  return {
    ...next,
    activities: {
      ...next.activities,
      biologicalConditions: biologicalConditionsWithExposure(
        conditions,
        next.exposure,
      ),
    },
  };
}
