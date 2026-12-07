/** A URL fornece texto; STabs exige o mesmo tipo numérico das opções. */
export function getActionPlanTabIndex(value: unknown): 1 | 2 | 3 {
  if (value === 3 || value === '3') return 3;
  return value === 2 || value === '2' ? 2 : 1;
}
