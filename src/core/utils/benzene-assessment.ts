import { biologicalEpiEvidence, biologicalProfessionalGuidance } from './biological-annex14';
// Labour classification and prevention are separate contracts. Never infer one from the other.
export const BENZENE_ID = '576dbd4f-314f-4d33-b6db-8937661d3fff';
export const BENZENE_OTHER = 'BENZENE_13_OTHER';
export const BENZENE_SOURCE =
  '/biblioteca/nr15-texto-oficial-2025.pdf#page=101';
export const BENZENE_PREVENTION_SOURCE =
  '/biblioteca/nr15-texto-oficial-2025.pdf#page=104';
export const BENZENE_ACTIVITIES = [
  ['BENZENE_13_COAL_TAR', 'Destilação do alcatrão da hulha.'],
  ['BENZENE_13_PETROLEUM', 'Destilação do petróleo.'],
  [
    'BENZENE_13_CARCINOGENS',
    'Manipulação de alcatrão, breu, betume, antraceno, óleos minerais, óleo queimado, parafina ou outras substâncias cancerígenas afins.',
  ],
  [
    'BENZENE_13_MANUFACTURE',
    'Fabricação de fenóis, cresóis, naftóis, nitroderivados, aminoderivados, derivados halogenados e outras substâncias tóxicas derivadas de hidrocarbonetos cíclicos.',
  ],
  [
    'BENZENE_13_SPRAY',
    'Pintura a pistola com esmaltes, tintas, vernizes e solventes contendo hidrocarbonetos aromáticos.',
  ],
] as const;
/** Explicit catalogue action: adds only missing references, never overwrites existing entries. */
export function missingBenzeneReferences(existing: any[] = []) {
  const references: any[] = BENZENE_ACTIVITIES.map(([normativeCode, description]) => ({ normativeCode, description, activityType: 'INSALUBRIDADE', grauInsalubridade: 'MAX', normativeReference: 'NR-15 · Anexo 13 · Hidrocarbonetos e outros compostos de carbono · Grau máximo', sources: [BENZENE_SOURCE], subActivities: [] }));
  references.push({ normativeCode: BENZENE_OTHER, description: 'Posicionamento técnico próprio sobre o cenário registrado', activityType: 'INSALUBRIDADE', normativeReference: 'Critério profissional — não constitui atividade adicional da norma', sources: [BENZENE_SOURCE], subActivities: [] });
  return references.filter(ref => !existing.some(item => item.normativeCode === ref.normativeCode));
}
export type BenzeneAssessment = {
  review?: { version: 1; accepted: boolean; context: string };
  version: 1;
  professionalMode?: 'CURRENT_OCCUPATIONAL_RISK';
  professionalAdopted?: boolean;
  professionalContext?: string;
  neutralization?: 'NOT_ESTABLISHED' | 'EPI' | 'OTHER_CONTROLS';
  neutralizationBasis?: string;
  neutralizationContext?: string;
  otherControlsEffective?: boolean;
  justification?: string;
  exposure?: 'YES' | 'NO' | 'UNKNOWN';
  controls?: 'NOT_ELIMINATED' | 'ELIMINATED' | 'UNKNOWN';
};
export type BenzenePrevention = {
  version: 1;
  applicability?: 'APPLIES' | 'OUTSIDE_SCOPE' | 'UNKNOWN';
  scopeBasis?: string;
  composition?: string;
  ppeob?: string;
  exposureEvaluation?: string;
  controls?: string;
  healthSurveillance?: string;
  proceduresAndRecords?: string;
};
export function isBenzeneRisk(risk: {
  id?: string;
  cas?: string;
  appendix?: string | null;
}) {
  return (
    risk.id === BENZENE_ID ||
    (risk.cas === '71-43-2' && risk.appendix === '13-A')
  );
}
export function benzeneSelections(value: any): any[] {
  return Array.isArray(value?.activities)
    ? value.activities.filter(
        (a: any) =>
          typeof a?.normativeCode === 'string' &&
          a.normativeCode.startsWith('BENZENE_13_'),
      )
    : [];
}
export function benzeneValidationError(value: any): string | undefined {
  if (!value || typeof value !== 'object') return;
  const selected = benzeneSelections(value);
  if (
    !selected.length &&
    value.benzeneAssessment === undefined &&
    value.benzenePrevention === undefined
  )
    return;
  if (
    !Array.isArray(value.activities) ||
    selected.length !==
      value.activities.filter((a: any) => a?.activityType === 'INSALUBRIDADE')
        .length
  )
    return 'Revise as referências de enquadramento do benzeno.';
  if (
    selected.some(
      (a: any) =>
        a.activityType !== 'INSALUBRIDADE' ||
        ![BENZENE_OTHER, ...BENZENE_ACTIVITIES.map(([code]) => code)].includes(
          a.normativeCode,
        ),
    )
  )
    return 'Referência de benzeno inválida.';
  if (
    new Set(selected.map((a: any) => a.normativeCode)).size !==
      selected.length ||
    (selected.some((a: any) => a.normativeCode === BENZENE_OTHER) &&
      selected.length !== 1)
  )
    return 'Escolha as referências normativas ou a outra hipótese, separadamente.';
  if (
    selected.length &&
    (typeof value.realActivity !== 'string' ||
      !value.realActivity.trim() ||
      value.realActivity.length > 8000)
  )
    return 'Preencha o campo existente de atividade real.';
  const c = value.benzeneAssessment;
  if (c?.review !== undefined && !validBenzeneReview(c.review)) return 'Aceite profissional do benzeno inválido.';
  if (
    c !== undefined &&
    (!c ||
      Array.isArray(c) ||
      c.version !== 1 ||
      (c.professionalMode !== undefined && c.professionalMode !== 'CURRENT_OCCUPATIONAL_RISK') ||
      ['professionalAdopted','otherControlsEffective'].some(k => c[k] !== undefined && typeof c[k] !== 'boolean') ||
      ['professionalContext','neutralizationContext'].some(k => c[k] !== undefined && (typeof c[k] !== 'string' || c[k].length > 64000)) ||
      (c.neutralizationBasis !== undefined && (typeof c.neutralizationBasis !== 'string' || c.neutralizationBasis.length > 8000)) ||
      (c.neutralization !== undefined && !['NOT_ESTABLISHED','EPI','OTHER_CONTROLS'].includes(c.neutralization)) ||
      (c.professionalAdopted === true && (c.professionalMode !== 'CURRENT_OCCUPATIONAL_RISK' || !c.professionalContext?.trim())) ||
      (c.exposure !== undefined &&
        !['YES', 'NO', 'UNKNOWN'].includes(c.exposure)) ||
      (c.controls !== undefined &&
        !['NOT_ELIMINATED', 'ELIMINATED', 'UNKNOWN'].includes(c.controls)) ||
      (c.justification !== undefined &&
        (typeof c.justification !== 'string' || c.justification.length > 8000)))
  )
    return 'Dados de enquadramento do benzeno inválidos.';
  if (
    selected.some((a: any) => a.normativeCode === BENZENE_OTHER) &&
    !c?.justification?.trim()
  )
    return 'Informe a justificativa técnica para a outra hipótese. A atividade real já está no campo acima.';
  const p = value.benzenePrevention;
  if (
    p !== undefined &&
    (!p ||
      Array.isArray(p) ||
      p.version !== 1 ||
      (p.applicability !== undefined &&
        !['APPLIES', 'OUTSIDE_SCOPE', 'UNKNOWN'].includes(p.applicability)) ||
      [
        'scopeBasis',
        'composition',
        'ppeob',
        'exposureEvaluation',
        'controls',
        'healthSurveillance',
        'proceduresAndRecords',
      ].some(
        (k) =>
          p[k] !== undefined &&
          (typeof p[k] !== 'string' || p[k].length > 8000),
      ))
  )
    return 'Dados de gestão e prevenção do Anexo 13-A inválidos.';
}
/** Reuses the current matrix resolver; residual/projection fields never enter the decision. */
export function benzeneCurrentLevel(risk: any, row: any): number | null {
  return biologicalProfessionalGuidance(risk || {}, row || {}).level;
}
const names = (items: any) => (Array.isArray(items) ? items : []).map((x: any) => String(x?.medName || x?.name || x?.recMed?.medName || '').trim()).filter(Boolean).sort();
export function benzeneScenarioContext(risk: any, row: any): string {
  const engs = row?.engs || row?.engineeringMeasures || [];
  return JSON.stringify([
    row?.activities?.realActivity || '', row?.activities?.benzeneAssessment?.justification || '',
    row?.exposure ?? null, benzeneCurrentLevel(risk, row), row?.isQuantity ? null : row?.probability ?? null, risk?.severity ?? null,
    row?.matrixSource || 'SYSTEM', row?.matrixVersionId || null,
    names(row?.generateSources), names(row?.adms || row?.administrativeMeasures),
    engs.map((x: any) => [String(x?.medName || x?.name || x?.recMed?.medName || '').trim(), (x?.engsRiskData?.efficientlyCheck ?? x?.efficientlyCheck) === true]).sort((a: any,b: any) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
    biologicalEpiEvidence(row).signature,
  ]);
}
export function validBenzeneReview(v: any) {
  return !!v && typeof v === 'object' && !Array.isArray(v) && v.version === 1 && typeof v.accepted === 'boolean' && typeof v.context === 'string' && v.context.length <= 100000 && (!v.accepted || !!v.context.length) && Object.keys(v).every(k=>['version','accepted','context'].includes(k));
}
function canonicalReview(v: any): any {
  if (Array.isArray(v)) return v.map(canonicalReview);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>[k,canonicalReview(v[k])]));
  return v;
}
export function benzeneReviewContext(risk: any, row: any) {
  const a=row?.activities || {}; const {review, ...assessment}=a.benzeneAssessment || {};
  return JSON.stringify(canonicalReview({version:1,riskId:risk?.id || row?.riskId,scenario:benzeneScenarioContext(risk,row),activities:a.activities || [],assessment}));
}
export function benzeneReviewAccepted(risk: any, row: any) {
  const v=row?.activities?.benzeneAssessment?.review;
  return validBenzeneReview(v) && v.accepted && v.context===benzeneReviewContext(risk,row);
}
export function evaluateBenzene(value: any, risk?: any, row?: any) {
  if (value?.benzeneAssessment?.review !== undefined && !benzeneReviewAccepted(risk,row?.activities===value ? row : {...row,probability:row?.probability,activities:value})) return {status:'REVIEW_REQUIRED',degree:null,text:'Conclusão de insalubridade pendente de aceite profissional para o cenário atual. Revise e confirme novamente a avaliação.'};
  const selected = benzeneSelections(value);
  const error = benzeneValidationError(value);
  if (error || !selected.length)
    return {
      status: 'PENDING',
      degree: null,
      text:
        error ||
        'Enquadramento pendente: selecione uma referência do Anexo 13 ou a outra hipótese com justificativa.',
    };
  if (selected.some((a: any) => a.normativeCode === BENZENE_OTHER)) {
    const c: BenzeneAssessment = value.benzeneAssessment || { version: 1 };
    const current = { ...row, probability: row?.probability, isQuantity: row?.isQuantity, level: row?.level, activities: value };
    const level = benzeneCurrentLevel(risk, current);
    const pending = (text: string) => ({ status: 'REVIEW_REQUIRED', degree: null, text });
    if (!c.professionalAdopted || c.professionalMode !== 'CURRENT_OCCUPATIONAL_RISK')
      return pending('Posicionamento técnico próprio: revise o cenário e confirme a adoção do critério profissional baseado no risco ocupacional atual. A justificativa, isoladamente, não atribui grau.');
    if (!names(current.generateSources).length || level === null)
      return pending('Complete a fonte geradora e a avaliação do risco ocupacional atual no fluxo existente.');
    if (c.professionalContext !== benzeneScenarioContext(risk, current))
      return pending(current.exposure === 'O'
        ? 'A avaliação atual registra exposição ocasional, e a confirmação anterior não corresponde mais ao cenário. Isso não significa indeferimento por exposição ocasional. Revise as condições de exposição, os controles e a fundamentação e confirme novamente o posicionamento técnico.'
        : 'O cenário, o risco atual ou os controles foram alterados. Revise e confirme novamente o posicionamento técnico.');
    if (level === 6) return pending('A classificação atual exige análise técnica específica antes da conclusão.');
    if (level === 4 || level === 5)
      return { status: 'CHARACTERIZED', degree: 'MAX', text: 'Posicionamento técnico próprio adotado: caracterização em grau máximo (40%) pela análise profissional do cenário registrado e do risco ocupacional atual alto ou muito alto. A neutralização não foi estabelecida nesta avaliação. Um risco residual projetado baixo não altera esta conclusão. Este é o critério profissional expressamente adotado, não uma regra automática de enquadramento prevista no Anexo 13-A.' };
    if (![1,2,3].includes(level)) return pending('Revise a classificação atual antes de concluir.');
    if (c.neutralization && c.neutralization !== 'NOT_ESTABLISHED') {
      if (!c.neutralizationBasis?.trim() || c.neutralizationContext !== benzeneScenarioContext(risk, current))
        return pending('Confirme e fundamente a suficiência dos controles atuais para o cenário; projeções de recomendações não demonstram neutralização.');
      if (c.neutralization === 'EPI') {
        const evidence = biologicalEpiEvidence(current);
        if (!evidence.eligible) return pending('Neutralização por EPI não confirmada. ' + evidence.pending.join(' '));
      } else if (!c.otherControlsEffective || !(names(current.adms || current.administrativeMeasures).length || names(current.engs || current.engineeringMeasures).length))
        return pending('Confirme a implementação, a eficácia e a suficiência das medidas de controle existentes, com fundamentação técnica.');
      return { status: 'NOT_CHARACTERIZED', degree: null, text: 'Posicionamento técnico próprio adotado: neutralização tecnicamente confirmada para o cenário e os controles atuais, com risco ocupacional atual muito baixo, baixo ou moderado. A conclusão se apoia na confirmação fundamentada e nas evidências registradas, não no risco residual projetado. Fundamento da neutralização: ' + c.neutralizationBasis.trim() };
    }
    return { status: 'NOT_CHARACTERIZED', degree: null, text: 'Posicionamento técnico próprio adotado: não caracterizada a equivalência pelo critério profissional de risco ocupacional atual muito baixo, baixo ou moderado. Isso não constitui declaração de neutralização nem regra normativa geral. O risco residual projetado não foi usado na decisão.' };
  }
  if (value.benzeneAssessment?.exposure === 'NO')
    return {
      status: 'NOT_CHARACTERIZED',
      degree: null,
      text: 'Exposição ao benzeno informada como ausente neste cenário. A referência selecionada não caracteriza, sozinha, a insalubridade.',
    };
  if (
    value.benzeneAssessment?.exposure === 'YES' &&
    value.benzeneAssessment?.controls === 'NOT_ELIMINATED'
  )
    return {
      status: 'CHARACTERIZED',
      degree: 'MAX',
      text: 'Insalubridade em grau máximo (40%), pela referência selecionada do Anexo 13 e pelas informações técnicas registradas de exposição comprovada e não eliminada pelos controles. A conclusão se restringe ao cenário informado; o Anexo 13-A não determina o grau.',
    };
  // Selection identifies a maximum-degree reference, not proof of exposure or control efficacy.
  return {
    status: 'REVIEW_REQUIRED',
    degree: 'MAX',
    text: 'Referência de grau máximo (40%) selecionada no Anexo 13. A conclusão depende da comprovação da exposição, da correspondência normativa e da avaliação técnica dos controles; não é atribuída pelo Anexo 13-A.',
  };
}
