import type { calculateHeat } from 'core/utils/heat-assessment';
export function heatComparison(r: ReturnType<typeof calculateHeat>) {
  const { nr9, nr15, nho06 } = r;
  const criteria = [
    {
      name: 'NR-9',
      purpose: 'Prevenção · Anexo III',
      ...nr9,
      reason: nr9.clothingPending
        ? 'Ajuste de manga curta pendente'
        : nr9.band === 'INCONCLUSIVE'
          ? 'Avaliação incompleta'
          : '',
    },
    {
      name: 'NR-15',
      purpose: 'Insalubridade · NHO 06 (2017)',
      ...nr15,
      action: null,
      reason: nr15.outOfScope
        ? 'Fora do escopo'
        : nr15.scopeMissing.length
          ? 'Ver pendências em 3.2'
          : '',
    },
    {
      name: 'NHO 06',
      purpose: 'Higiene ocupacional · 2025',
      ...nho06,
      reason: nho06.band === 'INCONCLUSIVE' ? 'Avaliação incompleta' : '',
    },
  ].map((c) => {
    const reason =
      c.reason ||
      (!r.valid
        ? 'Coleta incompleta'
        : 'band' in c && c.band === 'ACCLIMATIZATION_REQUIRED'
          ? 'Aclimatização pendente'
          : c.limit == null || c.value == null
            ? 'Dados insuficientes'
            : '');
    const margin =
      reason || c.limit == null || c.value == null ? null : c.limit - c.value;
    return { ...c, reason, margin };
  });
  const margins = criteria.flatMap((c) => (c.margin == null ? [] : [c.margin]));
  const min = Math.min(...margins);
  const names = criteria
    .filter(
      (c) =>
        margins.length >= 2 &&
        c.margin != null &&
        Math.abs(c.margin - min) <= 1e-9,
    )
    .map((c) => c.name);
  return {
    criteria,
    names,
    min: names.length ? min : null,
    partial: margins.length < 3,
  };
}

// Display only. This pair is not a candidate for PGR or a pension determination.
export function ltcatComparison(r: ReturnType<typeof calculateHeat>) {
  const { adjustment, value } = r.nho06;
  const { limit } = r.nr15;
  const reason = r.nr15.outOfScope
    ? 'Fora do escopo da NR-15'
    : !r.valid || ![adjustment, value, limit].every(Number.isFinite)
      ? 'Dados insuficientes'
      : '';
  return {
    name: 'LTCAT',
    reason,
    action: null,
    adjustment: reason ? null : adjustment,
    value: reason ? null : value,
    limit: reason ? null : limit,
    margin: reason || limit == null || value == null ? null : limit - value,
  };
}
