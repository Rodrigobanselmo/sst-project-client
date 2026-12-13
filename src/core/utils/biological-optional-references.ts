import {
  ActivityTypeEnum,
  RiskFactorActivities,
} from 'core/interfaces/api/IRiskFactors';
import { biologicalReview, BiologicalRiskSource } from './biological-review';
export type OptionalBiologicalReference = RiskFactorActivities & {
  id: string;
  condition: string;
  sources: string[];
  referenceEsocialCode?: string;
};
export function optionalBiologicalReferences(
  risk: BiologicalRiskSource & { id?: string },
): OptionalBiologicalReference[] {
  const value = risk.json?.biologicalOptionalReferences as
    | {
        version?: string;
        identity?: { id?: string; name?: string };
        scenarioSelectionRequired?: boolean;
        references?: OptionalBiologicalReference[];
      }
    | undefined;
  if (
    risk.type !== 'BIO' ||
    biologicalReview(risk)?.legalBasis !== 'UNSPECIFIED' ||
    risk.grauInsalubridade ||
    risk.esocialCode ||
    value?.version !== 'BIO_OPTIONAL_REFERENCES_20261213' ||
    !value.scenarioSelectionRequired ||
    value.identity?.id !== risk.id ||
    value.identity?.name !== risk.name ||
    !Array.isArray(value.references)
  )
    return [];
  if (
    value.references.length !== 2 ||
    new Set(value.references.map((r) => r.id)).size !== 2 ||
    value.references.some(
      (r) =>
        !r.id ||
        !r.description ||
        !r.normativeCode ||
        !r.normativeReference ||
        !r.condition ||
        !Array.isArray(r.subActivities) ||
        r.subActivities.length !== 1 ||
        !r.subActivities[0].description ||
        !Array.isArray(r.sources) ||
        !r.sources.length ||
        r.sources.some(
          (s) => typeof s !== 'string' || !s.startsWith('https://'),
        ) ||
        ![
          ActivityTypeEnum.INSALUBRIDADE,
          ActivityTypeEnum.NOCIVIDADE_PREVIDENCIARIA,
        ].includes(r.activityType!),
    )
  )
    return [];
  const labour = value.references.filter(
    (r) => r.activityType === ActivityTypeEnum.INSALUBRIDADE,
  );
  const social = value.references.filter(
    (r) => r.activityType === ActivityTypeEnum.NOCIVIDADE_PREVIDENCIARIA,
  );
  if (
    labour.length !== 1 ||
    social.length !== 1 ||
    labour[0].grauInsalubridade !== 'MAX' ||
    labour[0].referenceEsocialCode ||
    social[0].grauInsalubridade ||
    social[0].referenceEsocialCode !== '03.01.007'
  )
    return [];
  return value.references;
}
export function scenarioActivityChoice(
  option: RiskFactorActivities,
  subActivity?: string,
) {
  const optional = option as OptionalBiologicalReference;
  return {
    id: option.description + (subActivity || ''),
    description: option.description,
    subActivity,
    activityType: option.activityType,
    ...(option.normativeCode ? { normativeCode: option.normativeCode } : {}),
    ...(option.normativeReference
      ? { normativeReference: option.normativeReference }
      : {}),
    ...(option.grauInsalubridade
      ? { grauInsalubridade: option.grauInsalubridade }
      : {}),
    ...(optional.condition ? { condition: optional.condition } : {}),
    ...(optional.sources ? { sources: optional.sources } : {}),
    ...(optional.referenceEsocialCode
      ? { referenceEsocialCode: optional.referenceEsocialCode }
      : {}),
    ...(optional.id ? { optionalReferenceId: optional.id } : {}),
  };
}
