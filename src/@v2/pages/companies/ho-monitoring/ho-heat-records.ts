import { calculateHeat } from 'core/utils/heat-assessment';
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
export function heatSheetWriter(
  sheet: IndependentHeatSheet,
  endpoint: string,
  post: (
    url: string,
    body: Record<string, unknown>,
  ) => Promise<IndependentHeatSheet>,
) {
  return async (
    quantity: unknown,
    metadata?: {
      name: string;
      riskDataIds: string[];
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

export function heatNameHistory(sheet?: IndependentHeatSheet) {
  return (sheet?.revisions || [])
    .filter(
      (entry, index, entries) =>
        index === 0 || entry.snapshot.name !== entries[index - 1].snapshot.name,
    )
    .map(({ revision, snapshot, actor, createdAt }) => ({
      revision,
      name: snapshot.name,
      actor: actor.name,
      createdAt,
    }));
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
export type Adoption = {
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
    (taken.has(job.id) || job.peers?.some((peer) => taken.has(peer))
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
  current: boolean;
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
        collections.push({
          id: `${source.id}:${entry.revision}`,
          source,
          quantity: {
            ...entry.measurement,
            type: 'HEAT',
            heatResult: entry.engineResult,
            heatReviewAudit: entry.reviewAudit,
            heatMeasurementTimeline: {
              version: 1,
              revision: entry.revision,
              history: corrections,
              recordedAt: entry.recordedAt,
              actorId: entry.actorId,
            },
          },
          current: false,
          corrections,
          actorId: entry.actorId,
          recordedAt: entry.recordedAt,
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
    return collections.reverse();
  });
}

export function heatCollectionStatus(record: HeatCollection) {
  if (!record.current) return 'Coleta anterior';
  if (
    record.quantity.heatAssessment?.reviewed &&
    record.source.heatScenarioContextCurrent &&
    record.quantity.heatScenarioContext !==
      record.source.heatScenarioContextCurrent
  )
    return 'Revisão pendente';
  if (
    record.quantity.heatAssessment?.reviewed &&
    record.quantity.heatReviewAudit
  )
    return 'Revisada';
  const { heatAssessment, measuredOn } = record.quantity;
  if (!heatAssessment) return 'Resultado anterior';
  if (record.corrections.some((entry) => entry.reviewAudit))
    return 'Revisão pendente';
  const result = calculateHeat(heatAssessment);
  return result.nr15.outOfScope ||
    (result.valid && !result.nr15.scopeMissing.length && measuredOn)
    ? 'Aguardando revisão'
    : 'Em preenchimento';
}
