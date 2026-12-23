import type { ICompanyExamRiskCoverageItem as Item } from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage.types';

export function reviewSessionItems(items: Item[], retained: Record<string, Item>, details: Record<string, Item>): Item[] {
  const result = new Map(items.map(item => [item.riskId, item]));
  for (const [id, original] of Object.entries(retained)) {
    result.set(id, details[id] ?? result.get(id) ?? original);
  }
  return [...result.values()];
}
