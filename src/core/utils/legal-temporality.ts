import type { RiskInsalubritySource } from './risk-insalubrity';
export const MANUAL_PATH =
  '/biblioteca/manual-aposentadoria-especial-inss-2018.pdf';
export type LegalSource = { label: string; url: string };
export type LegalPeriod = {
  start: string | null;
  end: string | null;
  criterion: string;
  method: string;
  limit: number | null;
  unit: string | null;
};
export type LegalTemporalReview = {
  version: 'LEGAL_TEMPORAL_REVIEW_20261213';
  identity: { id: string; name: string; type: string };
  kind: string;
  scope: 'PREVIDENCIARY';
  notes: { title: string; text: string; source: LegalSource }[];
  periods: LegalPeriod[];
  sources: LegalSource[];
};
const validDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const [y, m, d] = value.split('-').map(Number);
  return (
    y > 0 && m >= 1 && m <= 12 && d >= 1 && d <= new Date(y, m, 0).getDate()
  );
};
const validSource = (s: LegalSource) =>
  !!s &&
  typeof s.label === 'string' &&
  (s.url === MANUAL_PATH ||
    new RegExp(
      '^' + MANUAL_PATH.replaceAll('.', '\\.') + '#page=[1-9][0-9]{0,2}$',
    ).test(s.url) ||
    /^https:\/\/(portalin\.inss\.gov\.br|www\.planalto\.gov\.br)\//.test(
      s.url,
    ));
/** Never display a reviewed identity on a renamed or duplicated factor. */
export function legalTemporalReview(
  risk: RiskInsalubritySource & { id?: string },
): LegalTemporalReview | null {
  const r = risk.json?.legalTemporalReview as LegalTemporalReview | undefined;
  if (
    !r ||
    r.version !== 'LEGAL_TEMPORAL_REVIEW_20261213' ||
    r.scope !== 'PREVIDENCIARY' ||
    !r.identity ||
    r.identity.name !== risk.name ||
    r.identity.type !== risk.type ||
    (risk.id && r.identity.id !== risk.id) ||
    !Array.isArray(r.notes) ||
    !Array.isArray(r.periods) ||
    !Array.isArray(r.sources) ||
    !r.sources.every(validSource) ||
    !r.notes.every(
      (n) =>
        typeof n.title === 'string' &&
        typeof n.text === 'string' &&
        validSource(n.source),
    ) ||
    !r.periods.every(
      (p) =>
        (p.start === null || validDate(p.start)) &&
        (p.end === null || validDate(p.end)) &&
        (!p.start || !p.end || p.start <= p.end) &&
        typeof p.criterion === 'string' &&
        typeof p.method === 'string',
    )
  )
    return null;
  return r;
}
/** Civil ISO comparison; no UTC conversion. The criterion is a reference, never a benefit verdict. */
export function legalPeriodAt(
  periods: LegalPeriod[],
  date: string,
): LegalPeriod | null {
  if (!validDate(date)) return null;
  const found = periods.filter(
    (p) => (!p.start || date >= p.start) && (!p.end || date <= p.end),
  );
  return found.length === 1 ? found[0] : null;
}
export const displayLegalDate = (date: string) =>
  date.split('-').reverse().join('/');
