import type { Adoption, HeatSource, HeatJob } from './ho-heat-records';

export function heatCoverage(
  rows: HeatSource[],
  sheetId: string | undefined,
  revision: number | undefined,
  decisions: Adoption[],
) {
  const covered = new Set<string>();
  const roster = new Map<string, HeatJob>();
  const byId = new Map<
    string,
    { adopted: boolean; jobs: HeatJob[]; included: Set<string> }
  >();
  let replacements = 0;
  let complete = true;
  for (const row of rows) {
    const current = row.json;
    const origin = current?.fieldOrigin;
    const adopted = !!(
      sheetId &&
      origin?.id === sheetId &&
      origin.revision === revision &&
      current.heatAssessment?.reviewed &&
      current.heatScenarioContext === row.heatScenarioContextCurrent
    );
    const decision = decisions.find((item) => item.id === row.id);
    if (decision && (current?.heatMeasurementTimeline || current?.ibtug))
      replacements++;
    const jobs = new Map<string, HeatJob>();
    const active: HeatJob[] = adopted
      ? (origin.jobs ?? row.coverageJobs ?? [])
      : [];
    for (const job of [...active, ...(row.coverageJobs ?? [])]) {
      jobs.set(job.id, job);
      roster.set(job.id, job);
    }
    const included = new Set(decision?.jobIds ?? active.map((job) => job.id));
    if (!row.coverageJobs || [...included].some((id) => !jobs.has(id)))
      complete = false;
    included.forEach((id) => covered.add(id));
    byId.set(row.id, { adopted, jobs: [...jobs.values()], included });
  }
  const outside = [...roster.values()].filter(
    (job) => !covered.has(job.id) && !job.peers?.some((id) => covered.has(id)),
  ).length;
  return {
    byId,
    total: roster.size,
    covered: covered.size,
    outside,
    replacements,
    complete,
  };
}
