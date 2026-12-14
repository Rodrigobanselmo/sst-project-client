import { ExplosivesAreaFields } from './explosives-area';
export type ExplosivesStorageConditions = ExplosivesAreaFields & {
  version: 1;
  involvement?: 'STORAGE' | 'RISK_AREA' | 'OUTSIDE' | 'UNKNOWN';
  explosiveRisk?: 'YES' | 'NO' | 'UNKNOWN';
  riskAreaConfirmed?: 'YES' | 'NO' | 'UNKNOWN';
};
export const isExplosivesStorageActivity = (a: any) =>
  a?.activityType === 'PERICULOSIDADE' &&
  (a.normativeCode === 'NR16_I_1a' ||
    (!a.normativeCode &&
      /a\)\s*(?:no\s+)?armazenamento de explosivos/i.test(
        `${a.description || ''} ${a.subActivity || ''}`,
      )));
export const isExplosivesPericulosidadeRisk = (risk: {
  otherAppendix?: string | null;
  activities?: any[] | null;
}) =>
  !!risk.otherAppendix?.includes('NR 16 Anexo 1') ||
  !!risk.activities?.some(
    (a) =>
      a.activityType === 'PERICULOSIDADE' &&
      (/^NR16_I_/.test(a.normativeCode || '') ||
        /armazenamento de explosivos/i.test(a.description || '')),
  );
