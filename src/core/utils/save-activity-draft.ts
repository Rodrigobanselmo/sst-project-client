import { benzeneScenarioContext, isBenzeneRisk } from './benzene-assessment';

/** A factual draft may be saved, but never carries forward a stale professional confirmation. */
export function prepareActivityDraftForSave(
  value: any,
  risk: any,
  row: any,
  exposure?: string | null,
) {
  const assessment = value?.benzeneAssessment;
  if (!isBenzeneRisk(risk) || !assessment?.professionalAdopted) return value;
  const current = {
    ...row,
    activities: value,
    exposure: exposure === undefined ? row?.exposure : exposure,
  };
  if (assessment.professionalContext === benzeneScenarioContext(risk, current))
    return value;
  return {
    ...value,
    benzeneAssessment: {
      ...assessment,
      professionalAdopted: false,
      professionalContext: undefined,
      neutralizationContext: undefined,
    },
  };
}

/** Keep the editor and draft alive until persistence is confirmed. Rejections are always handled. */
export async function persistActivityDraft(
  save: () => unknown | Promise<unknown>,
  close: () => void,
) {
  try {
    await save();
    close();
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error };
  }
}
