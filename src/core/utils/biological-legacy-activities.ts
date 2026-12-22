import {
  biologicalAllowedDegrees,
  biologicalCodes,
  biologicalHypothesis,
  biologicalGuidedDraft,
  biologicalConditionsWithExposure,
  biologicalExposureFromActivities,
} from './biological-annex14';

/** Recover catalogue identity only. Never derive exposure answers or change a saved degree. */
export function biologicalLegacyActivities(
  risk: any,
  activities: any[],
): any[] {
  const codes = biologicalCodes(risk);
  if (!codes.length || !Array.isArray(risk?.activities)) return activities;
  const normalize = (value: unknown) =>
    typeof value === 'string'
      ? value
          .normalize('NFC')
          .trim()
          .replace(/\s+/g, ' ')
          // Reviewed spelling variant in historical isolation selections.
          .replace(/\binfecto-contagiosas\b/gu, 'infectocontagiosas')
      : '';
  const heading = (value: unknown) => {
    const text = normalize(value);
    const prefix = /^Insalubre em Grau (Médio|Máximo) — /u.exec(text);
    return {
      text: prefix ? text.slice(prefix[0].length) : text,
      degree: prefix ? (prefix[1] === 'Médio' ? 'MED' : 'MAX') : undefined,
    };
  };
  return activities.map((activity) => {
    if (
      !activity ||
      activity.activityType !== 'INSALUBRIDADE' ||
      activity.normativeCode ||
      activity.optionalReferenceId
    )
      return activity;
    const legacy = heading(activity.description);
    if (!legacy.text || !normalize(activity.subActivity)) return activity;
    const matches = risk.activities.filter((candidate: any) => {
      const code = candidate?.normativeCode;
      const degree = biologicalHypothesis(code)?.degree;
      return (
        candidate?.activityType === 'INSALUBRIDADE' &&
        codes.includes(code) &&
        degree &&
        biologicalAllowedDegrees(risk).includes(degree) &&
        (!candidate.grauInsalubridade ||
          candidate.grauInsalubridade === degree) &&
        (!activity.grauInsalubridade ||
          activity.grauInsalubridade === degree) &&
        (!legacy.degree || legacy.degree === degree) &&
        heading(candidate.description).text === legacy.text &&
        candidate.subActivities?.some(
          (sub: any) =>
            normalize(sub.description) === normalize(activity.subActivity),
        )
      );
    });
    if (matches.length !== 1) return activity;
    const match = matches[0];
    if (
      activity.normativeReference &&
      activity.normativeReference !== match.normativeReference
    )
      return activity;
    return {
      ...activity,
      normativeCode: match.normativeCode,
      ...(match.normativeReference
        ? { normativeReference: match.normativeReference }
        : {}),
    };
  });
}

/** Editor draft only: recover identity and retain the already recorded common exposure. */
export function biologicalLegacyActivityDraft(risk: any, source: any) {
  const activities = biologicalLegacyActivities(risk, source.activities || []);
  const recovered = activities.filter(
    (activity, index) => activity !== source.activities[index],
  );
  if (!biologicalCodes(risk).length)
    return { activities, recovered, conditions: source.biologicalConditions };
  const conditions = biologicalGuidedDraft(source.biologicalConditions);
  for (const activity of recovered) {
    if (
      !conditions.operations.some(
        (operation) => operation.code === activity.normativeCode,
      )
    )
      conditions.operations.push({ code: activity.normativeCode });
  }
  return {
    activities,
    recovered,
    conditions: biologicalConditionsWithExposure(
      conditions,
      source.exposure ?? biologicalExposureFromActivities(source),
    ),
  };
}
