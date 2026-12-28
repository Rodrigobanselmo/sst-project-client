import type { RiskInventoryUnit } from '@v2/services/security/risk-inventory/risk-inventory.types';

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR');

/** Filter complete inventory units; never change their risk rows or composition. */
export function filterRiskInventoryUnits(
  units: RiskInventoryUnit[],
  query: string,
): RiskInventoryUnit[] {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return units;
  return units.filter((unit) => {
    const text = normalize(
      [unit.name, ...unit.scope, ...unit.rows.map((row) => row.originText)]
        .filter(Boolean)
        .join(' '),
    );
    return terms.every((term) => text.includes(term));
  });
}
