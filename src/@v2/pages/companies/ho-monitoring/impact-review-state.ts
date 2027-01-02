import type {
  Fields,
  Mode,
  Sample,
  assess,
} from 'core/utils/impact-assessment';

type Policy = { mode: Mode; revision: number };
type Device = { id: string; revision: number };
export type ImpactEntry = {
  professionalDecisions?: import('./impact-decisions').DecisionAudit;
  rev: number;
  sample: Sample;
  review: boolean;
  adopt: boolean;
  at: string;
  actor: number;
  policy: Policy;
  equipment: Device[];
  result: ReturnType<typeof assess>;
};
type SheetVersion = {
  id: string;
  revision: number;
  quantity: { measurements: ImpactEntry[]; links: string[]; draft?: unknown };
};
type Origin = 'official' | 'draft' | 'invalidated' | 'manual';
export type ImpactChecks = {
  withdrawn?: boolean;
  explicit?: Partial<Record<'review' | 'adopt', boolean>>;
  origin: Origin;
  review: boolean;
  adopt: boolean;
};
export function openChecks(entry?: ImpactEntry, draft = false): ImpactChecks {
  if (!entry || draft) return { origin: 'draft', review: false, adopt: false };
  return {
    origin: 'official',
    review: entry.review === true,
    adopt: entry.adopt === true,
  };
}
export function decide(
  checks: ImpactChecks,
  key: 'review' | 'adopt',
  checked: boolean,
): ImpactChecks {
  return {
    ...checks,
    origin: 'manual',
    [key]: checked,
    explicit: { ...checks.explicit, [key]: checked },
    ...(key === 'adopt' ? { withdrawn: !checked } : {}),
  };
}
export function invalidate(checks: ImpactChecks): ImpactChecks {
  // An explicit decision must never turn into an automatic withdrawal.
  return {
    ...(checks.withdrawn ? { withdrawn: true } : {}),
    origin: checks.origin === 'official' ? 'invalidated' : checks.origin,
    review: false,
    adopt: false,
  };
}
function sameFields(a: Fields, b: Fields) {
  // An untouched optional field and a cleared input have the same form value.
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].every(
    (k) => (a[k] ?? '') === (b[k] ?? ''),
  );
}
export function sameSample(a: Sample, b: Sample) {
  return (
    sameFields(a.fields, b.fields) &&
    a.rows.length === b.rows.length &&
    a.rows.every((row, i) => sameFields(row, b.rows[i]))
  );
}
type Context = {
  original: SheetVersion;
  current?: SheetVersion;
  index: number;
  policy: Policy;
  devices?: Device[];
  sample: Sample;
  result: ImpactEntry['result'];
  links: string[];
  applying: boolean;
  reason: string;
};
export function restoreChecks(
  checks: ImpactChecks,
  {
    original,
    current,
    index,
    policy,
    devices,
    sample,
    result,
    links,
    applying,
    reason,
  }: Context,
): ImpactChecks {
  if (
    checks.origin !== 'invalidated' ||
    !current ||
    original.id !== current.id ||
    original.revision !== current.revision ||
    original.quantity.draft ||
    current.quantity.draft ||
    applying ||
    reason.trim() ||
    !devices
  )
    return checks;
  const entry = original.quantity.measurements[index],
    latest = current.quantity.measurements[index];
  if (
    !entry ||
    !latest ||
    entry.review !== true ||
    typeof entry.adopt !== 'boolean' ||
    !Number.isSafeInteger(entry.actor) ||
    entry.actor <= 0 ||
    !Number.isFinite(Date.parse(entry.at)) ||
    !Number.isSafeInteger(entry.rev) ||
    entry.rev <= 0 ||
    entry.rev !== latest.rev ||
    entry.at !== latest.at ||
    entry.actor !== latest.actor ||
    entry.review !== latest.review ||
    entry.adopt !== latest.adopt
  )
    return checks;
  if (
    entry.policy?.revision !== policy.revision ||
    entry.policy.mode !== policy.mode ||
    result.problems.length ||
    !sameSample(entry.sample, sample) ||
    !sameSample(latest.sample, sample)
  )
    return checks;
  const before = original.quantity.links;
  if (
    links.length !== before.length ||
    before.some((id) => !links.includes(id))
  )
    return checks;
  for (const key of ['instrument', 'calibrator']) {
    const id = sample.fields[key];
    const saved = entry.equipment?.find((x) => x.id === id);
    if (
      !saved ||
      String(saved.revision) !== sample.fields[key + 'Version'] ||
      !devices.some((x) => x.id === id && x.revision === saved.revision)
    )
      return checks;
  }
  // The API serializes unavailable numeric values (NaN) as null.
  for (const k of Object.keys(result) as (keyof typeof result)[]) {
    if (JSON.stringify(result[k]) !== JSON.stringify(entry.result?.[k]))
      return checks;
  }
  return openChecks(entry);
}
