import { bindingIds, heatCollections, independentHeatSource, linkedHeatCollection, collectionVersions, historyQuantity, type HeatSource, type IndependentHeatSheet } from './ho-heat-records';

export type ApplicationSnapshot = {
  quantity: HeatSource['json'];
  bindingIds: string[];
};
type Application = {
  at?: string;
  actor?: string;
  measuredOn?: string;
  revision?: number;
  kind: 'Aplicação' | 'Reaplicação' | 'Retirada';
  reason?: string;
  originId?: number;
  status?: 'Vigente' | 'Anterior' | 'Programada';
};

// The sheet's audit version, the projection's revision key and the number
// displayed within a single collection are three distinct identifiers.
export function heatApplicationHistory(
  row: Pick<HeatSource, 'id' | 'json'>, sheetId: string, activeId: number | undefined,
  revisions: IndependentHeatSheet['revisions'], today: string,
) {
  const events: Application[] = [];
  const current = row.json;
  const scheduled = current?.heatMeasurementTimeline?.effectiveFrom > today;
  const scheduledId = scheduled && current.fieldOrigin?.id === sheetId &&
    !current.fieldOrigin.pending && current.heatAssessment?.reviewed
    ? current.fieldOrigin.revision : undefined;
  let foundActive = false;
  let foundScheduled = false;
  let applied: Application | undefined;
  let withdrawn = false;
  const used = new Set<number>();
  for (const entry of [...revisions].sort((a,b) => a.revision - b.revision)) {
    const snap = entry.snapshot;
    if (!snap || (snap.id && snap.id !== sheetId)) continue;
    // A withdrawal concerns the last result sent, even if the sheet has since changed.
    if (snap.withdrawn?.includes(row.id)) {
      events.push({
        kind: 'Retirada', originId: applied?.originId, at: entry.createdAt, actor: entry.actor?.name,
        measuredOn: applied?.measuredOn, revision: applied?.revision,
      });
      applied = undefined;
      withdrawn = true;
    }
    const scope = snap.adoptionScopes?.find((item: { id: string }) => item.id === row.id);
    if (!scope && !snap.adoptions?.includes(row.id)) continue;
    const q = historyQuantity(snap, snap.collectionRevision);
    const timeline = q.heatMeasurementTimeline;
    const id = timeline?.revision;
    applied = {
      kind: withdrawn || used.has(id) || scope?.intent === 'CORRECTION' ? 'Reaplicação' : 'Aplicação',
      reason: typeof scope?.reason === 'string' ? scope.reason.trim() || undefined : undefined,
      originId: id, at: entry.createdAt, actor: entry.actor?.name,
      measuredOn: q.measuredOn,
      revision: id ? collectionVersions(timeline).length : undefined,
    };
    events.push(applied);
    if (id) used.add(id);
    withdrawn = false;
  }
  events.reverse();
  for (const event of events) {
    if (event.kind === 'Retirada') continue;
    event.status = 'Anterior';
    if (event.originId && event.originId === scheduledId && !foundScheduled) {
      event.status = 'Programada';
      foundScheduled = true;
    } else if (activeId && event.originId === activeId && !foundActive) {
      event.status = 'Vigente';
      foundActive = true;
    }
  }
  // Older sheets can have an applied projection without a matching audit entry.
  if (activeId && !foundActive) {
    const old = scheduled ? current.heatMeasurementTimeline.history?.slice().reverse().find(
      (h: any) => h.change === 'NEW_MEASUREMENT' && h.effectiveThrough >= today &&
        (!h.effectiveFrom || h.effectiveFrom <= today)) : undefined;
    const origin = scheduled ? old?.fieldOrigin : current?.fieldOrigin;
    if (origin?.id === sheetId && origin.revision === activeId && !origin.pending) {
      events.unshift({
        kind: 'Aplicação', originId: activeId, status: 'Vigente', at: origin.at,
        actor: revisions.find(r => r.actor?.id === origin.actor)?.actor?.name,
        measuredOn: scheduled ? old?.measurement?.measuredOn : current.measuredOn,
      });
    }
  }
  return events;
}

// Include prior destinations even when they no longer occur in the live bindings.
export function collectionApplications(
  rows: HeatSource[], sheetId: string, versions: number[],
  revisions: IndependentHeatSheet['revisions'], today: string,
  users: Map<number, HeatSource[]>,
) {
  const byId = new Map(rows.map(row => [row.id, row]));
  const active = new Map<string, number>();
  const ids = new Set<string>();
  for (const version of versions) {
    for (const row of users.get(version) ?? []) {
      active.set(row.id, version);
      ids.add(row.id);
    }
  }
  for (const { snapshot } of revisions) {
    if (!snapshot || (snapshot.id && snapshot.id !== sheetId)) continue;
    for (const id of snapshot.adoptions ?? []) ids.add(id);
    for (const scope of snapshot.adoptionScopes ?? []) ids.add(scope.id);
  }
  return [...ids].flatMap(id => {
    const row = byId.get(id);
    const activeId = active.get(id);
    const all = heatApplicationHistory(row ?? { id, json: null }, sheetId, activeId, revisions, today);
    const events = all.filter(event => event.originId && versions.includes(event.originId));
    if (!events.length) return [];
    const number = activeId ? versions.indexOf(activeId) + 1 : undefined;
    const status = number ? 'Vigente · Rev. ' + number
      : events[0].kind === 'Retirada' ? 'Aplicação retirada'
      : events.some(event => event.status === 'Programada') ? 'Aplicação programada'
      : !row ? 'Situação indisponível' : 'Sem aplicação vigente desta medição';
    return [{ id, row, status, events, number }];
  });
}


// Resolve each measurement revision from the saved sheet, independently of send order.
export function applicationRevisions(sheetId: string, revisions: IndependentHeatSheet['revisions'], events: Application[]) {
  const saved = [...revisions].sort((a,b) => b.revision - a.revision)
    .find(entry => entry.snapshot?.quantity && (!entry.snapshot.id || entry.snapshot.id === sheetId));
  if (!saved) return [];
  const sheet: IndependentHeatSheet = { ...saved.snapshot, id: sheetId, revisions };
  const records = heatCollections([independentHeatSource(sheet)]);
  const ids = new Set(events.map(event => event.originId));
  return [...ids].flatMap(id => {
    if (!id) return [];
    const record = linkedHeatCollection(records, sheetId, String(id));
    const quantity = record?.quantity;
    if (!quantity) return [];
    return [{ id, number: collectionVersions(quantity.heatMeasurementTimeline).length,
      snapshot: { quantity, bindingIds: bindingIds(sheet) } }];
  });
}
