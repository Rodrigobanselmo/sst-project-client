import type { Result } from '@v2/services/forms/form-questions-answers/browse-form-questions-answers-risks/service/browse-form-questions-answers-risks.service';

/** Match the privacy population to the probability population, never the visible subset. */
export function resolveRiskResultPrivacy(
  data: Result,
  entityId: string,
  riskId: string,
) {
  const group = data.hierarchyGroups.find(
    (group) =>
      group.hierarchyIds.includes(entityId) &&
      data.groupedEntityRiskMap[group.id]?.[riskId],
  );
  if (group)
    return (
      data.privacyByGroup?.[group.id]?.[riskId] ?? {
        eligible: false,
        minParticipants: 3,
        message:
          'Resultado protegido: não foi possível validar a privacidade do agrupamento.',
      }
    );
  return data.aiEligibilityByEntity?.[entityId]?.[riskId];
}
