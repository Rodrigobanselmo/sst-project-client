import {
  Annex8Neutralization,
  validAnnex8Neutralization,
} from './annex8-neutralization';
/** Professional assessment of the method and representativeness; no inferred efficacy. */
export type Annex8Assessment = {
  version: 1;
  neutralization?: Annex8Neutralization;
  method: 'CONFIRMED' | 'PENDING' | 'INSUFFICIENT';
  representative: 'CONFIRMED' | 'PENDING' | 'INSUFFICIENT';
  reference: string;
  findings: string;
};
export function isAnnex8Risk(risk: any) {
  return (
    risk?.type === 'FIS' &&
    (String(risk.appendix) === '8' || risk.insalubridade === 'VIBRACAO_8')
  );
}
export function validAnnex8Assessment(v: any): v is Annex8Assessment {
  return (
    !!v &&
    typeof v === 'object' &&
    !Array.isArray(v) &&
    v.version === 1 &&
    (v.neutralization === undefined ||
      validAnnex8Neutralization(v.neutralization)) &&
    ['method', 'representative'].every((k) =>
      ['CONFIRMED', 'PENDING', 'INSUFFICIENT'].includes(v[k]),
    ) &&
    ['reference', 'findings'].every(
      (k) => typeof v[k] === 'string' && v[k].length <= 8000,
    ) &&
    Object.keys(v).every((k) =>
      [
        'version',
        'method',
        'representative',
        'reference',
        'findings',
        'neutralization',
      ].includes(k),
    )
  );
}
