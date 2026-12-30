/** Shared deterministic NR-15 Annex 14 contract. Keep client copy identical. No PGR/PPP inference. */
export type Answer = 'YES' | 'NO' | 'UNKNOWN';
export type BiologicalOperation = {
  code: string;
  activityConfirmed?: Answer;
  contactConfirmed?: Answer;
  settingConfirmed?: Answer;
  specificConfirmed?: Answer;
  routine?: 'CONTINUOUS' | 'INTERMITTENT' | 'EVENTUAL' | 'UNKNOWN';
  kind?: 'URBAN' | 'SANITARY';
  cleaningConfirmed?: Answer;
  wasteCollectionConfirmed?: Answer;
  publicCollective?: Answer;
  largeCirculation?: Answer | 'DISPUTED';
  circulationBasis?: string;
  circulationBasisSource?: 'REAL_ACTIVITY' | 'CUSTOM';
  isolationContact?: Answer;
  neutralization?: 'NOT_ESTABLISHED' | 'CLAIMED' | 'ESTABLISHED';
  neutralizationBasis?: string;
  neutralizationEpiSignature?: string;
};
export type BiologicalConditions = {
  version: 1 | 2;
  professionalReview?: { version: 1; accepted: boolean; context: string };
  interpretation?: 'TST_448_II' | 'NR15_LITERAL';
  conclusionMode?: 'NR15_LITERAL' | 'TST' | 'PROFESSIONAL';
  professionalBasis?: string;
  professionalSanitaryInterpretation?: 'TST_448_II' | 'WITHOUT_448';
  professionalDivergenceBasis?: string;
  professionalConclusion?: string;
  professionalResult?: 'MED' | 'MAX' | 'NONE';
  literalBasis?: string;
  notes?: string;
  references?: string;
  operations: BiologicalOperation[];
};
export const BIOLOGICAL_SOURCES = {
  annex: '/biblioteca/nr15-anexo-14-oficial.pdf#page=1',
  general: '/biblioteca/nr15-texto-oficial-2025.pdf#page=2',
  sumula47: '/biblioteca/tst-sumulas-anexo14.pdf#page=21',
  sumula80: '/biblioteca/tst-sumulas-anexo14.pdf#page=29',
  sumula289: '/biblioteca/tst-sumulas-anexo14.pdf#page=94',
  sumula448: '/biblioteca/tst-sumulas-anexo14.pdf#page=163',
};
export function biologicalSourceLabel(url: string): string {
  const labels = ['NR-15, Anexo 14 — p. 1', 'NR-15, item 15.4 — p. 2', 'Súmula 47 — p. 21', 'Súmula 80 — p. 29', 'Súmula 289 — p. 94', 'Súmula 448, II — p. 163'];
  return labels[Object.values(BIOLOGICAL_SOURCES).indexOf(url)] || url;
}
export const BIOLOGICAL_HYPOTHESES = [
  ['Pacientes em isolamento e objetos não esterilizados', 'Isolamento por doença infectocontagiosa ou objetos de seu uso sem esterilização prévia', 'MAX'],
  ['Materiais de animais infectados', 'Animal portador de doença infectocontagiosa e materiais descritos no Anexo 14', 'MAX'],
  ['Esgotos em galerias e tanques', 'Contato com esgoto em galeria ou tanque, sem equiparar qualquer efluente', 'MAX'],
  ['Lixo urbano e análise específica de sanitários', 'Coleta ou industrialização de lixo urbano efetivamente realizada', 'MAX'],
  ['Cuidados da saúde humana', 'Contato com pacientes ou manuseio de objetos de seu uso sem esterilização prévia', 'MED'],
  ['Atendimento e tratamento de animais', 'Contato com animais no atendimento ou tratamento', 'MED'],
  ['Animais de laboratório para soros e vacinas', 'Animais destinados ao preparo de soro, vacinas ou outros produtos', 'MED'],
  ['Laboratórios de análise clínica e histopatologia', 'Pessoal técnico em contato pertinente às análises clínicas ou histopatologia', 'MED'],
  ['Autópsia, anatomia e histoanatomopatologia', 'Pessoal técnico em contato pertinente às atividades do gabinete', 'MED'],
  ['Cemitérios — exumação', 'Exumação de corpos efetivamente realizada', 'MED'],
  ['Estábulos e cavalariças', 'Contato pertinente às atividades de estábulos ou cavalariças', 'MED'],
  ['Resíduos de animais deteriorados', 'Resíduos de animais efetivamente deteriorados', 'MED'],
].map(([title, condition, degree], i) => ({
  code: `NR15_14_${String(i + 1).padStart(2, '0')}`,
  title,
  condition,
  degree: degree as 'MED' | 'MAX',
}));
export const BIOLOGICAL_SCOPE: Record<string, string[]> = {
  '8158db40-d965-4013-8e03-4ebf796759ce': ['NR15_14_05'],
  'f71aed84-f6ab-4bc3-8588-33da30ce126f': ['NR15_14_08'],
  'bd896be5-40e0-44d6-b14a-920655f785a2': ['NR15_14_02'],
  'ad2a2f10-16e2-4666-9dd1-b91e82495fff': ['NR15_14_10'],
  '11a13ffc-c394-4439-ac5b-ebd350eb6815': ['NR15_14_07'],
  '5771e731-f893-4e9f-ba84-7919faa33aab': ['NR15_14_03'],
  '99203bef-d9f3-43e7-bfa6-35548cc558e7': ['NR15_14_11'],
  '8a588cf3-60e6-4602-aec7-4772ef6c8c6d': ['NR15_14_09'],
  'dfda2d70-88c5-4e0a-89f6-a5090393e9a3': ['NR15_14_06'],
  '3716369b-1a0a-4027-8f00-843e91ca047b': ['NR15_14_05'],
  'b39f5322-348d-4ee7-ab4a-a198299574ee': ['NR15_14_08'],
  '816f5007-6948-4fba-8f6a-d2fc66bc11b8': ['NR15_14_04'],
  '3b94ba54-9da3-49e9-879b-98aa41f82324': ['NR15_14_01'],
  '53a2579b-59b3-4bc4-a098-57e11d249f1e': ['NR15_14_12'],
  '654ffdc6-14fc-4974-a105-8dfa684a47b8': ['NR15_14_SANITARY_448_II'],
};
export function biologicalHypothesis(code: string) {
  const canonical = code === 'NR15_14_SANITARY_448_II' ? 'NR15_14_04' : code;
  const h = BIOLOGICAL_HYPOTHESES.find((h) => h.code === canonical);
  return h ? { ...h, code } : undefined;
}
/** Resolve the healthcare branch from confirmed facts without rewriting the saved reference. */
export function biologicalEffectiveHypothesis(code: string, conditions?: BiologicalConditions, risk?: any) {
  const isolation = code === 'NR15_14_05' && risk?.grauInsalubridade === 'MAX';
  return biologicalHypothesis(isolation ? 'NR15_14_01' : code);
}
/** Display/report projection only: retain the original selection and audit history in storage. */
export function biologicalScenarioActivity(activity: any, conditions?: BiologicalConditions, risk?: any) {
  if (activity?.activityType !== 'INSALUBRIDADE' || activity.normativeCode !== 'NR15_14_05') return activity;
  const h = biologicalEffectiveHypothesis(activity.normativeCode, conditions, risk)!;
  if (h.code === activity.normativeCode) return activity;
  return { ...activity, normativeCode: h.code, grauInsalubridade: h.degree, normativeReference: 'NR-15 · Anexo 14 · Agentes biológicos · Grau máximo', subActivity: 'Pacientes em isolamento por doenças infectocontagiosas, bem como objetos de seu uso, não previamente esterilizados.', description: 'Trabalho ou operações, em contato permanente com:', condition: h.condition };
}
const wasteCode = (code: string) => ['NR15_14_04', 'NR15_14_SANITARY_448_II'].includes(code);
export function biologicalCodes(risk: any): string[] {
  if (risk?.type && risk.type !== 'BIO') return [];
  return BIOLOGICAL_SCOPE[risk?.id] || [];
}
/** Allowed positive results come from the agent catalogue and its normative scope. */
export function biologicalAllowedDegrees(risk: any, activities?: any): ('MED' | 'MAX')[] {
  const codes: string[] = risk ? biologicalCodes(risk) : (activities?.activities || []).filter((s: any) => s.activityType === 'INSALUBRIDADE').map((s: any) => s.normativeCode);
  const degrees = [...new Set(codes.map((code: string) => biologicalHypothesis(code)?.degree).filter((degree): degree is 'MED' | 'MAX' => !!degree))];
  if (codes.includes('NR15_14_05')) return risk?.grauInsalubridade === 'MAX' ? ['MAX'] : ['MED'];
  return degrees.filter(degree => !risk?.grauInsalubridade || risk.grauInsalubridade === degree);
}
/** Occupational matrix guidance only; never changes normative/TST conclusions or probability. */
export function biologicalProfessionalGuidance(risk: any, row: any): { level: number | null; suggested: 'MED' | 'MAX' | 'NONE' | null } {
  const valid = (v: any): v is number => Number.isInteger(v) && v >= 1 && v <= 6;
  let level: number | null = null;
  if (row?.isQuantity) level = valid(row.level) ? row.level : null;
  else if (row?.matrixSource === 'CUSTOM' && row?.matrixVersionId) {
    level = valid(row.resolvedLegacyBand) ? row.resolvedLegacyBand : valid(row.level) ? row.level : null;
  } else {
    const severity = risk?.severity ?? row?.evaluatedSeverity;
    const probability = row?.probability;
    // Canonical SimpleSST qualitative matrix, mirrored by API/client matrix resolvers.
    const matrix = [[2,3,4,5,5],[2,3,3,4,5],[2,2,3,3,4],[1,2,2,3,3],[1,1,2,2,2]];
    if (Number.isInteger(severity) && severity >= 1 && severity <= 5 && Number.isInteger(probability) && probability >= 1 && probability <= 5) level = matrix[5 - probability][severity - 1];
  }
  const degrees = biologicalAllowedDegrees(risk);

  return { level, suggested: level === 1 || level === 2 ? 'NONE' : (level === 4 || level === 5) && degrees.length === 1 ? degrees[0] : null };
}
export function biologicalProfessionalDiverges(risk: any, row: any, result: BiologicalConditions['professionalResult']): boolean {
  const suggested = biologicalProfessionalGuidance(risk, row).suggested;
  return !!suggested && !!result && result !== suggested;
}
/** Editable drafts grounded in the completed assessment. Never invents an override justification. */
export function biologicalProfessionalTextSuggestion(risk: any, row: any, conditions: BiologicalConditions): { basis: string; conclusion: string; warning: string } {
  const empty = (warning: string) => ({ basis: '', conclusion: '', warning });
  const chosen = conditions.professionalResult;
  if (!chosen) return empty('Defina o resultado técnico para sugerir o texto.');
  if (chosen !== 'NONE' && !biologicalAllowedDegrees(risk).includes(chosen)) return empty('Revise o grau permitido pelo cadastro do agente.');
  if (!row?.activities?.realActivity?.trim() || !validBiologicalActivities({ ...row.activities, biologicalConditions: conditions }, risk)) return empty('Revise a atividade e as condições do enquadramento. Os campos de texto permanecem livres para redação própria.');
  const selected = (row.activities.activities || []).filter((a: any) => a.activityType === 'INSALUBRIDADE' && biologicalCodes(risk).includes(a.normativeCode));
  if (!selected.length) return empty('Selecione a hipótese examinada. Os campos de texto permanecem livres para redação própria.');
  const paragraphs: string[] = [];
  for (const activity of selected) {
    const h = biologicalEffectiveHypothesis(activity.normativeCode, conditions, risk)!;
    const o = conditions.operations.find(o => o.code === activity.normativeCode);
    if (!o || !o.routine || o.routine === 'UNKNOWN') return empty('Complete a caracterização do contato. Os campos de texto permanecem livres para redação própria.');
    const sanitary = wasteCode(h.code) && o.kind === 'SANITARY';
    if (sanitary && !conditions.professionalSanitaryInterpretation) return empty('Defina expressamente se considera a Súmula 448, II, neste posicionamento. A seleção de outro critério não é reaproveitada.');
    const facts: [Answer | 'DISPUTED' | undefined, string][] = [[o.contactConfirmed, 'contato efetivo'], ...(conditions.version === 1 ? [[o.activityConfirmed, 'atividade examinada'], [o.settingConfirmed, 'contexto da atividade']] as [Answer, string][] : [])];
    if (sanitary) facts.push([o.cleaningConfirmed, 'higienização de sanitários'], [o.wasteCollectionConfirmed, 'coleta dos respectivos resíduos'], [o.publicCollective, 'uso público ou coletivo'], [o.largeCirculation, 'grande circulação']);
    else if (!(h.code === 'NR15_14_01' && risk?.grauInsalubridade === 'MAX')) facts.push([o.specificConfirmed, h.condition]);
    if (facts.some(([v]) => !v || v === 'UNKNOWN' || v === 'DISPUTED')) return empty('Complete ou revise o enquadramento: ' + facts.filter(([v]) => !v || v === 'UNKNOWN' || v === 'DISPUTED').map(([, name]) => name).join('; ') + '. Os campos de texto permanecem livres para redação própria.');
    const denied = facts.filter(([v]) => v === 'NO').map(([, name]) => name);
    const neutralized = o.neutralization === 'ESTABLISHED' && biologicalEpiEvidence(row).eligible && o.neutralizationEpiSignature === biologicalNeutralizationSignature(row, o) && !!o.neutralizationBasis?.trim();
    if (!o.neutralization || o.neutralization === 'CLAIMED' || (o.neutralization === 'ESTABLISHED' && !neutralized)) return empty('Revise a avaliação técnica de neutralização. Não é presumida eficácia do conjunto de EPIs.');
    const withoutExtension = sanitary && conditions.professionalSanitaryInterpretation === 'WITHOUT_448';
    if ((chosen !== 'NONE' && (denied.length || neutralized || withoutExtension)) || (chosen === 'NONE' && !denied.length && !neutralized && !withoutExtension)) return empty('O resultado técnico escolhido exige análise específica em relação às condições caracterizadas. O risco ocupacional, isoladamente, não fundamenta a conclusão. Redija livremente sua fundamentação e conclusão.');
    const frequency = o.routine === 'CONTINUOUS' ? 'habitual e permanente' : o.routine === 'INTERMITTENT' ? 'habitual e intermitente' : 'ocasional';
    const description = denied.length
      ? 'A caracterização não confirmou ' + denied.join(' e ') + ', condição necessária à hipótese examinada no Anexo 14 da NR-15.'
      : sanitary ? 'A atividade caracterizada compreende a higienização de instalações sanitárias de uso público ou coletivo de grande circulação, a coleta dos respectivos resíduos e o contato efetivo com essas instalações ou materiais.'
      : o.kind === 'URBAN' ? 'A atividade caracterizada consiste na coleta ou industrialização de lixo urbano, com contato efetivo pertinente às operações previstas no Anexo 14 da NR-15.'
      : h.code === 'NR15_14_05' ? 'A caracterização compreende cuidados da saúde humana, com contato com pacientes ou objetos de seu uso sem esterilização prévia, hipótese prevista no Anexo 14 da NR-15. A hipótese examinada é de cuidados da saúde humana, em grau médio (20%).'
      : 'A atividade e o contato caracterizados correspondem à hipótese de ' + h.title.toLowerCase() + ', prevista no Anexo 14 da NR-15.';
    paragraphs.push(description + ' O contato caracterizado é ' + frequency + '.');

    if (sanitary && conditions.professionalSanitaryInterpretation === 'TST_448_II') paragraphs.push('Considerando expressamente a Súmula 448, II, do TST, a higienização de instalações sanitárias de uso público ou coletivo de grande circulação e a respectiva coleta de lixo recebem o tratamento previsto no Anexo 14 da NR-15 para o lixo urbano, desde que presentes as condições caracterizadas.');
    if (withoutExtension) paragraphs.push('A atividade examinada consiste na higienização de sanitários e na coleta dos respectivos resíduos; esses serviços não correspondem à própria coleta ou industrialização de lixo urbano descrita no Anexo 14 da NR-15.');
    paragraphs.push(neutralized ? 'A análise técnica confirmou a suficiência do conjunto de EPIs para neutralizar este contato: ' + o.neutralizationBasis!.trim() : 'A avaliação das medidas de controle não demonstrou eliminação ou neutralização da insalubridade.');
  }
  const basis = paragraphs.join(' ');
  const conclusion = chosen === 'NONE'
    ? 'Conclui-se pela não caracterização da insalubridade na atividade e nas condições avaliadas, pelos fundamentos técnicos descritos nesta avaliação.'
    : 'Conclui-se pela caracterização da insalubridade em grau ' + (chosen === 'MAX' ? 'máximo (40%)' : 'médio (20%)') + ' na atividade e nas condições avaliadas.';
  if (basis.length > 8000) return empty('A fundamentação do enquadramento excede o espaço da sugestão. Redija uma síntese técnica preservando os fatos relevantes.');
  return { basis, conclusion, warning: '' };
}
export type BiologicalStatus = 'CHARACTERIZED' | 'NOT_CHARACTERIZED' | 'INSUFFICIENT' | 'REVIEW';
export type BiologicalResult = {
  status: BiologicalStatus;
  degree: 'MED' | 'MAX' | null;
  headline: string;
  conclusion: string;
  basis: string;
  pending: string[];
  sources: string[];
  comparison?: string;
  operations: {
    code: string;
    title: string;
    status: BiologicalStatus;
    degree: 'MED' | 'MAX' | null;
    reason: string;
    literal?: boolean;
  }[];
};
const object = (v: any) => !!v && typeof v === 'object' && !Array.isArray(v);
const answer = (v: any) => v === undefined || ['YES', 'NO', 'UNKNOWN'].includes(v);
const text = (v: any) => v === undefined || (typeof v === 'string' && v.length <= 8000);
const keys = (v: any, allowed: string[]) => Object.keys(v).every((k) => allowed.includes(k));
export function validBiologicalConditions(c: any): c is BiologicalConditions {
  return (
    object(c) &&
    keys(c, ['professionalReview', 'version', 'interpretation', 'conclusionMode', 'professionalBasis', 'professionalSanitaryInterpretation', 'professionalDivergenceBasis', 'professionalConclusion', 'professionalResult', 'literalBasis', 'notes', 'references', 'operations']) &&
    [1, 2].includes(c.version) &&
    (c.professionalReview === undefined || (object(c.professionalReview) && keys(c.professionalReview, ['version','accepted','context']) && c.professionalReview.version===1 && typeof c.professionalReview.accepted==='boolean' && typeof c.professionalReview.context==='string' && c.professionalReview.context.length<=64000)) &&
    (c.interpretation === undefined || ['TST_448_II', 'NR15_LITERAL'].includes(c.interpretation)) &&
    (c.conclusionMode === undefined || ['NR15_LITERAL', 'TST', 'PROFESSIONAL'].includes(c.conclusionMode)) &&
    (c.professionalResult === undefined || ['MED', 'MAX', 'NONE'].includes(c.professionalResult)) &&
    (c.professionalSanitaryInterpretation === undefined || ['TST_448_II', 'WITHOUT_448'].includes(c.professionalSanitaryInterpretation)) &&
    ['literalBasis', 'professionalBasis', 'professionalDivergenceBasis', 'professionalConclusion', 'notes', 'references'].every((k) => text(c[k])) &&
    Array.isArray(c.operations) &&
    c.operations.length <= 12 &&
    new Set(c.operations.map((o: any) => o?.code)).size === c.operations.length &&
    c.operations.every(
      (o: any) =>
        object(o) &&
        keys(o, [
          'code',
          'activityConfirmed',
          'contactConfirmed',
          'settingConfirmed',
          'specificConfirmed',
          'routine',
          'kind',
          'cleaningConfirmed',
          'wasteCollectionConfirmed',
          'publicCollective',
          'largeCirculation',
          'circulationBasis',
          'circulationBasisSource',
          'isolationContact',
          'neutralization',
          'neutralizationBasis',
          'neutralizationEpiSignature',
        ]) &&
        !!biologicalHypothesis(o.code) &&
        (c.version === 1 || (o.activityConfirmed === undefined && o.settingConfirmed === undefined)) &&
        (o.circulationBasisSource === undefined || o.kind === 'SANITARY') &&
        ['activityConfirmed', 'contactConfirmed', 'settingConfirmed', 'specificConfirmed', 'cleaningConfirmed', 'wasteCollectionConfirmed', 'publicCollective', 'isolationContact'].every((k) =>
          answer(o[k]),
        ) &&
        (answer(o.largeCirculation) || o.largeCirculation === 'DISPUTED') &&
        (o.routine === undefined || ['CONTINUOUS', 'INTERMITTENT', 'EVENTUAL', 'UNKNOWN'].includes(o.routine)) &&
        (o.kind === undefined || ['URBAN', 'SANITARY'].includes(o.kind)) &&
        (o.neutralization === undefined || ['NOT_ESTABLISHED', 'CLAIMED', 'ESTABLISHED'].includes(o.neutralization)) &&
        (o.circulationBasisSource === undefined || (c.version === 2 && ['REAL_ACTIVITY', 'CUSTOM'].includes(o.circulationBasisSource))) &&
        text(o.circulationBasis) &&
        text(o.neutralizationBasis) &&
        (o.neutralizationEpiSignature === undefined || (typeof o.neutralizationEpiSignature === 'string' && o.neutralizationEpiSignature.length <= 64000)) &&
        (wasteCode(o.code) || ['kind', 'cleaningConfirmed', 'wasteCollectionConfirmed', 'publicCollective', 'largeCirculation', 'circulationBasis', 'circulationBasisSource'].every((k) => o[k] === undefined)) &&
        (o.code === 'NR15_14_05' || o.isolationContact === undefined) &&
        (o.code !== 'NR15_14_SANITARY_448_II' || o.kind !== 'URBAN'),
    )
  );
}
/** Does not require optional observations or documents. Rejects malformed/out-of-scope facts, not incomplete facts. */
export function validBiologicalActivities(a: any, risk?: any): boolean {
  if (a?.biologicalConditions === undefined) return true;
  if (!validBiologicalConditions(a.biologicalConditions) || !Array.isArray(a.activities) || (a.realActivity !== undefined && !text(a.realActivity))) return false;
  const selected = a.activities.filter((s: any) => s?.activityType === 'INSALUBRIDADE');
  if (selected.some((s: any) => !biologicalHypothesis(s.normativeCode) || (s.grauInsalubridade && s.grauInsalubridade !== biologicalHypothesis(s.normativeCode)?.degree))) return false;
  if (new Set(selected.map((s: any) => s.normativeCode)).size !== selected.length || (risk && selected.some((s: any) => !biologicalCodes(risk).includes(s.normativeCode)))) return false;
  const c = a.biologicalConditions;
  if (c.conclusionMode === 'PROFESSIONAL' && c.professionalResult && c.professionalResult !== 'NONE' && !biologicalAllowedDegrees(risk, a).includes(c.professionalResult)) return false;
  return a.biologicalConditions.operations.every((o: any) => selected.some((s: any) => s.normativeCode === o.code) && (!risk || biologicalCodes(risk).includes(o.code)));
}
export const BIOLOGICAL_EPI_CHECKS = ['efficientlyCheck', 'epcCheck', 'longPeriodsCheck', 'validationCheck', 'tradeSignCheck', 'sanitationCheck', 'maintenanceCheck', 'unstoppedCheck', 'trainingCheck'] as const;
export const BIOLOGICAL_EPI_CONFIRMATION_HELP = 'A neutralização por EPI exige, conjuntamente, EPIs vinculados a esta avaliação com CA válido e todos os critérios de eficácia atendidos, além da confirmação técnica fundamentada de que o conjunto é adequado e suficiente para este contato. Não há quantidade mínima automática. Alterações no conjunto, nos critérios ou no CA exigem nova confirmação.';
/** Current, linked equipment only. Canonical tuples bind the professional confirmation to the reviewed set. */
export function biologicalEpiEvidence(row: any, asOf?: string): { eligible: boolean; signature: string; pending: string[] } {
  const today = asOf || new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const day = (value: any): string | null => {
    const v = value instanceof Date ? (Number.isFinite(value.getTime()) ? value.toISOString() : '') : typeof value === 'string' ? value : '';
    const d = v.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
    const parsed = new Date(d + 'T00:00:00Z');
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === d ? d : null;
  };
  const epis = Array.isArray(row?.epis) ? row.epis : [];
  const pending: string[] = [];
  if (!epis.length) pending.push('Vincular os EPIs que compõem o conjunto de proteção avaliado.');
  const tuples = epis.map((item: any, index: number) => {
    const epi = item?.epi || item || {};
    const checks = item?.epiRiskData || item || {};
    const id = epi.id ?? epi.epiId ?? item?.epiId;
    const ca = String(epi.ca ?? '').trim();
    const expiration = day(epi.expiredDate);
    const flags = BIOLOGICAL_EPI_CHECKS.map(key => checks[key] === true);
    const label = ca && !['0', '1', '2'].includes(ca) ? 'CA ' + ca : 'EPI ' + (index + 1);
    if (!Number.isInteger(id) || id <= 0 || !/^\d+$/.test(ca) || ['0', '1', '2'].includes(ca)) pending.push(label + ': identificar equipamento e CA reais.');
    if (epi.isValid !== true || !expiration || !day(today) || expiration < today) pending.push(label + ': confirmar a validade do CA na data da avaliação.');
    if (!flags.every(Boolean)) pending.push(label + ': atender a todos os critérios de eficácia, uso e conservação.');
    return [id ?? null, ca, expiration, epi.isValid === true, flags];
  });
  tuples.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  return { eligible: pending.length === 0, signature: JSON.stringify(tuples), pending };
}

/** Also re-confirm when the characterized activity/contact changes, not only the equipment list. */
export function biologicalNeutralizationSignature(row: any, operation: BiologicalOperation): string {
  const { neutralization, neutralizationBasis, neutralizationEpiSignature, ...facts } = operation;
  return JSON.stringify([
    biologicalEpiEvidence(row).signature,
    row?.activities?.realActivity || '',
    (row?.activities?.activities || []).filter((a: any) => a.activityType === 'INSALUBRIDADE').map((a: any) => a.normativeCode || '').sort(),
    row?.exposure ?? null,
    Object.keys(facts).filter(key => (facts as any)[key] !== undefined).sort().map(key => [key, (facts as any)[key]]),
  ]);
}

export function biologicalPreview(risk: any, row: any): BiologicalResult {
  const a = row?.activities || {},
    c = a.biologicalConditions as BiologicalConditions | undefined;
  const mode = c?.conclusionMode;
  const sources = [BIOLOGICAL_SOURCES.annex, BIOLOGICAL_SOURCES.general];
  if (mode === 'TST') sources.push(BIOLOGICAL_SOURCES.sumula47, BIOLOGICAL_SOURCES.sumula80, BIOLOGICAL_SOURCES.sumula289);
  if (Array.isArray(c?.operations) && c.operations.some(o => wasteCode(o.code) && o.kind === 'SANITARY') && (mode === 'PROFESSIONAL' ? c?.professionalSanitaryInterpretation : c?.interpretation) === 'TST_448_II') sources.push(BIOLOGICAL_SOURCES.sumula448);
  const basis = 'Avaliação qualitativa das atividades e do contato caracterizados, conforme NR-15, Anexo 14. ' +
    (mode === 'TST' ? 'Habitualidade: aplicada a Súmula 47 do TST, segundo a qual a intermitência, isoladamente, não afasta a insalubridade. EPI: consideradas a Súmula 80 do TST (eliminação da insalubridade por proteção eficaz) e a Súmula 289 do TST (o simples fornecimento de EPI não basta), com avaliação específica de eliminação ou neutralização conforme NR-15, item 15.4. ' :
     mode === 'NR15_LITERAL' ? 'Fundamento interpretativo: leitura estrita do requisito de contato permanente previsto no Anexo 14 da NR-15, sem extensão jurisprudencial. A aplicação desse critério ao contato examinado consta da análise acima; o enquadramento de sanitários tem apreciação própria. Controles e EPI exigem avaliação específica de eliminação ou neutralização (NR-15, item 15.4). ' :
     mode === 'PROFESSIONAL' ? 'O posicionamento técnico considera a atividade, o contato e as condições de exposição examinadas, conforme a fundamentação específica deste parecer. ' : 'A fundamentação da conclusão requer definição profissional da interpretação normativa e jurisprudencial pertinente. ') +
    'Esta análise não determina risco ocupacional, periculosidade, PPP ou eSocial.';
  const result = (status: BiologicalStatus, headline: string, pending: string[] = []): BiologicalResult => ({
    status,
    degree: null,
    headline: status === 'REVIEW' ? 'Conclusão de insalubridade pendente de revisão profissional' : headline,
    conclusion: (status === 'REVIEW' ? 'Conclusão de insalubridade pendente de revisão profissional. ' : '') + headline + '.',
    basis,
    pending,
    sources,
    operations: [],
  });
  if (!biologicalCodes(risk).length) return result('REVIEW', 'O agente não apresenta correspondência com as hipóteses específicas do Anexo 14; a referência normativa requer revisão técnica');
  if (c && !validBiologicalActivities(a, risk)) return result('REVIEW', 'Os elementos da avaliação apresentam inconsistências que impedem a conclusão e exigem revisão técnica');
  if (!c) return result('INSUFFICIENT', 'Conclusão de insalubridade inconclusiva por insuficiência de informações', ['Não há elementos suficientes sobre as condições de exposição exigidas pelo Anexo 14.']);
  const selected = (a.activities || []).filter((s: any) => s.activityType === 'INSALUBRIDADE' && biologicalCodes(risk).includes(s.normativeCode));
  if (!selected.length || !a.realActivity?.trim())
    return result('INSUFFICIENT', 'Conclusão de insalubridade inconclusiva por insuficiência de informações', ['A atividade efetivamente exercida e sua correspondência com a hipótese normativa não estão suficientemente caracterizadas; a referência normativa, isoladamente, não comprova exposição.']);
  const operations: BiologicalResult['operations'] = selected.map((s: any) => {
    const h = biologicalEffectiveHypothesis(s.normativeCode, c, risk)!;
    const o = c.operations.find((o) => o.code === s.normativeCode);
    const entry = (status: BiologicalStatus, reason: string, degree: 'MED' | 'MAX' | null = null) => ({ code: h.code, title: h.title, status, reason, degree });
    if (!o) return entry('INSUFFICIENT', 'As condições da atividade não estão suficientemente caracterizadas.');
    const sanitary = wasteCode(h.code) && o.kind === 'SANITARY';
    if (wasteCode(h.code) && !o.kind) return entry('INSUFFICIENT', 'Distinguir lixo urbano de limpeza e resíduos de sanitários.');
    const facts: [Answer | 'DISPUTED' | undefined, string][] = [
      [o.contactConfirmed, 'contato efetivo'],
      ...(c.version === 1 ? [[o.activityConfirmed, 'atividade real'], [o.settingConfirmed, 'contexto da hipótese']] as [Answer, string][] : []),
    ];
    if (sanitary)
      facts.push(
        [o.cleaningConfirmed, 'higienização dos sanitários'],
        [o.wasteCollectionConfirmed, 'coleta dos respectivos resíduos'],
        [o.publicCollective, 'uso público ou coletivo'],
        [o.largeCirculation, 'grande circulação'],
      );
    else if (!(h.code === 'NR15_14_01' && risk?.grauInsalubridade === 'MAX')) facts.push([o.specificConfirmed, h.condition]);
    if (sanitary && [o.cleaningConfirmed, o.wasteCollectionConfirmed].includes('NO') && [o.cleaningConfirmed, o.wasteCollectionConfirmed].includes('YES'))
      return entry('REVIEW', 'Atividade parcial de higienização ou coleta exige revisão profissional da aplicação da Súmula 448, II.');
    const denied = facts.filter(([v]) => v === 'NO');
    if (denied.length)
      return entry('NOT_CHARACTERIZED', 'A avaliação não confirmou ' + denied.map(([, label]) => label).join(' e ') + ', condição necessária ao enquadramento da atividade examinada no Anexo 14 da NR-15. Por esse motivo, as condições caracterizadas não sustentam o respectivo adicional nesta hipótese.');
    if (sanitary && o.largeCirculation === 'DISPUTED')
      return entry(
        'REVIEW',
        'Caracterização de grande circulação controvertida: ' + (biologicalCirculationBasis(c, o, a.realActivity) || 'os fatos disponíveis exigem apreciação profissional, sem limiar numérico arbitrário.'),
      );
    const missing = facts.filter(([v]) => !v || v === 'UNKNOWN');
    if (missing.length) {
      const pending = missing.map(([, label]) => label);
      if (!o.routine || o.routine === 'UNKNOWN') pending.push('habitualidade não caracterizada: frequência e integração do contato à rotina');
      return entry('INSUFFICIENT', 'A conclusão depende da caracterização de: ' + pending.join('; ') + '.');
    }
    if (!o.routine || o.routine === 'UNKNOWN') return entry('INSUFFICIENT', 'A frequência e a integração do contato à rotina não estão suficientemente caracterizadas.');
    if (!mode) return entry('REVIEW', 'A conclusão depende de fundamentação profissional quanto à interpretação normativa e jurisprudencial aplicável.');
    if (o.neutralization === 'ESTABLISHED') {
      const evidence = biologicalEpiEvidence(row);
      if (!evidence.eligible) return entry('REVIEW', 'A neutralização por EPI ainda não pode ser reconhecida. ' + evidence.pending.join(' '));
      if (o.neutralizationEpiSignature !== biologicalNeutralizationSignature(row, o)) return entry('REVIEW', 'A comprovação técnica disponível não permite reconhecer a suficiência do conjunto atual de EPIs para o contato examinado.');
      if (!o.neutralizationBasis?.trim()) return entry('REVIEW', 'Não há fundamentação técnica suficiente para demonstrar a neutralização deste contato pelo conjunto de EPIs.');
    }
    if (mode === 'PROFESSIONAL') {
      if (sanitary && !c.professionalSanitaryInterpretation) return entry('REVIEW', 'O posicionamento técnico requer fundamentação expressa quanto à aplicação da Súmula 448, II, às condições examinadas.');
      if (!c.professionalBasis?.trim() || !c.professionalConclusion?.trim() || !c.professionalResult) return entry('REVIEW', 'Os elementos disponíveis não contêm fundamentação, conclusão e resultado técnico suficientes para o posicionamento profissional.');
      if (biologicalProfessionalDiverges(risk, row, c.professionalResult) && !c.professionalDivergenceBasis?.trim()) return entry('REVIEW', 'A divergência entre a avaliação do risco ocupacional e o posicionamento técnico carece de fundamentação profissional.');
      return entry(c.professionalResult === 'NONE' ? 'NOT_CHARACTERIZED' : 'CHARACTERIZED', c.professionalConclusion.trim() + ' Fundamentação técnica: ' + c.professionalBasis.trim() + (biologicalProfessionalDiverges(risk, row, c.professionalResult) ? ' Justificativa da divergência em relação à orientação do risco ocupacional: ' + c.professionalDivergenceBasis!.trim() : ''), c.professionalResult === 'NONE' ? null : c.professionalResult);
    }
    if (mode === 'NR15_LITERAL' && o.routine !== 'CONTINUOUS') return entry('NOT_CHARACTERIZED', 'A exposição caracterizada é ' + (o.routine === 'INTERMITTENT' ? 'habitual e intermitente' : 'ocasional') + '. Na leitura estrita da NR-15 adotada nesta avaliação, somente a exposição habitual e permanente atende ao requisito de contato permanente previsto no Anexo 14. Assim, a frequência caracterizada não sustenta o enquadramento da atividade por esse critério.');
    if (o.routine === 'EVENTUAL') return entry('REVIEW', 'Contato descrito como eventual exige análise profissional da rotina; não aplicado limite temporal da periculosidade.');
    if (sanitary && !biologicalCirculationBasis(c, o, a.realActivity)) return entry('REVIEW', 'A grande circulação não está suficientemente caracterizada e depende de apreciação profissional, sem limiar numérico arbitrário.');
    if (sanitary && !c.interpretation) return entry('INSUFFICIENT', 'A aplicação da Súmula 448, II, depende de fundamentação técnica específica para as condições examinadas.');
    if (!o.neutralization) return entry('INSUFFICIENT', 'Não há avaliação suficiente da eliminação ou neutralização da insalubridade; a eficácia do EPI não pode ser presumida.');
    if (o.neutralization === 'CLAIMED' || (o.neutralization === 'ESTABLISHED' && !o.neutralizationBasis?.trim()))
      return entry('REVIEW', 'A alegação de eliminação ou neutralização requer comprovação técnica específica; a indicação de uso de EPI, isoladamente, não demonstra sua eficácia.');
    if (o.neutralization === 'ESTABLISHED')
      return entry(
        'NOT_CHARACTERIZED',
        'Hipótese de grau ' +
          (h.degree === 'MAX' ? 'máximo' : 'médio') +
          ' com neutralização por conjunto de EPIs com CA válido e critérios de eficácia atendidos, cuja suficiência foi tecnicamente confirmada para o contato avaliado: ' +
          (o.neutralizationBasis || '').trim().replace(/[.!?]+$/, '') +
          '. A neutralização permanece condicionada à manutenção das condições de proteção examinadas.',
      );
    const frequency = o.routine === 'INTERMITTENT' && mode === 'TST'
      ? 'Considerando a exposição habitual e intermitente caracterizada e a Súmula 47 do TST, a intermitência, por si só, não afasta o adicional quando presentes as demais condições de insalubridade. '
      : o.routine === 'CONTINUOUS' ? 'O contato habitual e permanente caracterizado atende ao requisito de permanência previsto no Anexo 14 da NR-15. ' : '';
    if (sanitary && c.interpretation === 'NR15_LITERAL')
      return {
        ...entry('NOT_CHARACTERIZED', frequency + 'A atividade examinada consiste na higienização de sanitários e na coleta dos respectivos resíduos. Pela leitura do Anexo 14 adotada para essa atividade, esses serviços não correspondem à coleta ou à industrialização de lixo urbano previstas para o grau máximo. Assim, ainda que a frequência do contato seja admitida pelo critério aplicado, falta o enquadramento da própria atividade para fundamentar o respectivo adicional.'),
        literal: true,
      };
    const activity = sanitary
      ? 'A atividade caracterizada compreende a higienização de instalações sanitárias de uso público ou coletivo de grande circulação, a coleta dos respectivos resíduos e o contato efetivo com essas instalações ou materiais. Embora esses serviços não sejam a própria coleta ou industrialização de lixo urbano descrita no Anexo 14, considerando a Súmula 448, II, do TST, aplica-se a esse cenário o tratamento previsto no Anexo 14 para o lixo urbano. '
      : h.code === 'NR15_14_05'
        ? 'A avaliação confirmou o atendimento em cuidados da saúde humana, com contato com pacientes ou objetos de seu uso sem esterilização prévia. A hipótese examinada é a de cuidados da saúde humana em grau médio (20%), prevista no Anexo 14 da NR-15. '
        : o.kind === 'URBAN'
          ? 'A avaliação confirmou a realização de coleta ou industrialização de lixo urbano e o contato efetivo pertinente a essas operações, atividades expressamente previstas no Anexo 14 da NR-15. '
          : 'A atividade examinada e o contato efetivo caracterizado atendem às condições da hipótese de ' + h.title.toLowerCase() + ', prevista no Anexo 14 da NR-15. ';
    return entry('CHARACTERIZED', activity + frequency + 'A avaliação das medidas de controle não demonstrou eliminação ou neutralização da insalubridade. Esses fundamentos, considerados em conjunto, sustentam o enquadramento da atividade.', h.degree);

  });
  return aggregateBiologicalResults(operations, basis, sources);
}

function aggregateBiologicalResults(operations: BiologicalResult['operations'], basis: string, sources: string[]): BiologicalResult {
  const positive = operations.filter((o) => o.status === 'CHARACTERIZED');
  const unresolved = operations.filter((o) => ['REVIEW', 'INSUFFICIENT'].includes(o.status));
  const degree = positive.some((o) => o.degree === 'MAX') ? 'MAX' : positive.length ? 'MED' : null;
  const status: BiologicalStatus = unresolved.length ? (unresolved.some((o) => o.status === 'REVIEW') ? 'REVIEW' : 'INSUFFICIENT') : degree ? 'CHARACTERIZED' : 'NOT_CHARACTERIZED';
  const assessedDegree = degree || (operations.length && operations.every(o => biologicalHypothesis(o.code)?.degree === 'MAX') ? 'MAX' : operations.length && operations.every(o => biologicalHypothesis(o.code)?.degree === 'MED') ? 'MED' : null);
  const degreeText = assessedDegree === 'MAX' ? ' em grau máximo (40%)' : assessedDegree === 'MED' ? ' em grau médio (20%)' : '';
  const headline = status === 'CHARACTERIZED'
    ? 'Insalubridade caracterizada' + degreeText
    : status === 'INSUFFICIENT'
      ? 'Conclusão de insalubridade inconclusiva por insuficiência de informações'
      : status === 'REVIEW'
        ? 'Conclusão de insalubridade pendente de revisão profissional'
        : 'Insalubridade não caracterizada nas condições avaliadas';
  return {
    status,
    degree: status === 'CHARACTERIZED' ? degree : null,
    headline,
    conclusion:
      headline +
      '. ' +
      operations.map((o) => o.reason).join('\n\n') +
      (unresolved.length && degree ? ' Há hipótese já caracterizada em grau ' + (degree === 'MAX' ? 'máximo' : 'médio') + ', mas o conjunto permanece com pendências explícitas.' : ''),
    basis,
    sources,
    pending: unresolved.map((o) => o.title + ': ' + o.reason),
    operations,
  };
}
export function combineBiologicalDiagnostics(results: BiologicalResult[]): BiologicalResult {
  if (results.length === 1) return results[0];
  return aggregateBiologicalResults(
    results.flatMap((r) =>
      r.operations.length
        ? r.operations
        : [
            {
              code: '',
              title: 'Avaliação biológica',
              status: r.status,
              degree: r.degree,
              reason: r.conclusion + ' ' + r.pending.join(' '),
            },
          ],
    ),
    [...new Set(results.map(r => r.basis).filter(Boolean))].join(' '),
    [...new Set(results.flatMap((r) => r.sources))],
  );
}


export type BiologicalExposure = 'HP' | 'HI' | 'O' | null;
export function biologicalRoutineFromExposure(exposure: unknown): BiologicalOperation['routine'] {
  return ({ HP: 'CONTINUOUS', HI: 'INTERMITTENT', O: 'EVENTUAL' } as const)[String(exposure)] || 'UNKNOWN';
}
export function biologicalExposureFromActivities(activities: any): BiologicalExposure | undefined {
  const c = activities?.biologicalConditions;
  if (!validBiologicalConditions(c)) return undefined;
  const selected = activities.activities?.filter((a: any) => a.activityType === 'INSALUBRIDADE').map((a: any) => a.normativeCode) || [];
  const routines = new Set(c.operations.filter(o => selected.includes(o.code)).map(o => o.routine || 'UNKNOWN'));
  if (routines.size !== 1) return undefined;
  return ({ CONTINUOUS: 'HP', INTERMITTENT: 'HI', EVENTUAL: 'O', UNKNOWN: null } as const)[String([...routines][0])];
}
export function biologicalConditionsWithExposure(c: BiologicalConditions, exposure: unknown): BiologicalConditions {
  return { ...c, operations: c.operations.map(o => ({ ...o, routine: biologicalRoutineFromExposure(exposure) })) };
}
export function biologicalCirculationBasis(c: BiologicalConditions, o: BiologicalOperation, realActivity?: string): string {
  return (c.version === 2 && o.circulationBasisSource === 'REAL_ACTIVITY' ? realActivity : o.circulationBasis)?.trim() || '';
}
/** Upgrade only an explicit editor draft, never stored rows or historical snapshots. */
export function biologicalGuidedDraft(c?: BiologicalConditions): BiologicalConditions {
  if (!c) return { version: 2, operations: [], professionalReview: {version:1,accepted:false,context:''} };
  return { ...c, professionalReview:c.professionalReview || {version:1,accepted:false,context:''}, version: 2, operations: c.operations.map(o => {
    const next = { ...o };
    if (c.version === 1 && (o.activityConfirmed !== 'YES' || o.settingConfirmed !== 'YES')) {
      // Reconfirm concrete facts rather than turn an old denial/unknown into a positive result.
      if (next.contactConfirmed === 'YES') next.contactConfirmed = 'UNKNOWN';
      if (next.specificConfirmed === 'YES') next.specificConfirmed = 'UNKNOWN';
    }
    delete next.activityConfirmed;
    delete next.settingConfirmed;
    if (next.kind === 'SANITARY' && !next.circulationBasisSource) next.circulationBasisSource = next.circulationBasis?.trim() ? 'CUSTOM' : 'REAL_ACTIVITY';
    return next;
  }) };
}
/** Both edit paths submit one atomic exposure/conditions change. Never alters non-biological rows. */
export function synchronizeBiologicalMutation(patch: any, previous: any, risk: any): any {
  if (!biologicalCodes(risk).length) return patch;
  const ownActivities = Object.prototype.hasOwnProperty.call(patch, 'activities');
  let activities = ownActivities ? patch.activities : previous?.activities;
  if (activities?.biologicalConditions && !activities.biologicalConditions.professionalReview) {
    activities={...activities,biologicalConditions:{...activities.biologicalConditions,professionalReview:{version:1,accepted:false,context:''}}};
    patch={...patch,activities};
  }
  if (!activities?.biologicalConditions) return patch;
  if (!validBiologicalActivities(activities, risk)) throw new Error('Condições do Anexo 14 inválidas.');
  const effectiveExposure=Object.prototype.hasOwnProperty.call(patch,'exposure')?patch.exposure:(biologicalExposureFromActivities(activities) ?? previous?.exposure);
  if(activities.biologicalConditions.professionalReview?.accepted && !biologicalReviewAccepted(risk,{...previous,...patch,exposure:effectiveExposure,activities})){
    activities={...activities,biologicalConditions:{...activities.biologicalConditions,professionalReview:{version:1,accepted:false,context:''}}};patch={...patch,activities};
  }
  const explicitExposure = Object.prototype.hasOwnProperty.call(patch, 'exposure');
  const nextExposure = biologicalExposureFromActivities(activities);
  if (explicitExposure) {
    if (![null, 'HP', 'HI', 'O'].includes(patch.exposure)) throw new Error('Habitualidade inválida.');
    if (ownActivities && nextExposure !== undefined && nextExposure !== patch.exposure) throw new Error('Habitualidade divergente entre a exposição e as condições do Anexo 14.');
    return { ...patch, activities: { ...activities, biologicalConditions: biologicalConditionsWithExposure(activities.biologicalConditions, patch.exposure) } };
  }
  const changed = JSON.stringify(activities.biologicalConditions.operations.map((o: BiologicalOperation) => [o.code, o.routine])) !== JSON.stringify(previous?.activities?.biologicalConditions?.operations?.map((o: BiologicalOperation) => [o.code, o.routine]));
  if (ownActivities && changed) {
    if (nextExposure === undefined) throw new Error('Informe uma habitualidade comum à avaliação ou separe as atividades com rotinas distintas.');
    return { ...patch, exposure: nextExposure };
  }
  return patch;
}

/** Stable scenario identity; acceptance is explicit and never inferred from saving. */
export function biologicalReviewContext(risk:any,row:any):string {
  const a=row?.activities || {},c=a.biologicalConditions || {};
  const {professionalReview,...conditions}=c;
  const stable=(v:any):any=>Array.isArray(v)?v.map(stable):v && typeof v==='object'?Object.fromEntries(Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>[k,stable(v[k])])):v;
  return JSON.stringify(stable({riskId:risk?.id,degree:risk?.grauInsalubridade,exposure:row?.exposure ?? biologicalExposureFromActivities(a),realActivity:a.realActivity || '',selection:(a.activities || []).filter((v:any)=>v.activityType==='INSALUBRIDADE').map((v:any)=>({code:v.normativeCode,reference:v.optionalReferenceId})).sort((a:any,b:any)=>String(a.code).localeCompare(String(b.code))),conditions,epi:biologicalEpiEvidence(row).signature,probability:row?.probability ?? null,level:row?.level ?? null,severity:risk?.severity ?? null}));
}
export function biologicalReviewAccepted(risk:any,row:any):boolean {
 const r=row?.activities?.biologicalConditions?.professionalReview;
 return r?.accepted===true && r.context===biologicalReviewContext(risk,row);
}
/** Legacy saved conclusions remain readable. Every edited scenario uses explicit review. */
export function evaluateBiologicalAnnex14(risk:any,row:any):BiologicalResult {
 const result=biologicalPreview(risk,row);
 if(row?.activities?.biologicalConditions?.professionalReview && !biologicalReviewAccepted(risk,row) && ['CHARACTERIZED','NOT_CHARACTERIZED'].includes(result.status)) {
  const message='A avaliação de insalubridade permanece pendente de revisão profissional para as condições atuais de exposição.';
  return {...result,status:'REVIEW',degree:null,headline:'Conclusão de insalubridade pendente de revisão profissional',conclusion:'Conclusão de insalubridade pendente de revisão profissional. '+message,basis:result.basis,pending:[message],operations:result.operations.map(o=>({...o,status:'REVIEW' as const,degree:null,reason:message}))};
 }
 return result;
}
