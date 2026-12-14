export type ExplosivesTransportConditions = {
  version: 1;
  involvement?: 'TRANSPORT' | 'OUTSIDE' | 'UNKNOWN';
  explosiveRisk?: 'YES' | 'NO' | 'UNKNOWN';
};
export const isExplosivesTransportActivity = (a: any) =>
  a?.activityType === 'PERICULOSIDADE' &&
  (a.normativeCode === 'NR16_I_1b' ||
    (!a.normativeCode &&
      /(?:^|\s)b\)\s*(?:no\s+)?transporte de explosivos/i.test(
        `${a.description || ''} ${a.subActivity || ''}`,
      )));
