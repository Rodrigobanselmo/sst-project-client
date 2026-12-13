export type Nr16Source = { url: string; label: string };
export type Nr16Review = {
  version: 'NR16_REVIEW_20261213';
  identity: { id: string; name: string; cas: string | null; type: string };
  status: 'CONDITIONAL_ACTIVITY' | 'NO_SPECIFIC_ENTRY';
  annex: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'RAD' | 'NONE';
  referencePercentage: 30 | null;
  assessment: 'ACTIVITY_AREA_AND_REPORT';
  reviewedAt: string;
  notes: { title: string; text: string; source: Nr16Source }[];
};
export type Nr16Risk = {
  id?: string;
  name?: string;
  cas?: string | null;
  type?: string;
  json?: any;
};

export function isNr16Source(url: unknown): url is string {
  return (
    typeof url === 'string' &&
    /^\/biblioteca\/nr16-texto-oficial-2025\.pdf#page=([1-9]|1[0-9]|2[0-2])$/.test(
      url,
    )
  );
}
export function nr16Review(risk: Nr16Risk): Nr16Review | null {
  const r = risk.json?.nr16Review;
  if (
    !r ||
    r.version !== 'NR16_REVIEW_20261213' ||
    !['I', 'II', 'III', 'IV', 'V', 'VI', 'RAD', 'NONE'].includes(r.annex) ||
    !['CONDITIONAL_ACTIVITY', 'NO_SPECIFIC_ENTRY'].includes(r.status) ||
    r.assessment !== 'ACTIVITY_AREA_AND_REPORT' ||
    !r.identity ||
    ['id', 'name', 'type', 'cas'].some(
      (k) => (r.identity[k] || null) !== ((risk as any)[k] || null),
    ) ||
    (r.status === 'CONDITIONAL_ACTIVITY'
      ? r.referencePercentage !== 30 || r.annex === 'NONE'
      : r.referencePercentage !== null || r.annex !== 'NONE') ||
    !Array.isArray(r.notes) ||
    !r.notes.length ||
    r.notes.length > 16 ||
    r.notes.some(
      (n: any) =>
        !n ||
        typeof n.title !== 'string' ||
        !n.title.trim() ||
        typeof n.text !== 'string' ||
        !n.text.trim() ||
        !n.source ||
        typeof n.source.label !== 'string' ||
        !n.source.label.trim() ||
        !isNr16Source(n.source.url),
    )
  )
    return null;
  return r;
}
export function nr16ActivitySource(activity: {
  normativeCode?: string;
  normativeReference?: string;
}): string | null {
  if (!/^NR16_[A-Za-z0-9_.]+$/.test(activity.normativeCode || '')) return null;
  const page = activity.normativeReference?.match(/ · p\. (\d+)$/)?.[1];
  const url = '/biblioteca/nr16-texto-oficial-2025.pdf#page=' + page;
  return isNr16Source(url) ? url : null;
}
