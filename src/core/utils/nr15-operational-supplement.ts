import type { RiskInsalubritySource } from './risk-insalubrity';

export type Nr15OperationalSupplement = {
  version: 'NR15_OPERATIONS_COMPLETION_20261213';
  identity: {
    id: string;
    name: string;
    cas: string | null;
    type: 'QUI' | 'FIS';
  };
  annex: '13' | '13-A';
  notes: {
    title: string;
    text: string;
    source: { url: string; label: string };
  }[];
};

/** A bibliographic note must stay bound to its reviewed identity and immutable PDF page. */
export function nr15OperationalSupplement(
  risk: RiskInsalubritySource & { id?: string },
): Nr15OperationalSupplement | null {
  const value = risk.json?.nr15OperationalSupplement;
  if (!value || typeof value !== 'object') return null;
  const r = value as Partial<Nr15OperationalSupplement>;
  if (
    r.version !== 'NR15_OPERATIONS_COMPLETION_20261213' ||
    !['13', '13-A'].includes(r.annex || '') ||
    !r.identity ||
    !['QUI', 'FIS'].includes(r.identity.type) ||
    r.identity.id !== risk.id ||
    r.identity.name !== risk.name ||
    r.identity.type !== risk.type ||
    (r.identity.cas || null) !== (risk.cas || null) ||
    !Array.isArray(r.notes) ||
    !r.notes.length ||
    r.notes.length > 16 ||
    r.notes.some(
      (n) =>
        !n ||
        typeof n.title !== 'string' ||
        !n.title.trim() ||
        typeof n.text !== 'string' ||
        !n.text.trim() ||
        !n.source ||
        typeof n.source.label !== 'string' ||
        !n.source.label.trim() ||
        typeof n.source.url !== 'string' ||
        !/^\/biblioteca\/nr15-texto-oficial-2025\.pdf#page=10[3-9]$/.test(
          n.source.url,
        ),
    )
  )
    return null;
  return r as Nr15OperationalSupplement;
}
