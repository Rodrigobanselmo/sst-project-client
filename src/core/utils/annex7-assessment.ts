export type Annex7Assessment = {
  version: 1;
  inspectedOn: string;
  reference: string;
  inspection: string;
  radiation:
    | 'UNKNOWN'
    | 'UV'
    | 'MICROWAVE'
    | 'LASER'
    | 'BLACK_LIGHT'
    | 'OUTSIDE';
  exposure: 'UNKNOWN' | 'PRESENT' | 'ABSENT';
  protection: 'INSUFFICIENT' | 'ADEQUATE' | 'INADEQUATE';
  protectionAnalysis: string;
  decision: 'AUTO' | 'INCONCLUSIVE' | 'CHARACTERIZED' | 'NOT_CHARACTERIZED';
  basis: string;
  protectionKind?: 'OTHER' | 'EPI' | 'COMBINED';
  epiIds?: number[];
};
export const isAnnex7Risk = (r: any) =>
  r?.type === 'FIS' && String(r.appendix) === '7';
const required = [
  'version',
  'inspectedOn',
  'reference',
  'inspection',
  'radiation',
  'exposure',
  'protection',
  'protectionAnalysis',
  'decision',
  'basis',
];
export function validAnnex7Assessment(a: any): a is Annex7Assessment {
  return (
    !!a &&
    typeof a === 'object' &&
    !Array.isArray(a) &&
    a.version === 1 &&
    required.every((k) => k in a) &&
    Object.keys(a).every((k) =>
      [...required, 'protectionKind', 'epiIds'].includes(k),
    ) &&
    [
      'inspectedOn',
      'reference',
      'inspection',
      'protectionAnalysis',
      'basis',
    ].every((k) => typeof a[k] === 'string' && a[k].length <= 8000) &&
    ['UNKNOWN', 'UV', 'MICROWAVE', 'LASER', 'BLACK_LIGHT', 'OUTSIDE'].includes(
      a.radiation,
    ) &&
    ['UNKNOWN', 'PRESENT', 'ABSENT'].includes(a.exposure) &&
    ['INSUFFICIENT', 'ADEQUATE', 'INADEQUATE'].includes(a.protection) &&
    ['AUTO', 'INCONCLUSIVE', 'CHARACTERIZED', 'NOT_CHARACTERIZED'].includes(
      a.decision,
    ) &&
    (a.protectionKind === undefined ||
      ['OTHER', 'EPI', 'COMBINED'].includes(a.protectionKind)) &&
    (a.epiIds === undefined ||
      (Array.isArray(a.epiIds) &&
        a.epiIds.length <= 100 &&
        a.epiIds.every((id: any) => Number.isSafeInteger(id) && id > 0) &&
        new Set(a.epiIds).size === a.epiIds.length))
  );
}
export function annex7Epis(row: any) {
  const links = Array.isArray(row?.epiToRiskFactorData)
    ? row.epiToRiskFactorData
    : row?.epis || [];
  return links.map((link: any) => {
    const e = link.epi || link;
    const l = link.epiRiskData || link;
    return {
      id: l.epiId || link.epiId || e.id,
      equipment: e.equipment || '',
      ca: e.ca || '',
      effective: (l.efficientlyCheck ?? link.efficientlyCheck) === true,
      active: !e.deleted_at && (!e.status || e.status === 'ACTIVE'),
    };
  });
}
/** Existing controls only. Recommendations and text descriptions never establish implementation. */
export function annex7Measures(row: any) {
  const present = (item: any) => {
    if (!item || item.deleted_at || item.deletedAt || item.isNotAnMeasure)
      return false;
    const value = item.recMed || item;
    const name = value.medName || value.name || value.recName || '';
    return (
      !!name.trim() &&
      !['Não aplicável', 'Não verificada', 'Não implementada'].includes(
        name.trim(),
      )
    );
  };
  const engs = (
    row?.engsToRiskFactorData ||
    row?.engs ||
    row?.engineeringMeasures ||
    []
  ).filter(present);
  const adms = (row?.adms || row?.administrativeMeasures || []).filter(present);
  const epis = annex7Epis(row).filter(
    (e: any) => e.active && e.ca && !['0', '1', '2'].includes(String(e.ca)),
  );
  const labels = [
    engs.length && 'EPC',
    adms.length && 'ADM',
    epis.length && 'EPI',
  ].filter(Boolean);
  return {
    engs,
    adms,
    epis,
    label: labels.length
      ? labels.join(' + ')
      : 'Sem medidas de prevenção existentes',
    kind: epis.length
      ? engs.length || adms.length
        ? 'COMBINED'
        : 'EPI'
      : 'OTHER',
  };
}
export function annex7Expected(a: Annex7Assessment) {
  if (a.radiation === 'UNKNOWN') return null;
  if (
    ['BLACK_LIGHT', 'OUTSIDE'].includes(a.radiation) ||
    a.exposure === 'ABSENT'
  )
    return 'NOT_CHARACTERIZED';
  if (a.exposure !== 'PRESENT') return null;
  return a.protection === 'INADEQUATE'
    ? 'CHARACTERIZED'
    : a.protection === 'ADEQUATE'
      ? 'NOT_CHARACTERIZED'
      : null;
}
export function annex7Missing(a: any, row?: any): string[] {
  if (!validAnnex7Assessment(a))
    return [
      'a identificação da radiação, a avaliação da exposição e da proteção',
    ];
  const missing: string[] = [];
  if (
    row &&
    !row.activities?.realActivity?.trim() &&
    !a.inspection.trim() &&
    !(row.annex10Characterization || []).some((s: any) => s.text?.trim())
  )
    missing.push('a caracterização das condições de trabalho');
  if (a.radiation === 'UNKNOWN')
    missing.push('a identificação da radiação examinada');
  const applicable = ['UV', 'MICROWAVE', 'LASER'].includes(a.radiation);
  if (applicable && a.exposure === 'UNKNOWN')
    missing.push('a determinação da exposição do trabalhador');
  if (applicable && a.exposure === 'PRESENT') {
    if (a.protection === 'INSUFFICIENT')
      missing.push('a avaliação da adequação da proteção');
    if (
      a.protection === 'ADEQUATE' &&
      ['EPI', 'COMBINED'].includes(annex7Measures(row).kind)
    ) {
      const selected = a.epiIds || [],
        epis = annex7Epis(row);
      if (
        !selected.length ||
        selected.some((id) => !epis.some((e: any) => e.id === id && e.active))
      )
        missing.push('a seleção dos EPIs vinculados examinados');
      if (
        a.protection === 'ADEQUATE' &&
        selected.some(
          (id) =>
            !epis.some((e: any) => e.id === id && e.active && e.effective),
        )
      )
        missing.push(
          'a revisão da eficácia dos EPIs selecionados no vínculo do EPI',
        );
    }
  }
  if (a.decision === 'INCONCLUSIVE')
    missing.push('os elementos que sustentem uma decisão técnica conclusiva');
  else if (a.decision !== 'AUTO') {
    if (!a.basis.trim())
      missing.push('a fundamentação da decisão profissional específica');
    const expected = annex7Expected(a);
    if (expected && a.decision !== expected)
      missing.push(
        'uma decisão coerente com a exposição e a proteção examinadas',
      );
  }
  return missing;
}
