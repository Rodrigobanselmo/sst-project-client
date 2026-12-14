export type ExplosivesLoadingConditions = {
  version: 1;
  involvement?: 'LOADING' | 'OUTSIDE' | 'UNKNOWN';
  explosiveRisk?: 'YES' | 'NO' | 'UNKNOWN';
};
export const isExplosivesLoadingActivity = (a: any) =>
  a?.activityType === 'PERICULOSIDADE' &&
  (a.normativeCode === 'NR16_I_1d' ||
    (!a.normativeCode &&
      /(?:^|\s)d\)\s*(?:na\s+)?(?:operação de )?carregamento de explosivos/i.test(
        `${a.description || ''} ${a.subActivity || ''}`,
      )));
