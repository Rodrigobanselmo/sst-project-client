import { chemicalComparisons } from './chemical-measurement';
/** NR-15 Anexo 12: o LT de 2,0 f/cm³ é específico da crisotila. */
export const ASBESTOS_SOURCES = [
  {
    label: 'NR-15, Anexo 12, itens 1.1–1.2 e 4–8 (p. 1)',
    url: '/biblioteca/nr15-anexo-12-oficial.pdf#page=1',
  },
  {
    label: 'NR-15, Anexo 12, itens 11–13.3 (p. 2)',
    url: '/biblioteca/nr15-anexo-12-oficial.pdf#page=2',
  },
  {
    label: 'NR-15, quadro de graus (p. 111)',
    url: '/biblioteca/nr15-texto-oficial-2025.pdf#page=111',
  },
  {
    label: 'STF — proibição do amianto crisotila, julgamento de 23/02/2023',
    url: 'https://portal.stf.jus.br/noticias/verNoticiaDetalhe.asp?idConteudo=502917&tip=UN',
  },
];
export const ASBESTOS_LEGAL_NOTE =
  'O limite de 2,0 f/cm³ do item 12 é específico de fibras respiráveis de crisotila. Não é autorização de uso, garantia de ausência de dano ou limite geral para todas as variedades de amianto. Observar as restrições ao amianto e as decisões do STF; materiais antigos, remoção e demolição exigem avaliação e medidas próprias. O enquadramento trabalhista não substitui a análise previdenciária.';
export function isAsbestosRisk(risk: any): boolean {
  return (
    ['1332-21-4', '12001-29-5'].includes(String(risk?.cas || '').trim()) ||
    /^(asbestos?|amianto|crisotila|chrysotile|crocidolita|amosita|antofilita|actinolita|tremolita)\b/i.test(
      risk?.name || '',
    )
  );
}
function numberValue(value: unknown): number | null {
  if (typeof value === 'number')
    return Number.isFinite(value) && value >= 0 ? value : null;
  if (typeof value !== 'string' || !/^\d+(?:[.,]\d+)?$/.test(value.trim()))
    return null;
  return Number(value.trim().replace(',', '.'));
}
export type AsbestosAssessment = {
  version: 1;
  riskId: string;
  fiberType: 'CHRYSOTILE' | 'AMPHIBOLE_OR_MIXTURE' | 'UNIDENTIFIED';
  respirableFibersConfirmed: boolean;
  methodConfirmed: boolean;
  evidence: string;
  context: string;
};
export function validAsbestosAssessment(
  value: any,
): value is AsbestosAssessment {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).every((k) =>
      [
        'version',
        'riskId',
        'fiberType',
        'respirableFibersConfirmed',
        'methodConfirmed',
        'evidence',
        'context',
      ].includes(k),
    ) &&
    value.version === 1 &&
    typeof value.riskId === 'string' &&
    value.riskId.length > 0 &&
    value.riskId.length <= 100 &&
    ['CHRYSOTILE', 'AMPHIBOLE_OR_MIXTURE', 'UNIDENTIFIED'].includes(
      value.fiberType,
    ) &&
    typeof value.respirableFibersConfirmed === 'boolean' &&
    typeof value.methodConfirmed === 'boolean' &&
    typeof value.evidence === 'string' &&
    value.evidence.length <= 2000 &&
    typeof value.context === 'string' &&
    value.context.length > 0 &&
    value.context.length <= 6000 &&
    (value.fiberType !== 'CHRYSOTILE' ||
      (value.respirableFibersConfirmed &&
        value.methodConfirmed &&
        value.evidence.trim().length > 0))
  );
}
export function asbestosMeasurementContext(row: any): string {
  if (typeof row?.asbestosMeasurementContext === 'string')
    return row.asbestosMeasurementContext;
  const canonical = (value: any): any =>
    Array.isArray(value)
      ? value.map(canonical)
      : value && typeof value === 'object'
        ? Object.fromEntries(
            Object.keys(value)
              .sort()
              .map((key) => [key, canonical(value[key])]),
          )
        : value;
  return JSON.stringify(canonical(row?.json?.type === 'QUI' ? row.json : null));
}
export function asbestosAssessmentContext(risk: any, row: any): string {
  const q = row?.quantityQui || (row?.json?.type === 'QUI' ? row.json : null);
  return JSON.stringify({
    version: 1,
    assessmentId: row?.id || row?.zeroExposureEvidenceScope?.id || null,
    homogeneousGroupId:
      row?.homogeneousGroupId ||
      row?.zeroExposureEvidenceScope?.homogeneousGroupId ||
      null,
    measurement: asbestosMeasurementContext(row),
    riskId: risk?.id || null,
    cas: risk?.cas || null,
    name: risk?.name || null,
    unit: q?.unit || risk?.unit || '',
    value: q?.nr15ltValue ?? null,
    exposure: row?.exposure || null,
    realActivity: row?.activities?.realActivity || null,
  });
}
export function asbestosAssessmentCurrent(risk: any, row: any): boolean {
  const a = row?.activities?.asbestosAssessment;
  return (
    validAsbestosAssessment(a) &&
    a.riskId === risk?.id &&
    a.context === asbestosAssessmentContext(risk, row)
  );
}
export function asbestosConclusion(risk: any, row: any) {
  const q = row?.quantityQui || (row?.json?.type === 'QUI' ? row.json : null);
  const scoped =
    q?.chemicalMeasurementVersion === 1
      ? chemicalComparisons(risk, q).find(
          (r) => r.criterion.field === 'nr15lt' && r.valid,
        )
      : undefined;
  const value =
    q?.chemicalMeasurementVersion === 1
      ? (scoped?.value ?? null)
      : numberValue(q?.nr15ltValue);
  const unit = String(scoped?.criterion.unit || q?.unit || risk?.unit || '')
    .replace(/\s|\^/g, '')
    .replace('³', '3')
    .toLowerCase();
  const assessment = row?.activities?.asbestosAssessment;
  const current = asbestosAssessmentCurrent(risk, row);
  const chrysotile = current && assessment.fiberType === 'CHRYSOTILE';
  const amphibole = current && assessment.fiberType === 'AMPHIBOLE_OR_MIXTURE';
  let status: 'INCONCLUSIVE' | 'NOT_APPLICABLE' | 'ABOVE_LIMIT' | 'NOT_EXCEEDED' = 'INCONCLUSIVE';
  let text: string;
  if (!chrysotile) {
    text =
      assessment !== undefined && !current
        ? 'Conclusão inconclusiva quanto ao Anexo 12: a identificação da fibra está inválida ou necessita de revisão para a medição e as condições atuais. Revise a identificação e as confirmações técnicas em Enquadramento.'
        : amphibole
          ? 'Para o cenário de exposição a anfibólios ou mistura de variedades, o limite de tolerância de 2,0 f/cm³ previsto no item 12 do Anexo 12 da NR-15 é específico de fibras respiráveis de crisotila e não é aplicável a esse cenário. Não se procede, portanto, à comparação da concentração considerada na avaliação com esse limite para afirmar superação ou atendimento. A inaplicabilidade desse parâmetro não permite concluir pela ausência de insalubridade, pela ausência de risco ou pela admissibilidade do uso. O item 4 do Anexo 12 trata da proibição de utilização dos anfibólios e de produtos que contenham essas fibras; a análise das restrições aplicáveis e das condições efetivas de exposição deve ser individualizada. Eventual comparação com limite da ACGIH tem finalidade própria e não substitui o enquadramento trabalhista pela NR-15.'
          : 'Conclusão inconclusiva quanto ao Anexo 12: não há identificação técnica suficiente da variedade da fibra no cenário. Não se pode aplicar automaticamente o limite de 2,0 f/cm³, específico da crisotila, para declarar esta exposição insalubre ou não insalubre.';
  } else if (
    value === null ||
    !['f/cm3', 'f/ml', 'fibras/cm3'].includes(unit)
  ) {
    text =
      'Conclusão inconclusiva quanto ao Anexo 12: faltam medição válida de fibras respiráveis e/ou unidade compatível com f/cm³. O valor deve ser representativo da exposição e obtido conforme os itens 12.1 e 13–13.3. Não converter massa em contagem de fibras nem usar a probabilidade da matriz como medição.';
  } else if (value > 2) {
    status = 'ABOVE_LIMIT';
    text = `Para o cenário de crisotila, a concentração de fibras respiráveis, ${String(scoped?.displayValue || value).replace('.', ',')} f/cm³, supera o limite de 2,0 f/cm³ do Anexo 12. Demonstradas a identidade da crisotila e a validade técnica da avaliação, essa superação caracteriza insalubridade em grau máximo (40%) pelo critério quantitativo, sem neutralização demonstrada nesta conclusão. O simples vínculo ou marcação de eficácia de EPI não comprova a eliminação da exposição.`;
  } else {
    status = 'NOT_EXCEEDED';
    text = `Para o cenário de crisotila, a concentração de fibras respiráveis, ${String(scoped?.displayValue || value).replace('.', ',')} f/cm³, é igual ou inferior ao limite de 2,0 f/cm³ do Anexo 12. Não se caracteriza insalubridade nem se aplica o adicional por este agente e critério quantitativo no cenário examinado. Esta conclusão se restringe ao critério avaliado e não abrange outros agentes ou condições de trabalho. Isso não declara ausência de perigo nem autoriza o uso do amianto.`;
  }
  if (value !== null && !chrysotile)
    text += ` Concentração considerada na avaliação: ${String(scoped?.displayValue || value).replace('.', ',')} ${q?.unit || risk?.unit || '(unidade ausente)'}.`;
  if (current)
    text += ` Variedade da fibra identificada na avaliação: ${{ CHRYSOTILE: 'crisotila', AMPHIBOLE_OR_MIXTURE: 'anfibólios ou mistura', UNIDENTIFIED: 'variedade não identificada' }[assessment.fiberType as AsbestosAssessment['fiberType']]}.${assessment.evidence.trim() ? ' Referência técnica: ' + assessment.evidence.trim() : ''}`;
  if (amphibole) status = 'NOT_APPLICABLE';
  const statusLabel = status === 'NOT_APPLICABLE'
    ? 'Conclusão de insalubridade inconclusiva — limite da crisotila não aplicável ao cenário de anfibólios ou mistura'
    : status === 'INCONCLUSIVE' ? 'Conclusão de insalubridade inconclusiva por insuficiência de informações — dados ou identificação insuficientes'
    : status === 'ABOVE_LIMIT' ? 'Insalubridade caracterizada — adicional em grau máximo (40%) pelo critério avaliado'
    : 'Insalubridade não caracterizada — não se aplica adicional pelo critério avaliado';
  return {
    status,
    statusLabel,
    characterized: status === 'ABOVE_LIMIT',
    text: text + '\n\nA seleção da variedade da fibra não constitui comprovação de sua identidade. A conclusão pericial depende de evidência técnica idônea da caracterização do material e, quando aplicável, de avaliação quantitativa representativa e método compatível. A indicação de uma referência documental, isoladamente, não comprova seu conteúdo nem sua adequação ao cenário.' + '\n\n' + ASBESTOS_LEGAL_NOTE,
    sources: ASBESTOS_SOURCES,
  };
}
