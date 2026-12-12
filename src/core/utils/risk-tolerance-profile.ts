export type ToleranceCriterion = {
  parameter: string;
  value: string;
  reference: string;
  url: string;
  conditions: string;
};
export type ToleranceProfile = {
  version: 1;
  category: string;
  criteria: ToleranceCriterion[];
  note?: string;
  reason?: string;
};

/** Metadata from a catalog is untrusted: reject partial profiles as a whole. */
export function parseToleranceProfile(value: unknown): ToleranceProfile | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Record<string, unknown>;
  if (
    p.version !== 1 ||
    typeof p.category !== 'string' ||
    !Array.isArray(p.criteria)
  )
    return null;
  if (p.note !== undefined && typeof p.note !== 'string') return null;
  if (p.reason !== undefined && typeof p.reason !== 'string') return null;
  const valid = p.criteria.every((c: unknown) => {
    if (!c || typeof c !== 'object') return false;
    const row = c as Record<string, unknown>;
    return (
      ['parameter', 'value', 'reference', 'url', 'conditions'].every(
        (key) => typeof row[key] === 'string',
      ) && /^https:\/\/(www\.)?gov\.br\//.test(String(row.url))
    );
  });
  return valid ? (p as unknown as ToleranceProfile) : null;
}

export function defaultToleranceStatus(type: string | undefined) {
  return type === 'ACI' || type === 'BIO' ? 'NOT_APPLICABLE' : 'NOT_INFORMED';
}
