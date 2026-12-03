import type { ActionPlanBrowseGroupModel } from '@v2/models/security/models/action-plan/action-plan-browse-group.model';
import type { ActionPlanBrowseResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-result.model';

/** Keep the current priority/order within each risk and use catalog IDs, never labels, as identity. */
export function groupActionPlanApplicationsByRisk(
  group: ActionPlanBrowseGroupModel,
): ActionPlanBrowseGroupModel[] {
  const risks = new Map<string, ActionPlanBrowseResultModel[]>();
  for (const application of group.applications) {
    const entries = risks.get(application.risk.id) ?? [];
    entries.push(application);
    risks.set(application.risk.id, entries);
  }
  return Array.from(risks, ([riskId, applications]) => {
    const first = applications[0];
    const statuses = new Set(
      applications.map((application) => application.status),
    );
    const responsibles = new Set(
      applications.map((application) => application.responsible?.id ?? null),
    );
    const dates = new Set(
      applications.map(
        (application) => application.validDate?.getTime() ?? null,
      ),
    );
    return {
      ...group,
      id: `${group.id}--risk--${riskId}`,
      risks: [first.risk],
      risksCount: 1,
      applications,
      applicationsCount: applications.length,
      status: statuses.size === 1 ? first.status : null,
      statusMultiple: statuses.size > 1,
      responsible: responsibles.size === 1 ? first.responsible : null,
      responsibleMultiple: responsibles.size > 1,
      validDate: dates.size === 1 ? first.validDate : null,
      validDateMultiple: dates.size > 1,
    };
  });
}
