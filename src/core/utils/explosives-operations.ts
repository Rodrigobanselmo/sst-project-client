/** Additional operations from NR-16 Annex I, Quadro 1, e–h; no operational procedures. */
export const EXPLOSIVES_OPERATIONS = {
  DETONATION: {
    code: 'NR16_I_1e',
    letter: 'e',
    label: 'Detonação',
    legacy: 'detonacao',
  },
  MISFIRES: {
    code: 'NR16_I_1f',
    letter: 'f',
    label: 'Verificação de detonações falhadas',
    legacy: 'verificacao de (?:detonacoes|denotacoes) falhadas',
  },
  DESTRUCTION: {
    code: 'NR16_I_1g',
    letter: 'g',
    label: 'Queima e destruição de explosivos deteriorados',
    legacy: 'queima e destruicao de explosivos deteriorados',
  },
  HANDLING: {
    code: 'NR16_I_1h',
    letter: 'h',
    label: 'Manuseio de explosivos',
    legacy: 'manuseio de explosivos',
  },
} as const;
export type ExplosivesOperation = keyof typeof EXPLOSIVES_OPERATIONS;
export type ExplosivesOperationConditions = {
  version: 1;
  operation: ExplosivesOperation;
  involvement?: 'PARTICIPATES' | 'OUTSIDE' | 'UNKNOWN';
  explosiveRisk?: 'YES' | 'NO' | 'UNKNOWN';
};
const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
export function selectedExplosivesOperations(
  activities: any,
): ExplosivesOperation[] {
  if (!Array.isArray(activities)) return [];
  return (Object.keys(EXPLOSIVES_OPERATIONS) as ExplosivesOperation[]).filter(
    (key) =>
      activities.some((a) => {
        if (a?.activityType !== 'PERICULOSIDADE') return false;
        const op = EXPLOSIVES_OPERATIONS[key];
        if (a.normativeCode) return a.normativeCode === op.code;
        const text = normalize(`${a.description || ''} ${a.subActivity || ''}`);
        return new RegExp(
          `(?:^|\\s)${op.letter}\\)\\s*(?:na(?:s)?\\s+)?(?:operac(?:ao|oes) de )?${op.legacy}(?:[.\\s]|$)`,
        ).test(text);
      }),
  );
}
export function validExplosivesOperationConditions(
  value: unknown,
): value is ExplosivesOperationConditions {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const c = value as any;
  return (
    c.version === 1 &&
    Object.prototype.hasOwnProperty.call(EXPLOSIVES_OPERATIONS, c.operation) &&
    Object.keys(c).every((key) =>
      ['version', 'operation', 'involvement', 'explosiveRisk'].includes(key),
    ) &&
    (c.involvement === undefined ||
      ['PARTICIPATES', 'OUTSIDE', 'UNKNOWN'].includes(c.involvement)) &&
    (c.explosiveRisk === undefined ||
      ['YES', 'NO', 'UNKNOWN'].includes(c.explosiveRisk))
  );
}
