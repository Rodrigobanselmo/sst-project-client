export type ReportEvidence = { id: string; label: string };

const technicalTerms: Record<string, string> = {
  NOT_EVALUATED: 'Não avaliada',
  PARTIALLY_EFFECTIVE: 'Parcialmente eficaz',
  NOT_APPLICABLE: 'Não aplicável',
  INEFFECTIVE: 'Ineficaz',
  EFFECTIVE: 'Eficaz',
  PENDING: 'Pendente',
  PROGRESS: 'Iniciado',
  DONE: 'Concluído',
  CANCELED: 'Cancelado',
  REJECTED: 'Rejeitado',
};
const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Presentation only: preserve the original AI text and evidence IDs for saving and validation. */
export function formatEffectivenessReport(
  text: string,
  evidence: ReportEvidence[],
) {
  const seen = new Set<string>();
  const unique = evidence.filter((item) => {
    if (!item.id || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
  const baseLabels = unique.map((item) => ({
    ...item,
    label: item.label.replace(
      /^(Comentário de )(\d{4})-(\d{2})-(\d{2})$/,
      '$1$4/$3/$2',
    ),
  }));
  const totals = new Map<string, number>();
  for (const item of baseLabels)
    if (/^Comentário de \d{2}\/\d{2}\/\d{4}$/.test(item.label))
      totals.set(item.label, (totals.get(item.label) ?? 0) + 1);
  const sequence = new Map<string, number>();
  const labels = new Map(
    baseLabels.map((item) => {
      if ((totals.get(item.label) ?? 0) < 2) return [item.id, item.label];
      const index = (sequence.get(item.label) ?? 0) + 1;
      sequence.set(item.label, index);
      return [item.id, `${item.label} — ${index}`];
    }),
  );
  let formatted = text.replace(
    /\b(?:NOT_EVALUATED|PARTIALLY_EFFECTIVE|NOT_APPLICABLE|INEFFECTIVE|EFFECTIVE|PENDING|PROGRESS|DONE|CANCELED|REJECTED)\b/g,
    (term) => technicalTerms[term],
  );
  // Replace complete references in a single pass: labels cannot be reinterpreted as IDs or status codes.
  if (labels.size) {
    const ids = [...labels.keys()]
      .sort((a, b) => b.length - a.length)
      .map(escapeRegex)
      .join('|');
    formatted = formatted.replace(
      new RegExp(`(?:comentário(?: de)?\\s+)?\\b(${ids})\\b`, 'gi'),
      (_match, id: string) =>
        labels.get(id) ??
        [...labels.entries()].find(
          ([key]) => key.toLowerCase() === id.toLowerCase(),
        )?.[1] ??
        id,
    );
  }
  return {
    text: formatted,
    evidenceLabel: (id: string) =>
      labels.get(id) ?? 'Evidência sem identificação disponível',
  };
}
