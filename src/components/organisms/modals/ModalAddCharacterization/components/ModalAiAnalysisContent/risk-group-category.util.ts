import { mapAiRiskTypeToEnum } from './map-ai-risk-type-to-enum.util';

/** Presentation category only; preserves the catalog type and assessment rules. */
export function riskGroupCategory(
  type: string,
  subTypes?: { sub_type?: { name?: string } }[],
) {
  const normalized = type.toUpperCase();
  if (
    normalized === 'PSIC' ||
    (normalized === 'ERG' &&
      subTypes?.some((item) => item.sub_type?.name === 'Psicossociais'))
  )
    return 'PSIC';
  return mapAiRiskTypeToEnum(type);
}
