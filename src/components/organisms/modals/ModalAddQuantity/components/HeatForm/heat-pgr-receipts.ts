import { nextMeasurementDay } from 'core/utils/chemical-measurement-history';
import { heatScheduled, heatPeriod } from 'core/utils/heat-validity';
import {
  historicalHeatRisk,
  heatPgrValues,
  savedHeatForHygiene,
  validHeatAssessment,
} from 'core/utils/heat-assessment';
import {
  heatPolicyModes,
  type resolveHeatPolicy,
} from 'core/utils/heat-pgr-policy';
import type {
  HeatSource,
  IndependentHeatSheet,
} from '@v2/pages/companies/ho-monitoring/ho-heat-records';

type Decision = ReturnType<typeof resolveHeatPolicy>;
type Receipt = {
  name: string;
  at?: string;
  decision?: Decision | ReturnType<typeof legacyDecision>;
  period?: string;
  status: 'active' | 'scheduled' | 'history' | 'unknown';
};

// The API reads legacy projections through the NR-9 path. Never infer the historical company policy.
function legacyDecision(q: HeatSource['json']) {
  const r = savedHeatForHygiene(q);
  if (
    !r ||
    !validHeatAssessment(q.heatAssessment) ||
    !r.nr9.band ||
    r.nr9.clothingPending ||
    typeof r.nho06.ceilingExceeded !== 'boolean'
  )
    return;
  const values = heatPgrValues(r);
  if (!values && !r.nho06.ceilingExceeded) return;
  return {
    selected: values && { source: 'NR-9' as const, ...values },
    risk: historicalHeatRisk(q.heatAssessment, r),
    interrupted: r.nho06.ceilingExceeded,
  };
}

function recordedDecision(
  p: Decision | undefined,
  engine: string,
): Decision | undefined {
  if (
    !p ||
    p.engine !== engine ||
    !heatPolicyModes.includes(p.mode) ||
    !Number.isSafeInteger(p.revision) ||
    p.revision < 0 ||
    !p.risk?.label ||
    !Array.isArray(p.excluded) ||
    !p.reason
  )
    return;
  if (!p.selected) return p.interrupted && p.risk.level === 6 ? p : undefined;
  if (
    ['NR-9', 'NR-15', 'NHO 06'].includes(p.selected.source) &&
    Number.isFinite(p.selected.value) &&
    Number.isFinite(p.selected.limit)
  )
    return p;
}

// Only a confirmed projection can establish current use. A revision alone proves a past send.
export function heatPgrReceipts(
  sheetId: string,
  revision: number | undefined,
  engine: string,
  rows: HeatSource[] | undefined,
  history: IndependentHeatSheet['revisions'],
) {
  const receipts = new Map<string, Receipt>();
  if (!sheetId || !revision) return [];
  for (const row of rows ?? []) {
    const q = row.json;
    const timeline = q?.heatMeasurementTimeline;
    for (const h of timeline?.history ?? []) {
      const old = h.fieldOrigin;
      if (
        h.change !== 'NEW_MEASUREMENT' ||
        !h.effectiveThrough ||
        old?.id !== sheetId ||
        old.revision !== revision ||
        old.pending
      )
        continue;
      const period = { ...h, effectiveFrom: h.effectiveFrom };
      const inForce =
        !heatScheduled(period) &&
        heatScheduled({
          effectiveFrom: nextMeasurementDay(h.effectiveThrough),
        });
      const previous = { ...h.measurement, heatResult: h.engineResult };
      receipts.set(row.id, {
        name: row.name,
        at: old.at,
        period: heatPeriod(period),
        status: heatScheduled(period)
          ? 'scheduled'
          : inForce &&
              previous.heatScenarioContext === row.heatScenarioContextCurrent
            ? 'active'
            : 'history',
        decision:
          old.pgr === undefined
            ? legacyDecision(previous)
            : recordedDecision(old.pgr, h.engineResult?.version ?? engine),
      });
    }
    const origin = q?.fieldOrigin;
    if (
      origin?.id !== sheetId ||
      origin.revision !== revision ||
      origin.pending ||
      !q.heatAssessment?.reviewed ||
      q.heatScenarioContext !== row.heatScenarioContextCurrent
    )
      continue;
    receipts.set(row.id, {
      name: row.name,
      status: heatScheduled(timeline) ? 'scheduled' : 'active',
      period: timeline?.effectiveFrom ? heatPeriod(timeline) : undefined,
      at: origin.at,
      decision:
        origin.pgr === undefined
          ? legacyDecision(q)
          : recordedDecision(origin.pgr, q.heatResult?.version ?? engine),
    });
  }
  for (const entry of [...history].sort((a, b) => b.revision - a.revision)) {
    const snap = entry.snapshot;
    if (
      snap?.quantity?.heatMeasurementTimeline?.revision !== revision ||
      !Array.isArray(snap.adoptionScopes)
    )
      continue;
    for (const scope of snap.adoptionScopes) {
      if (!scope?.id || receipts.has(scope.id)) continue;
      const row = rows?.find((r) => r.id === scope.id);
      receipts.set(scope.id, {
        name: row?.name || 'Vínculo da revisão ' + entry.revision,
        at: entry.createdAt,
        status: row ? 'history' : 'unknown',
        decision: recordedDecision(scope.pgr, engine),
      });
    }
  }
  return [...receipts.values()];
}
