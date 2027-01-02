import {
  calculateHeat,
  heatOccupationalRisk,
  heatPgrValues,
  preventiveGrade,
  type HeatAssessment,
} from './heat-assessment';

export const heatPolicyModes = [
  'NR9',
  'NR9_STRICTER_NR15',
  'NR9_STRICTER_NHO06',
  'MOST_RESTRICTIVE',
] as const;
export type HeatPolicy = {
  mode: (typeof heatPolicyModes)[number];
  revision: number;
};
type Source = 'NR-9' | 'NR-15' | 'NHO 06';
type Pair = {
  source: Source;
  value: number;
  limit: number;
  margin: number;
  adjustment: number;
};
const epsilon = 1e-9;
function pair(
  source: Source,
  c: { value: number | null; limit: number | null; adjustment: number | null },
): Pair | null {
  const { value, limit, adjustment } = c;
  if (
    value == null ||
    limit == null ||
    adjustment == null ||
    ![value, limit, adjustment].every(Number.isFinite)
  )
    return null;
  return { source, value, limit, adjustment, margin: limit - value };
}

// Only the company policy is an input. Never accept a preselected result from a form.
export function resolveHeatPolicy(
  a: HeatAssessment,
  policy: HeatPolicy,
  r = calculateHeat(a),
) {
  if (
    !policy ||
    !heatPolicyModes.includes(policy.mode) ||
    !Number.isSafeInteger(policy.revision) ||
    policy.revision < 0
  )
    throw new Error('Política de calor inválida.');
  const { mode, revision } = policy;
  const base = heatPgrValues(r) ? pair('NR-9', r.nr9) : null;
  const floor = heatOccupationalRisk(a, r);
  let risk = floor;
  let riskSource: Source = r.nho06.ceilingExceeded ? 'NHO 06' : 'NR-9';
  const pending: string[] = [];
  const excluded: string[] = [];
  const candidates: Pair[] = base ? [base] : [];
  if (!base) pending.push('Complete a avaliação da NR-9.');
  else if (!floor.level) pending.push(floor.reason);
  if (r.nho06.ceilingPending) pending.push('Verificação do teto pendente.');
  if (mode === 'MOST_RESTRICTIVE' || mode === 'NR9_STRICTER_NR15') {
    const c = r.nr15;
    const p = pair('NR-15', c);
    if (c.outOfScope)
      excluded.push(
        a.routine === 'NON_ROUTINE'
          ? 'NR-15 fora do escopo por atividade não rotineira.'
          : 'NR-15 fora do escopo por trabalho a céu aberto sem fonte artificial.',
      );
    else if (c.scopeMissing.length) pending.push(...c.scopeMissing);
    else if (!p || !r.valid || c.reviewPending)
      pending.push('Revise a referência quantitativa da NR-15.');
    else {
      candidates.push(p);
      // The legal limit has no action level. Preserve the preventive NR-9 floor.
      if (base && p.margin < base.margin - epsilon) {
        const grade = preventiveGrade(a, p, a.acclimatization === 'YES', r.nr9.band, r.nho06.uncertainty, 'NR-15', r.version);
        if (!grade.level) pending.push(grade.reason);
        else if (grade.level > risk.level) {
          risk = grade;
          riskSource = p.source;
        }
      }
    }
  }
  if (mode === 'MOST_RESTRICTIVE' || mode === 'NR9_STRICTER_NHO06') {
    const c = r.nho06;
    const p = pair('NHO 06', c);
    if (
      !p ||
      !r.valid ||
      a.routine === 'UNKNOWN' ||
      c.band === 'INCONCLUSIVE' ||
      c.band === 'ACCLIMATIZATION_REQUIRED'
    )
      pending.push(
        'Complete a avaliação da NHO 06, incluindo a rotina e a aclimatização aplicáveis.',
      );
    else {
      candidates.push(p);
      const grade = preventiveGrade(
        a,
        p,
        a.acclimatization === 'YES' && a.routine !== 'NON_ROUTINE',
        c.band,
        c.uncertainty,
        'NHO 06',
        r.version,
      );
      if (!grade.level) pending.push(grade.reason);
      else if (
        grade.level > risk.level &&
        base &&
        p.margin < base.margin - epsilon
      ) {
        risk = grade;
        riskSource = p.source;
      }
    }
  }
  const minimum = Math.min(...candidates.map((c) => c.margin));
  const ties = candidates.filter(
    (c) => Math.abs(c.margin - minimum) <= epsilon,
  );
  if (ties.length > 1 && ties[0].source !== 'NR-9')
    pending.push(
      'Empate entre alternativas mais restritivas. Revisão técnica necessária.',
    );
  const selected = pending.length ? null : (ties[0] ?? null);
  const reason = !selected
    ? pending.join(' ')
    : ties.length > 1
      ? 'A NR-9 prevalece no empate.'
      : candidates.length === 1
        ? 'A NR-9 é a única referência aplicável à política.'
        : selected.source +
          ' apresenta a menor margem entre os critérios aplicáveis.';
  return {
    mode,
    revision,
    engine: r.version,
    base,
    candidates,
    selected,
    reason,
    pending,
    excluded,
    ties: ties.length > 1 ? ties.map((t) => t.source) : [],
    risk,
    riskSource,
    floor,
    interrupted: r.nho06.ceilingExceeded,
    nr9Band: r.nr9.band,
    nhoBand: r.nho06.band,
    ceiling: r.nho06.ceiling,
  };
}
