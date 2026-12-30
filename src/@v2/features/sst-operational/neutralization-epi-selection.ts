/** Eligibility comes only from the persisted link returned by the assessment query. */
export function canSelectNeutralizationEpi(epi: { checks?: { efficientlyCheck?: unknown } } | null | undefined) {
  return epi?.checks?.efficientlyCheck === true;
}

export function neutralizationEpiSelection(ids: number[], epi: { id: number; checks?: { efficientlyCheck?: unknown } }, checked: boolean) {
  if (checked && !canSelectNeutralizationEpi(epi)) return ids;
  return checked ? [...new Set([...ids, epi.id])] : ids.filter(id => id !== epi.id);
}
