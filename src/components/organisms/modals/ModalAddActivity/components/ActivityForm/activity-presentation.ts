/** Presentation of official NR-16 IV clauses; never infer numbering from list order. */
type Activity = {
  description?: string;
  subActivity?: string | null;
  activityType?: string;
  normativeCode?: string;
  normativeReference?: string;
};
const electricityClauses: Record<string, string> = {
  a: 'que executam atividades ou operações em instalações ou equipamentos elétricos energizados em alta tensão;',
  b: 'que realizam atividades ou operações com trabalho em proximidade, conforme estabelece a NR-10;',
  c: 'que realizam atividades ou operações em instalações ou equipamentos elétricos energizados em baixa tensão no sistema elétrico de consumo - SEC, no caso de descumprimento do item 10.2.8 e seus subitens da NR-10 - Segurança em Instalações e Serviços em Eletricidade;',
  d: 'das empresas que operam em instalações ou equipamentos integrantes do sistema elétrico de potência - SEP, bem como suas contratadas, em conformidade com as atividades e respectivas áreas de risco descritas no Quadro I deste anexo.',
};
const normalized = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
export function activityNormativeKey(a: Activity): string | undefined {
  if (a.normativeCode) return `${a.activityType}:${a.normativeCode}`;
  // Recognize only the complete, known legacy wording; no fuzzy equivalence.
  if (
    /NR\s*16\s*Anexo\s*(4|IV)\b/i.test(a.description || '') &&
    /item:\s*1\./i.test(a.description || '')
  ) {
    const match = a.subActivity?.match(/^\s*([a-d])\)\s*(.*)$/s);
    if (
      match &&
      normalized(match[2]) === normalized(electricityClauses[match[1]])
    )
      return `${a.activityType}:NR16_IV_1${match[1]}`;
  }
}
export function sameActivityChoice(a: Activity, b: Activity) {
  const keyA = activityNormativeKey(a),
    keyB = activityNormativeKey(b);
  return (
    !!(keyA && keyB && keyA === keyB) ||
    (a.description === b.description &&
      (a.subActivity || '') === (b.subActivity || '') &&
      a.activityType === b.activityType)
  );
}
export function activityPresentation(a: Activity) {
  if (a.normativeCode === 'BENZENE_13_OTHER') return { reference: 'Posicionamento técnico próprio — critério profissional', label: 'Análise do cenário registrado: atividade real, fonte geradora, controles e risco ocupacional atual', detail: undefined };
  const code =
    a.normativeCode?.match(/^NR16_IV_(1)([a-d])$/) ||
    a.normativeCode?.match(/^NR16_IV_(4\.[12])_([a-q])$/);
  const base = a.normativeReference
    ? a.description || ''
    : a.subActivity || a.description || '';
  return {
    reference: code
      ? `NR-16 · Anexo 4 · item ${code[1]} · alínea ${code[2]}`
      : a.normativeReference ||
        (a.subActivity ? a.description : '') ||
        'Referência normativa',
    label: code
      ? `${code[2]}) ${code[1] === '1' ? electricityClauses[code[2]] : base.replace(/^\s*[a-z]\)\s*/i, '')}`
      : base,
    detail: a.normativeReference && a.subActivity ? a.subActivity : undefined,
  };
}
