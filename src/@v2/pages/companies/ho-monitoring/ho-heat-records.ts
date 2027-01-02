import { heatMeasurement } from 'core/utils/heat-measurement-history';
import { heatEngineChanged } from 'core/utils/heat-engine-change';
import { calculateHeat, emptySensorRow, type HeatAssessment } from 'core/utils/heat-assessment';
import { hasHeatMeasurement } from 'core/utils/heat-measurement-history';

export interface IndependentHeatSheet {
  id: string;
  name: string;
  simulation: boolean;
  riskDataId: string | null;
  revision: number;
  quantity: any;
  riskData?: {
    homogeneousGroup?: {
      name: string;
      characterization?: { name: string };
      environment?: { name: string };
    };
    hierarchy?: { name: string };
  };
  revisions: Array<{
    revision: number;
    action: string;
    actor: { id: number; name: string };
    createdAt: string;
    snapshot: any;
  }>;
}
// Bind the optimistic lock to this editor, never to a background list refresh.
export function nextHeatCollection(previous: {heatAssessment: HeatAssessment; heatCollectors?: {id:number;name:string}[]; selectionReason?: string}) {
  const a = previous.heatAssessment;
  return {
    type: 'HEAT', measuredOn: '', ibtug: '', mw: '', selectedMeasurement: '',
    selectionReason: '',
    heatCollectors: [] as {id:number;name:string}[],
    heatAssessment: {
      ...a, reviewed: false, representative: false, stabilized: false,
      situations: a.situations.map(s => ({
        ...s, directValue: '', declared: false, variableConfirmed: false,
        readings: s.readings.map(() => ''),
        sensors: s.sensors?.map(() => emptySensorRow()),
        samples: s.samples?.map(() => emptySensorRow()),
      })),
    },
  };
}

export function heatSheetWriter(
  sheet: IndependentHeatSheet,
  endpoint: string,
  post: (
    url: string,
    body: Record<string, unknown>,
  ) => Promise<IndependentHeatSheet>,
  collectionRevision?: number,
) {
  return async (
    quantity: unknown,
    metadata?: {
      name: string;
      riskDataIds: string[];
      pendingAdoptions?: Adoption[];
      adoptions: Adoption[];
      withdrawals: Withdrawal[];
      jobEdits: JobEdit[];
    },
  ) => {
    const body = { ...metadata, name: metadata?.name || sheet.name, quantity };
    const saved = sheet.revision
      ? await post(`${endpoint}/${sheet.id}/correction`, {
          ...body,
          revision: sheet.revision,
          ...(collectionRevision != null && { collectionRevision }),
        })
      : await post(endpoint, { ...body, id: sheet.id, simulation: false });
    if (
      saved?.id !== sheet.id ||
      !saved.quantity ||
      !Number.isInteger(saved.revision) ||
      saved.revision < Math.max(1, sheet.revision)
    )
      throw Error(
        'Não foi possível conferir a versão salva. Reabra a ficha antes de continuar.',
      );
    sheet = saved;
    return saved;
  };
}

export function independentHeatSource(sheet: IndependentHeatSheet): HeatSource {
  return {
    id: sheet.id,
    name: sheet.name,
    homogeneousGroupId: '',
    riskFactorGroupDataId: '',
    riskId: '',
    riskFactor: { name: 'Calor', appendix: '3', type: 'FIS' },
    heatScenarioContextCurrent: '',
    json: sheet.quantity,
    fieldSheet: sheet,
  };
}
export function heatBindingName(source: HeatSource) {
  const sheet = source.fieldSheet;
  if (!sheet) return source.name;
  if (!sheet.riskDataId) return 'Sem vínculo';
  const group = sheet.riskData?.homogeneousGroup;
  return (
    group?.characterization?.name ||
    group?.environment?.name ||
    sheet.riskData?.hierarchy?.name ||
    group?.name ||
    'Vínculo indisponível'
  );
}
export type JobEdit = {
  id: string;
  updatedAt: string;
  jobId: string;
  include: boolean;
  confirmed: true;
};
export function editedHeatJobs(row: HeatSource, edits: JobEdit[]): HeatJob[] {
  const jobs: HeatJob[] = row.json?.fieldOrigin?.jobs ?? [];
  const changes = edits.filter((edit) => edit.id === row.id);
  return [
    ...jobs.filter(
      (job) => !changes.some((edit) => edit.jobId === job.id && !edit.include),
    ),
    ...(row.coverageJobs ?? []).filter((job) =>
      changes.some((edit) => edit.jobId === job.id && edit.include),
    ),
  ];
}
export type HeatJob = {
  id: string;
  name: string;
  sector?: string;
  peers?: string[];
};
export type Transfer = {
  id: string;
  updatedAt: string;
  jobId: string;
  confirmed: true;
};
export type Withdrawal = {
  id: string;
  updatedAt: string;
  transfers: Transfer[];
};
export function restorationOptions(
  source: HeatSource,
  selected: HeatSource[],
  sheetId: string | undefined,
  revision: number | undefined,
) {
  const current = (row: HeatSource) =>
    !!sheetId &&
    row.json?.fieldOrigin?.id === sheetId &&
    row.json.fieldOrigin.revision === revision &&
    row.json.heatAssessment?.reviewed &&
    !row.json.fieldOrigin.pending;
  if (!current(source)) return [];
  const others = selected.filter((row) => row.id !== source.id && current(row));
  const taken = new Set<string>(
    others.flatMap((row) =>
      (row.json.fieldOrigin.jobs ?? row.coverageJobs ?? []).map(
        (j: HeatJob) => j.id,
      ),
    ),
  );
  const jobs: HeatJob[] = source.json.fieldOrigin.jobs || [];
  return jobs.flatMap((job) => {
    if (taken.has(job.id)) return [];
    const targets = others.filter(
      (row) =>
        row.updatedAt &&
        row.json.heatScenarioContext === row.heatScenarioContextCurrent &&
        row.json.fieldOrigin.excluded?.some((j: HeatJob) => j.id === job.id) &&
        row.coverageJobs?.some(
          (j) => j.id === job.id && !j.peers?.some((peer) => taken.has(peer)),
        ),
    );
    return targets.length ? [{ job, targets }] : [];
  });
}
export type Adoption = import('core/utils/heat-validity').HeatChange & {
  preserveScope?: boolean;
  entityScope?: boolean;
  id: string;
  updatedAt: string;
  jobIds: string[];
  excludedIds: string[];
  partial: boolean;
};
export const jobNames = (jobs: HeatJob[]) =>
  jobs
    .map((j) => (j.sector ? j.name + ' (' + j.sector + ')' : j.name))
    .join(', ');
export function planHeatAdoption(
  row: HeatSource,
  selected: HeatSource[],
  sheetId: string | undefined,
  revision: number | undefined,
  decisions: Adoption[],
  entityScope = false,
) {
  const taken = new Set<string>();
  for (const source of selected) {
    if (source.id === row.id) continue;
    const current = source.json;
    if (
      sheetId &&
      current?.fieldOrigin?.id === sheetId &&
      current.fieldOrigin.revision === revision &&
      current.heatAssessment?.reviewed
    ) {
      for (const job of current.fieldOrigin.jobs ?? source.coverageJobs ?? [])
        taken.add(job.id);
    }
  }
  for (const decision of decisions) {
    if (decision.id === row.id) break;
    decision.jobIds.forEach((id) => taken.add(id));
  }
  const included: HeatJob[] = [],
    excluded: HeatJob[] = [];
  for (const job of row.coverageJobs || []) {
    (!entityScope && (taken.has(job.id) || job.peers?.some((peer) => taken.has(peer)))
      ? excluded
      : included
    ).push(job);
  }
  return {
    included,
    excluded,
    decision: {
      id: row.id,
      updatedAt: row.updatedAt!,
      jobIds: included.map((job) => job.id),
      excludedIds: excluded.map((job) => job.id),
      partial: !!excluded.length,
      ...(entityScope && {entityScope:true}),
    },
  };
}
export function bindingIds(sheet?: IndependentHeatSheet): string[] {
  return [
    ...new Set<string>(
      [sheet?.riskDataId, ...(sheet?.quantity?.additionalRiskIds || [])].filter(
        Boolean,
      ),
    ),
  ];
}
export interface HeatSource {
  originType?: string;
  homogeneousGroup?: { type?: string | null };
  updatedAt?: string;
  overlapIds?: string[];
  coverageJobs?: HeatJob[];
  activities?: { realActivity?: string };
  hierarchyId?: string | null;
  fieldSheet?: IndependentHeatSheet;
  id: string;
  name: string;
  homogeneousGroupId: string;
  riskFactorGroupDataId: string;
  riskId: string;
  riskFactor: any;
  heatScenarioContextCurrent: string;
  json: any;
}
export interface HeatCollection {
  id: string;
  source: HeatSource;
  quantity: any;
  // The root and each closed collection have independent editable versions.
  collectionRevision?: number;
  snapshotOnly?: boolean;
  current: boolean;
  latestByDate?: boolean;
  corrections: any[];
  actorId: number | null;
  recordedAt: string | null;
}

/** NEW_MEASUREMENT closes a collection; CORRECTION only adds a version to it. */
export function heatCollections(sources: HeatSource[]): HeatCollection[] {
  const sheets = new Set(sources.filter((s) => s.fieldSheet).map((s) => s.id));
  return sources.flatMap((source) => {
    if (!hasHeatMeasurement(source.json)) return [];
    const timeline = source.json.heatMeasurementTimeline;
    const collections: HeatCollection[] = [];
    let corrections: any[] = [];
    for (const entry of timeline?.history || []) {
      if (entry.change === 'CORRECTION') corrections.push(entry);
      if (entry.change === 'NEW_MEASUREMENT') {
        if (sheets.has(entry.fieldOrigin?.id)) {
          corrections = [];
          continue;
        }
        const key = source.fieldSheet && entry.measurement?.heatAssessment ? entry.revision : undefined;
        const quantity = (key != null && source.json.fieldUpdates?.[key]) || archivedHeatQuantity(entry, corrections, source.fieldSheet);
        collections.push({
          id: `${source.id}:${entry.revision}`,
          source, quantity, collectionRevision: key,
          current: false,
          corrections: quantity.heatMeasurementTimeline.history,
          actorId: quantity.heatMeasurementTimeline.actorId,
          recordedAt: quantity.heatMeasurementTimeline.recordedAt,
        });
        corrections = [];
      }
    }
    if (!sheets.has(source.json.fieldOrigin?.id))
      collections.push({
        id: `${source.id}:current`,
        source,
        quantity: source.json,
        current: true,
        corrections,
        actorId: timeline?.actorId ?? null,
        recordedAt: timeline?.recordedAt ?? null,
      });
    // ISO dates sort chronologically. Preserve newest insertion first on ties.
    const ordered = collections.reverse().sort(compareHeatDays);
    if (source.fieldSheet) ordered.forEach((item, i) => { item.latestByDate = i === 0; });
    return ordered;
  });
}

export function compareHeatDays(a: HeatCollection, b: HeatCollection) {
  return (b.quantity.measuredOn || '').localeCompare(a.quantity.measuredOn || '');
}

export function latestHeatCollection(record: HeatCollection) {
  return record.latestByDate ?? record.current;
}

export function heatCollectionStatus(record: HeatCollection) {
  if (!latestHeatCollection(record)) return 'Coleta anterior';
  if (
    record.quantity.heatAssessment?.reviewed &&
    record.source.heatScenarioContextCurrent &&
    record.quantity.heatScenarioContext !==
      record.source.heatScenarioContextCurrent
  )
    return 'Revisão pendente';
  const legal = !!(
    record.quantity.heatAssessment?.reviewed && record.quantity.heatReviewAudit
  );
  const sheet = record.source.fieldSheet;
  const technical = !!(sheet && record.quantity.professionalReview?.audit);
  if (legal && (!sheet || technical)) return 'Revisada';
  if (
    sheet &&
    sheet.revisions.some(
      ({ snapshot }) =>
        (!technical && snapshot.quantity?.professionalReview?.audit) ||
        (!legal && snapshot.quantity?.heatReviewAudit),
    )
  )
    return 'Revisão pendente';
  if (legal || technical) return 'Parcialmente revisada';
  const { heatAssessment, measuredOn } = record.quantity;
  if (!heatAssessment) return 'Resultado anterior';
  if (record.corrections.some((entry) => entry.reviewAudit))
    return 'Revisão pendente';
  const result = record.quantity.heatResult ?? calculateHeat(heatAssessment);
  if (!result.nr15?.scopeMissing) return 'Revisão pendente';
  return result.nr15.outOfScope ||
    (result.valid && !result.nr15.scopeMissing.length && measuredOn)
    ? 'Aguardando revisão'
    : 'Em preenchimento';
}

// The origin stores the global measurement revision, not the sheet edit counter.
export function linkedHeatCollection(records: HeatCollection[], sheetId: string, revision: string) {
  if (!/^[1-9]\d*$/.test(revision)) return;
  const wanted = Number(revision);
  for (const record of records) {
    if (record.source.fieldSheet?.id !== sheetId) continue;
    if (record.quantity.heatMeasurementTimeline?.revision === wanted) return record;
    const index = record.corrections.findIndex(entry => entry.revision === wanted);
    if (index < 0) continue;
    const entry = record.corrections[index];
    const corrections = record.corrections.slice(0, index);
    return {
      ...record, current: false, snapshotOnly: true, corrections, id: sheetId + ':revision:' + revision,
      quantity: archivedHeatQuantity(entry, corrections, record.source.fieldSheet),
      actorId: entry.actorId, recordedAt: entry.recordedAt,
    };
  }
}

// Older corrections omitted the team and technical declaration. Recover only
// the official quantity immediately before the matching archive event. A draft
// save keeps that official quantity alongside (not inside) heatDrafts.
function outgoingSnapshot(sheet: IndependentHeatSheet | undefined, entry: any) {
  if (!sheet || !entry.recordedAt || !entry.replacedAt || !entry.measurement ||
      !Number.isSafeInteger(entry.revision) || entry.revision < 1) return;
  const records = sheet.revisions;
  for (let i = 1; i < records.length; i++) {
    const event = records[i];
    const before = records[i - 1];
    const s = event.snapshot;
    if (event.action !== entry.change || s.draftSave || s.draftDiscarded ||
        s.id !== sheet.id || before.snapshot.id !== sheet.id ||
        before.revision + 1 !== event.revision) continue;
    const key = s.collectionRevision;
    const archived = historyQuantity(s, key).heatMeasurementTimeline?.history?.at(-1);
    if (archived?.revision !== entry.revision || archived.change !== entry.change ||
        archived.replacedAt !== entry.replacedAt) continue;
    const prior = historyQuantity(before.snapshot, key);
    const timeline = prior.heatMeasurementTimeline;
    if (prior.draftOnly || timeline?.revision !== entry.revision ||
        timeline.recordedAt !== entry.recordedAt || timeline.actorId !== entry.actorId ||
        JSON.stringify(heatMeasurement(prior)) !== JSON.stringify(heatMeasurement(entry.measurement))) continue;
    return prior;
  }
}

function archivedHeatQuantity(entry: any, corrections: any[], sheet?: IndependentHeatSheet) {
  // Explicit null and [] are historical decisions, not gaps.
  const fallback = entry.collectors === undefined || entry.professionalReview === undefined
    ? outgoingSnapshot(sheet, entry) : undefined;
  return {
    ...entry.measurement,
    type: 'HEAT',
    heatCollectors: entry.collectors === undefined ? fallback?.heatCollectors ?? [] : entry.collectors ?? [],
    professionalReview: entry.professionalReview === undefined ? fallback?.professionalReview : entry.professionalReview,
    heatResult: entry.engineResult,
    heatReviewAudit: entry.reviewAudit,
    heatMeasurementTimeline: {
      version: 1,
      revision: entry.revision,
      effectiveFrom: entry.effectiveFrom, effectiveThrough: entry.effectiveThrough,
      history: corrections,
      recordedAt: entry.recordedAt,
      actorId: entry.actorId,
    },
  };
}


export function canEditCollection(record: HeatCollection) {
  return !record.snapshotOnly && (record.current || record.collectionRevision != null);
}

export function collectionVersions(timeline: any): number[] {
  if (!timeline?.revision) return [];
  const versions = [timeline.revision];
  for (const item of [...(timeline.history ?? [])].reverse()) {
    if (item.change === 'NEW_MEASUREMENT') break;
    versions.push(item.revision);
  }
  return versions;
}

export function historyQuantity(snapshot: any, key?: number) {
  const root = snapshot?.quantity;
  if (!root || key == null) return root ?? {};
  if (root.fieldUpdates?.[key]) return root.fieldUpdates[key];
  const history = root.heatMeasurementTimeline?.history ?? [];
  const entry = history.find((item: any) => item.change === 'NEW_MEASUREMENT' && item.revision === key);
  return entry ? archivedHeatQuantity(entry, []) : {};
}

export function correctionTargets(rows: HeatSource[], sheetId: string, timeline: any, changed: boolean) {
  const versions = collectionVersions(timeline);
  return rows.flatMap(row => {
    const origin = row.json?.fieldOrigin;
    if (!sheetId || origin?.id !== sheetId || !versions.includes(origin.revision) ||
        !(origin.pending || row.json?.heatAssessment?.reviewed) ||
        (!changed && !origin.pending && origin.revision === timeline.revision)) return [];
    const jobIds: string[] = (origin.jobs ?? []).map((job: HeatJob) => job.id);
    const available = row.coverageJobs ?? [];
    const excludedIds = available.filter(job => !jobIds.includes(job.id)).map(job => job.id);
    const valid = row.updatedAt && Array.isArray(origin.jobs) &&
      (origin.entityScope || jobIds.length) && jobIds.every(id => available.some(job => job.id === id));
    const decision: Adoption | undefined = valid ? {
      id: row.id, updatedAt: row.updatedAt!, jobIds, excludedIds,
      partial: !!excludedIds.length, entityScope: !!origin.entityScope,
      intent: 'CORRECTION', preserveScope: true,
      reason: 'Atualização do resultado após revisão da mesma medição de calor',
    } : undefined;
    return [{ row, decision }];
  });
}

// Resolve the head of the selected collection, even after a date correction.
export function latestHeatRevision(records: HeatCollection[], selected: HeatCollection) {
  const sheetId = selected.source.fieldSheet?.id;
  const revision = selected.quantity.heatMeasurementTimeline?.revision;
  if (!sheetId || !revision) return;
  return records.find(item => item.source.fieldSheet?.id === sheetId &&
    collectionVersions(item.quantity.heatMeasurementTimeline).includes(revision));
}

export function heatRevisionUsers(rows: HeatSource[], sheetId: string, today: string) {
  const groups = new Map<number, HeatSource[]>();
  const seen = new Set<string>();
  for (const row of rows) {
    const q = row.json;
    if (!sheetId || seen.has(row.id) || q?.type !== 'HEAT') continue;
    const timeline = q.heatMeasurementTimeline;
    const previous = timeline?.effectiveFrom > today
      ? timeline.history?.slice().reverse().find((entry: any) =>
          entry.change === 'NEW_MEASUREMENT' && entry.effectiveThrough >= today &&
          (!entry.effectiveFrom || entry.effectiveFrom <= today))
      : null;
    const origin = previous === null ? q.fieldOrigin : previous?.fieldOrigin;
    const measurement = previous === null ? q : previous?.measurement;
    if (origin?.id !== sheetId || origin.pending || !measurement?.heatAssessment?.reviewed ||
        !Number.isSafeInteger(origin.revision)) continue;
    seen.add(row.id);
    const group = groups.get(origin.revision) ?? [];
    group.push(row);
    groups.set(origin.revision, group);
  }
  return groups;
}

// Resolve the official collection from the editor's locked snapshot, never a
// newer list response. The link endpoint accepts no measurement or draft.
export function officialHeatTarget(data: {
  heatScenarioContext?: string; heatScenarioContextCurrent?: string;
  heatIndependent?: boolean; heatFieldOperation?: string; heatEngineChanged?: boolean;
  heatSheetId: string; heatRevisions: IndependentHeatSheet['revisions'];
  heatMeasurementTimeline?: {revision?:number}; heatAssessment?: HeatAssessment;
  heatProfessionalNotes: string; heatCollectors: {id:number}[];
  heatTimeConfirmations: unknown[]; heatBindingIds: string[];
  heatAdoptions: Adoption[]; heatWithdrawals: Withdrawal[]; heatJobEdits: JobEdit[];
}, measuredOn: string, note: string) {
  if (!data.heatIndependent || data.heatFieldOperation !== 'CORRECTION' ||
      data.heatEngineChanged || data.heatTimeConfirmations.length) return;
  const last = data.heatRevisions.reduce<typeof data.heatRevisions[number] | undefined>(
    (latest, row) => !latest || row.revision > latest.revision ? row : latest, undefined);
  const sheet = last?.snapshot as IndependentHeatSheet | undefined;
  const version = data.heatMeasurementTimeline?.revision;
  if (!version || !last || !sheet?.quantity || sheet.id !== data.heatSheetId ||
      sheet.revision !== last.revision || sheet.quantity.draftOnly) return;
  const record = heatCollections([independentHeatSource(sheet)]).find(
    item => item.quantity.heatMeasurementTimeline?.revision === version);
  const q = record?.quantity;
  if (!record || !q?.heatReviewAudit?.actorId || !q.professionalReview?.audit?.actorId ||
      (data.heatScenarioContextCurrent || data.heatScenarioContext || '') !== (q.heatScenarioContext || '') ||
      !q.heatAssessment?.reviewed || !measuredOn || measuredOn !== q.measuredOn ||
      note !== (q.selectionReason ?? '') || data.heatProfessionalNotes !== (q.professionalReview.notes ?? '') ||
      JSON.stringify(data.heatCollectors.map(c => c.id)) !== JSON.stringify((q.heatCollectors ?? []).map((c:{id:number}) => c.id))) return;
  const basis = (a?: HeatAssessment) => JSON.stringify({...a, reviewed: undefined});
  if (basis(data.heatAssessment) !== basis(q.heatAssessment)) return;
  return {
    revision: last.revision, name: sheet.name, simulation: sheet.simulation,
    ...(record.collectionRevision != null && {collectionRevision: record.collectionRevision}),
    riskDataIds: data.heatBindingIds, adoptions: data.heatAdoptions,
    withdrawals: data.heatWithdrawals, jobEdits: data.heatJobEdits,
  };
}

export function officialHeatApplication(data: Parameters<typeof officialHeatTarget>[0], measuredOn: string, note: string) {
  return data.heatAdoptions.length ? officialHeatTarget(data, measuredOn, note) : undefined;
}

export const replacementReason = 'Substituição do resultado vigente';
export function heatApplicationChange(item: Adoption, change: import('core/utils/heat-validity').HeatChange): Adoption {
  const reason = change.reason?.trim() ? change.reason : undefined;
  return {
    ...item, ...change,
    previousEndOn: change.intent === 'NEW_MEASUREMENT' ? change.previousEndOn : undefined,
    reason: change.intent === 'CORRECTION' ? reason ?? replacementReason : reason,
  };
}

// Drafts omit attestations by design. Use the complete official record only
// when the draft has no independent content. Never merge audits into edits.
export function activeHeatDraft(item: HeatCollection) {
  const {source,quantity:q,collectionRevision}=item;
  const draft=source.json?.heatDrafts?.[collectionRevision ?? 'current'];
  if (!draft || !source.fieldSheet || !q?.heatMeasurementTimeline?.revision ||
    !q.heatAssessment || !draft.heatAssessment || heatEngineChanged(q) ||
    draft.adoptionDraft || q.adoptionDraft) return draft;
  const content=(v:any)=>JSON.stringify([
    heatMeasurement({...v,heatAssessment:{...v.heatAssessment,reviewed:false}}),
    v.draftName ?? source.fieldSheet?.name,
    v.draftBindingIds ?? bindingIds(source.fieldSheet),
    (v.heatCollectors??[]).map((c:{id:number})=>c.id),
    v.professionalReview?.notes??'',
    v.heatMeasurementTimeline?.timeAdjustments??[],
    v.heatResult?.version,
  ]);
  return content(draft)===content(q)?undefined:draft;
}
