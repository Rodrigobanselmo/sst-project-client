export type ExplosivesPrimingConditions = {
  version: 1;
  involvement?: 'PRIMING' | 'OUTSIDE' | 'UNKNOWN';
  explosiveRisk?: 'YES' | 'NO' | 'UNKNOWN';
};
export const isExplosivesPrimingActivity = (a: any) =>
  a?.activityType === 'PERICULOSIDADE' &&
  (a.normativeCode === 'NR16_I_1c' ||
    (!a.normativeCode &&
      /(?:^|\s)c\)\s*(?:na\s+)?(?:operação de )?escorva (?:dos )?cartuchos de explosivos/i.test(
        `${a.description || ''} ${a.subActivity || ''}`,
      )));
