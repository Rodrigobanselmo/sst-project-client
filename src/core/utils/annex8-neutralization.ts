/** Specific professional assessment; never changes the measured vibration result. */
export const ANNEX8_EPI_DECLARATIONS = {
  selection:
    'Confirmo que o EPI é adequado à vibração, à ferramenta, à tarefa e ao trabalhador examinados.',
  performance:
    'Confirmei a capacidade de proteção nas condições reais de uso, considerando as limitações do EPI; não me baseei apenas no CA ou na indicação comercial de antivibração.',
  use: 'Confirmei o ajuste, a compatibilidade com os demais EPIs e o uso durante os períodos de exposição abrangidos.',
  management:
    'Confirmei treinamento, conservação, manutenção e substituição pertinentes ao equipamento.',
};
export type Annex8Neutralization = {
  mode: 'DECLARATORY' | 'DETAILED';
  decision:
    | 'NOT_DEMONSTRATED'
    | 'NOT_NEUTRALIZED'
    | 'REDUCTION'
    | 'NEUTRALIZED';
  epiIds: number[];
  declarations: Record<keyof typeof ANNEX8_EPI_DECLARATIONS, boolean>;
  evidence: string;
  basis: string;
};
export function validAnnex8Neutralization(v: any): v is Annex8Neutralization {
  const keys = Object.keys(ANNEX8_EPI_DECLARATIONS);
  return (
    !!v &&
    typeof v === 'object' &&
    !Array.isArray(v) &&
    ['DECLARATORY', 'DETAILED'].includes(v.mode) &&
    [
      'NOT_DEMONSTRATED',
      'NOT_NEUTRALIZED',
      'REDUCTION',
      'NEUTRALIZED',
    ].includes(v.decision) &&
    Array.isArray(v.epiIds) &&
    v.epiIds.length <= 100 &&
    v.epiIds.every((id: any) => Number.isSafeInteger(id) && id > 0) &&
    new Set(v.epiIds).size === v.epiIds.length &&
    !!v.declarations &&
    typeof v.declarations === 'object' &&
    !Array.isArray(v.declarations) &&
    Object.keys(v.declarations).length === keys.length &&
    keys.every((k) => typeof v.declarations[k] === 'boolean') &&
    ['evidence', 'basis'].every(
      (k) => typeof v[k] === 'string' && v[k].length <= 8000,
    ) &&
    Object.keys(v).every((k) =>
      [
        'mode',
        'decision',
        'epiIds',
        'declarations',
        'evidence',
        'basis',
      ].includes(k),
    )
  );
}
function epiDay(value: unknown): string | null {
  const text =
    value instanceof Date
      ? Number.isFinite(+value)
        ? value.toISOString()
        : ''
      : typeof value === 'string'
        ? value
        : '';
  const day = text.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const parsed = new Date(day + 'T00:00:00Z');
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === day
    ? day
    : null;
}
export function annex8LinkedEpis(row: any) {
  const links = Array.isArray(row?.epiToRiskFactorData)
    ? row.epiToRiskFactorData
    : row?.epis || [];
  return links.map((link: any) => {
    const e = link.epi || link;
    return {
      epiId: link.epiId,
      equipment: e.equipment || '',
      ca: e.ca || '',
      efficientlyCheck: link.efficientlyCheck === true,
      isValid: e.isValid,
      expiredDate: epiDay(e.expiredDate),
      rawSituation: e.rawSituation,
      status: e.status,
      deleted_at: e.deleted_at,
      startDate: link.startDate,
      endDate: link.endDate,
    };
  });
}
/** All listed EPIs must pass. Selecting only a valid subset cannot bypass the gate. */
export function annex8EpiEligibility(
  row: any,
  asOf = new Date().toISOString().slice(0, 10),
) {
  const epis = annex8LinkedEpis(row),
    pending: string[] = [];
  if (!epis.length) pending.push('Vincule ao menos um EPI na coluna EPI.');
  for (const [index, epi] of epis.entries()) {
    const ca = String(epi.ca).trim();
    const label =
      /^\d+$/.test(ca) && !['0', '1', '2'].includes(ca)
        ? 'CA ' + ca
        : 'EPI ' + (index + 1);
    if (
      !Number.isSafeInteger(epi.epiId) ||
      epi.epiId <= 0 ||
      !/^\d+$/.test(ca) ||
      ['0', '1', '2'].includes(ca) ||
      epi.deleted_at ||
      (epi.status && epi.status !== 'ACTIVE') ||
      (epi.startDate &&
        (!epiDay(epi.startDate) || epiDay(epi.startDate)! > asOf)) ||
      (epi.endDate && (!epiDay(epi.endDate) || epiDay(epi.endDate)! < asOf))
    )
      pending.push(
        label +
          ': confira o vínculo ativo de um equipamento com CA identificado.',
      );
    const situation = String(epi.rawSituation || '')
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();
    if (
      epi.isValid !== true ||
      !epi.expiredDate ||
      epi.expiredDate < asOf ||
      (situation && situation !== 'VALIDO')
    )
      pending.push(
        label + ': o CA deve estar válido, com vigência confirmada.',
      );
    if (!epi.efficientlyCheck)
      pending.push(
        label +
          ': marque “Eficaz” no vínculo do EPI após conferir a avaliação.',
      );
  }
  return { eligible: pending.length === 0, pending };
}
export function annex8NeutralizationPending(
  row: any,
  assessment: any,
): string[] {
  const n = assessment?.neutralization;
  if (!n || !['NEUTRALIZED', 'REDUCTION'].includes(n.decision)) return [];
  if (!validAnnex8Neutralization(n))
    return ['Confira a avaliação específica do EPI.'];
  const pending: string[] = [...annex8EpiEligibility(row).pending];
  const linked = annex8LinkedEpis(row);
  if (
    !n.epiIds.length ||
    n.epiIds.some((id) => !linked.some((e: any) => e.epiId === id))
  )
    pending.push('Selecione os EPIs vinculados que foram examinados.');
  if (n.mode === 'DECLARATORY' && !Object.values(n.declarations).every(Boolean))
    pending.push(
      'Confirme os requisitos aplicáveis do checklist declaratório.',
    );
  if (n.mode === 'DETAILED' && (!n.evidence.trim() || !n.basis.trim()))
    pending.push(
      'Identifique os elementos examinados e a fundamentação da avaliação detalhada.',
    );
  return pending;
}
