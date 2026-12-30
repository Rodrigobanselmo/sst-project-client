/** Coal permanence is operation-specific, never inferred from the chemical name. */
export const COAL_PERMANENCE_SOURCES = {
  norm: '/biblioteca/nr15-anexo-13-oficial.pdf#page=1',
  surface: '/biblioteca/nr15-anexo-13-oficial.pdf#page=2',
  sumula47: '/biblioteca/tst-sumulas-anexo14.pdf#page=21',
};
const codes = new Set(['NR15_A13_COAL_UNDERGROUND', 'NR15_A13_COAL_OTHER_UNDERGROUND', 'NR15_A13_COAL_SURFACE']);
function coalChoice(a: any, risk?: any): boolean {
  if (a?.activityType !== 'INSALUBRIDADE') return false;
  return codes.has(a.normativeCode) || (risk?.activities || []).some((ref: any) => ref.activityType === a.activityType && codes.has(ref.normativeCode) && ref.description === a.description && !a.subActivity);
}
export function isCoalAnnex13Operation(value: any, risk?: any): boolean {
  return (value?.activities || []).some((a: any) => coalChoice(a,risk));
}
export type CoalPermanence = { mode: 'NR15_LITERAL' | 'TST' | 'PROFESSIONAL'; exposure: 'HP' | 'HI' | 'O'; professionalResult?: 'MIN' | 'MED' | 'MAX' | 'NONE'; professionalBasis?: string; professionalConclusion?: string };
export function coalPermanenceShapeError(policy: any): string | undefined {
  if (policy === undefined) return;
  if (!policy || typeof policy !== 'object' || Array.isArray(policy) ||
      Object.keys(policy).some(k => !['mode', 'exposure', 'professionalResult', 'professionalBasis', 'professionalConclusion'].includes(k)) ||
      !['NR15_LITERAL', 'TST', 'PROFESSIONAL'].includes(policy.mode) || !['HP', 'HI', 'O'].includes(policy.exposure) ||
      (policy.professionalResult !== undefined && !['MIN','MED','MAX','NONE'].includes(policy.professionalResult)) ||
      ['professionalBasis','professionalConclusion'].some(k => policy[k] !== undefined && (typeof policy[k] !== 'string' || policy[k].length > 8000)))
    return 'Critério de permanência do carvão inválido. Revise a frequência e o critério da conclusão.';
}
export function coalPermanenceAssessment(value: any, exposure: unknown, risk?: any) {
  if (!isCoalAnnex13Operation(value,risk)) return null;
  const policy = value?.annex13Declaration?.coalPermanence;
  const pending = (message: string, narrative = message) => ({ state: 'PENDING' as const, message, narrative });
  if (!policy) return pending('Defina expressamente o critério de permanência do carvão: leitura estrita da NR-15, Súmula 47 do TST ou posicionamento técnico próprio fundamentado.');
  if (coalPermanenceShapeError(policy)) return pending('Revise o critério de permanência do carvão.');
  if (!['HP','HI','O'].includes(String(exposure)) || policy.exposure !== exposure)
    return pending(
      'A frequência de exposição mudou ou não foi caracterizada. Revise novamente a permanência do trabalho e o aceite técnico.',
      'Os elementos relativos à frequência de exposição são insuficientes ou divergentes, impedindo concluir sobre o atendimento ao requisito de trabalho permanente da hipótese normativa examinada.',
    );
  if ((value.activities || []).filter((a: any) => a.activityType === 'INSALUBRIDADE').some((a: any) => !coalChoice(a,risk)))
    return pending('Analise separadamente as hipóteses de carvão e as demais operações para delimitar o requisito de permanência.');
  if (policy.mode === 'PROFESSIONAL') {
    const degree = coalOperationDegree(value, risk);
    if (!policy.professionalResult || !policy.professionalBasis?.trim() || !policy.professionalConclusion?.trim())
      return pending('Defina o resultado técnico e fundamente o posicionamento próprio, com conclusão expressa.');
    if (policy.professionalResult !== 'NONE' && policy.professionalResult !== degree)
      return pending('O grau do posicionamento próprio deve corresponder à operação normativa de carvão examinada. Revise o resultado técnico.');
    return { state: policy.professionalResult === 'NONE' ? 'NOT_CHARACTERIZED' as const : 'CHARACTERIZED' as const, message: '',
      narrative: `A exposição caracterizada é ${exposure === 'HP' ? 'habitual e permanente' : exposure === 'HI' ? 'habitual e intermitente' : 'ocasional'}. ${policy.professionalBasis.trim()}`,
      conclusion: policy.professionalConclusion.trim() };
  }
  if (policy.mode === 'NR15_LITERAL' && exposure !== 'HP') return {
    state: 'NOT_CHARACTERIZED' as const, message: '',
    narrative: `A exposição caracterizada é ${exposure === 'HI' ? 'habitual e intermitente' : 'ocasional'}. Na leitura estrita da NR-15 adotada nesta avaliação, a hipótese de carvão exige trabalho ou atividade permanente, atendido por exposição habitual e permanente.`,
  };
  if (policy.mode === 'TST' && exposure === 'O') return { state: 'NOT_CHARACTERIZED' as const, message: '', narrative: 'A exposição caracterizada é ocasional. Pelo critério adotado da Súmula 47 do TST, a intermitência habitual não se confunde com exposição ocasional. Essa frequência não atende ao requisito de permanência da hipótese de carvão examinada, não caracterizando a insalubridade por essa hipótese.' };
  return { state: 'CHARACTERIZED' as const, message: '', narrative: exposure === 'HI'
    ? 'A exposição habitual e intermitente caracterizada integra a rotina de trabalho. Considerada a Súmula 47 do TST, a intermitência, isoladamente, não afasta o adicional quando presentes as demais condições de insalubridade.'
    : `O trabalho habitual e permanente caracterizado atende ao requisito de permanência da hipótese de carvão do Anexo 13. ${policy.mode === 'TST' ? 'A análise adota o critério jurisprudencial da Súmula 47 do TST.' : 'A análise adota a leitura estrita da NR-15.'}` };
}

/** A completed review is bound to the actual structured frequency; eventual TST reviews can still remain inconclusive. */
export function coalPermanenceReviewError(value: any, exposure: unknown, risk?: any): string | undefined {
  if (!isCoalAnnex13Operation(value,risk)) return;
  const policy = value?.annex13Declaration?.coalPermanence;
  if (!policy || coalPermanenceShapeError(policy)) return 'Defina e revise o critério de permanência do carvão antes de confirmar o aceite.';
  if (!['HP','HI','O'].includes(String(exposure)) || policy.exposure !== exposure)
    return 'A frequência do cenário mudou ou está ausente. Revise novamente a caracterização técnica do carvão.';
}

export function coalPermanenceBasis(value: any) {
  const mode = value?.annex13Declaration?.coalPermanence?.mode;
  return {
    text: mode === 'PROFESSIONAL' ? 'Posicionamento técnico próprio fundamentado, referido à operação de carvão do Anexo 13 da NR-15.' : mode === 'TST' ? 'Permanência examinada à luz do Anexo 13 da NR-15 e da Súmula 47 do TST.' : mode === 'NR15_LITERAL' ? 'Permanência examinada pela leitura estrita do Anexo 13 da NR-15, sem extensão jurisprudencial.' : 'O critério de permanência do trabalho com carvão ainda exige definição expressa.',
    sources: [
      { label: 'NR-15 · Anexo 13 · Carvão · página 1', url: COAL_PERMANENCE_SOURCES.norm },
      { label: 'NR-15 · Anexo 13 · Carvão · superfície · página 2', url: COAL_PERMANENCE_SOURCES.surface },
      ...(mode === 'TST' ? [{ label: 'TST · Súmula 47 · página 21 do exemplar', url: COAL_PERMANENCE_SOURCES.sumula47 }] : []),
    ],
  };
}

/** One normative operation determines the permitted professional degree. */
export function coalOperationDegree(value: any, risk?: any): 'MIN' | 'MED' | 'MAX' | undefined {
  const degrees = [...new Set((value?.activities || []).filter((a: any) => coalChoice(a,risk)).map((a: any) => a.grauInsalubridade || (risk?.activities || []).find((ref: any) => ref.normativeCode === a.normativeCode)?.grauInsalubridade))];
  return degrees.length === 1 && ['MIN','MED','MAX'].includes(String(degrees[0])) ? degrees[0] as 'MIN' | 'MED' | 'MAX' : undefined;
}

/** Deterministic negative route; never applies to missing frequency, mixed operations or own positioning. */
export function isCoalTstOccasionalNegative(value: any, exposure: unknown, risk?: any): boolean {
 return value?.annex13Declaration?.coalPermanence?.mode === 'TST' && exposure === 'O' && coalPermanenceAssessment(value, exposure, risk)?.state === 'NOT_CHARACTERIZED';
}
