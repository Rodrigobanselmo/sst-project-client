import {chemicalConversion,convertConcentration,conversionDescription} from './chemical-unit-conversion';
import {validAnnex11Journey,annex11JourneyText} from './annex11-journey';
/** Resultados químicos vinculados a um único limite do catálogo. Sem inferência entre fontes. */
export type ChemicalCriterion = {
  id: string;
  field: string;
  source: string;
  type: 'JOURNEY' | 'STEL' | 'CEILING' | 'MAXIMUM';
  label: string;
  limit: string;
  unit: string;
  fraction: string;
  notes: string;
};
export type ChemicalResult = {
  criterion: ChemicalCriterion;
  value: string;
  evidence: string;
};
export type ChemicalMeasurement = {
  annex11Journey?: unknown;
  chemicalMeasurementTimeline?: unknown;
  chemicalMeasurementVersion?: number;
  chemicalResults?: Record<string, ChemicalResult>;
};
const fields = [
  ['nr15lt', 'NR-15', 'LT-MPT (jornada)', 'JOURNEY'],
  ['twa', 'ACGIH', 'TLV-TWA', 'JOURNEY'],
  ['stel', 'ACGIH', 'TLV-STEL', 'STEL'],
  ['acgihCeiling', 'ACGIH', 'TLV-C', 'CEILING'],
  ['nioshRel', 'NIOSH', 'REL-TWA', 'JOURNEY'],
  ['nioshStel', 'NIOSH', 'REL-STEL', 'STEL'],
  ['nioshCeiling', 'NIOSH', 'REL-C', 'CEILING'],
  ['oshaPel', 'OSHA', 'PEL-TWA', 'JOURNEY'],
  ['oshaStel', 'OSHA', 'PEL-STEL', 'STEL'],
  ['oshaCeiling', 'OSHA', 'PEL-C', 'CEILING'],
  ['aihaWeel', 'AIHA', 'WEEL-TWA', 'JOURNEY'],
  ['aihaWeelStel', 'AIHA', 'WEEL-STEL', 'STEL'],
  ['aihaWeelCeiling', 'AIHA', 'WEEL-C', 'CEILING'],
] as const;
const fractions: Record<string, string> = {
  TOTAL: 'Total',
  RESPIRABLE: 'Respirável',
  THORACIC: 'Torácica',
  INHALABLE: 'Inalável',
  INHALABLE_VAPOR: 'Inalável e vapor',
  VAPOR: 'Vapor',
  UNSPECIFIED: 'Não especificada',
  DUST_OPERATIONS: 'Poeiras — operações do item 1',
  FUME_OPERATIONS: 'Operações do item 2 / fumos',
};
const present = (v: unknown): v is string =>
  typeof v === 'string' &&
  !!v.trim() &&
  !/^(?:-|n[ãa]o (?:estabelecido|definido|dispon[ií]vel)|n\/?a)$/i.test(
    v.trim(),
  );
export function chemicalCriteria(risk: any): ChemicalCriterion[] {
  const out: ChemicalCriterion[] = [];
  for (const [field, source, name, defaultType] of fields) {
    const spec =
      risk?.json?.limitSpecifications?.version === 1
        ? risk.json.limitSpecifications.fields?.[field]
        : undefined;
    const values =
      Array.isArray(spec?.values) && spec.values.length
        ? spec.values
        : present(risk?.[field])
          ? [
              {
                value: risk[field],
                unit: '',
                fraction: spec?.fraction || 'UNSPECIFIED',
                notes: spec?.notes || '',
              },
            ]
          : [];
    // O LT condicional da crisotila só é mostrado como tal; não afirma a identidade da fibra.
    const conditional = risk?.json?.nr15AsbestosReview?.conditionalLimit;
    if (
      !values.length &&
      field === 'nr15lt' &&
      conditional?.fiberType === 'CHRYSOTILE' &&
      conditional.value === 2 &&
      conditional.unit === 'f/cm3'
    )
      values.push({
        value: String(conditional.value),
        unit: conditional.unit,
        fraction: 'RESPIRABLE',
        notes:
          'Exclusivo de crisotila. Exige identificação da fibra e confirmação técnica em Enquadramento.',
      });
    values.forEach((row: any, index: number) => {
      if (!present(row?.value)) return;
      const ceiling =
        defaultType === 'CEILING' ||
        (field === 'nr15lt'
          ? /(?:^T\s*\d|\d\s*T(?:$|[\s)]))|\bTETO\b/i.test(row.value)
          : /(?:^|[\s(])C(?:$|[\s)])/i.test(row.value));
      const type = ceiling ? 'CEILING' : defaultType;
      const kind =
        type === 'CEILING'
          ? field === 'nr15lt'
            ? 'LT — valor teto'
            : name.replace(/(?:TWA|STEL)$/, 'C')
          : name;
      out.push({
        id: field + '_' + index,
        field,
        source,
        type,
        label: typeof row.label === 'string' && row.label.trim() ? row.label.trim() : source + ' — ' + kind,
        limit: row.value.trim(),
        unit: row.unit || limitTextUnit(row.value) || risk?.unit || '',
        fraction: row.fraction || 'UNSPECIFIED',
        notes: [spec?.notes, row.notes, row.originalText]
          .filter(Boolean)
          .join(' · '),
      });
    });
  }
  // O valor máximo do Anexo 11 não é um STEL nem um teto do Anexo 12.
  const nr = out.filter((o) => o.field === 'nr15lt');
  if (String(risk?.appendix || '') === '11')
    for (const o of nr) {
      if (o.type === 'CEILING') continue;
      const n = chemicalNumber(o.limit);
      if (n !== null && n > 0)
        out.push({
          ...o,
          id: o.id.replace('nr15lt', 'vmp'),
          field: 'vmp',
          type: 'MAXIMUM',
          label: 'NR-15 — valor máximo (LT × fator de desvio)',
          limit: String(
            n *
              (n <= 1
                ? 3
                : n <= 10
                  ? 2
                  : n <= 100
                    ? 1.5
                    : n <= 1000
                      ? 1.25
                      : 1.1),
          ),
          notes:
            'Anexo 11, item 7. Valor máximo distinto de LT com valor teto.',
        });
    }
  return out;
}
export function fractionLabel(fraction: string) {
  return fractions[fraction] || fraction;
}
function limitTextUnit(value: string): string {
  return (
    value.match(/(?:ppm|(?:m|μ|µ)g\/m[³3]|f\/cm[³3])(?=$|[\s)])/i)?.[0] || ''
  );
}
export function chemicalNumber(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(/^(?:[TC]\s*)?(\d+(?:[.,]\d+)?)(.*)$/i);
  if (!match) return null;
  const tail = match[2]
    .replace(/\bTETO\b/gi, '')
    .replace(/(?:ppm|(?:m|μ|µ)g\/m[³3]|f\/cm[³3])/gi, '')
    .replace(/\([A-Z][A-Z ,/\-]*\)/gi, '')
    .replace(/^[\sTC]*$/i, '')
    .trim();
  if (tail) return null;
  const n = Number(match[1].replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
}
export function resultNumber(value: unknown): number | null {
  if (
    typeof value !== 'string' ||
    !/^(?:<=?\s*)?\d+(?:[.,]\d+)?$/.test(value.trim())
  )
    return null;
  return chemicalNumber(value.trim().replace(/^<=?\s*/, ''));
}
export function sameCriterion(a: any, b: ChemicalCriterion): boolean {
  return (
    !!a &&
    typeof a.label === 'string' &&
    a.label.length <= 256 &&
    Object.keys(b)
      .filter((k) => k !== 'label')
      .every((k) => a[k] === b[k as keyof ChemicalCriterion]) &&
    Object.keys(a).length === Object.keys(b).length
  );
}
export function chemicalMeasurementToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
/** Vigência inclusiva da medição: uma leitura futura não substitui antecipadamente a vigente. */
export function chemicalResultAtDate(
  q: any,
  id: string,
  on = chemicalMeasurementToday(),
) {
  const timeline =
    q?.chemicalMeasurementTimeline?.version === 1
      ? q.chemicalMeasurementTimeline.criteria?.[id]
      : undefined;
  const result = q?.chemicalResults?.[id];
  if (!timeline)
    return result
      ? {
          result,
          measuredOn: q.measuredOn || '',
          effectiveFrom: null,
          revision: 0,
        }
      : undefined;
  if (!timeline.current.effectiveFrom || timeline.current.effectiveFrom <= on)
    return { ...timeline.current, result };
  return [...(timeline.history || [])]
    .reverse()
    .find(
      (r) =>
        (!r.effectiveFrom || r.effectiveFrom <= on) && r.effectiveThrough >= on,
    );
}
/** Resolve valores derivados sem alterar resultado informado ou histórico. Valores explícitos têm prioridade. */
export function chemicalResolvedResult(risk:any, measurement:any, criterion:ChemicalCriterion) {
 const direct=chemicalResultAtDate(measurement,criterion.id);
 if(direct?.result)return {...direct,conversion:undefined as undefined|{description:string;sourceUrl:string;sourceCriterionId:string}};
 const conversion=chemicalConversion(risk);
 if(!conversion||!['UNSPECIFIED','VAPOR'].includes(criterion.fraction))return;
 const candidates=chemicalCriteria(risk).filter(c=>c.type===criterion.type&&c.fraction===criterion.fraction&&c.id!==criterion.id).flatMap(c=>{
  const row=chemicalResultAtDate(measurement,c.id);
  if(!row?.result||!sameCriterion(row.result.criterion,c))return [];
  const value=convertConcentration(row.result.value,c.unit,criterion.unit,conversion);
  return value===undefined?[]:[{...row,result:{...row.result,criterion,value},conversion:{description:conversionDescription(conversion,row.result.value,c.unit,value,criterion.unit),sourceUrl:conversion.sourceUrl,sourceCriterionId:c.id}}];
 });
 // Resultados independentes discordantes não são escolhidos silenciosamente.
 if(!candidates.length||new Set(candidates.map(c=>JSON.stringify([c.result.value,c.measuredOn,c.effectiveFrom,c.effectiveThrough]))).size!==1)return;
 return candidates[0];
}
export function chemicalComparisons(
  risk: any,
  measurement: ChemicalMeasurement,
) {
  return chemicalCriteria(risk).map((criterion) => {
    const resolved = chemicalResolvedResult(risk, measurement, criterion);
    const result = resolved?.result;
    const bounded =
      typeof result?.value === 'string' && result.value.trim().startsWith('<');
    const value = resultNumber(result?.value);
    const baseLimit = chemicalNumber(criterion.limit);
    const journeyApplies = String(risk?.appendix) === '11' && criterion.field === 'nr15lt' && criterion.type === 'JOURNEY';
    const journey = measurement.annex11Journey;
    const journeyValid = !journeyApplies || !journey || validAnnex11Journey(journey);
    const limit = baseLimit === null ? null : baseLimit * (journeyApplies && validAnnex11Journey(journey) ? journey.factor : 1);
    const valid =
      journeyValid &&
      sameCriterion(result?.criterion, criterion) &&
      value !== null &&
      limit !== null &&
      limit > 0 &&
      !!criterion.unit &&
      (!bounded || value! <= limit!);
    return {
      criterion,
      conversion: resolved?.conversion,
      baseLimit,
      displayValue: result?.value || '',
      bounded,
      evidence: result?.evidence || '',
      value,
      limit,
      valid,
      exceeded: valid && !bounded && value! > limit!,
    };
  });
}
export function validChemicalResults(value: any, risk: any): boolean {
  if (
    !value ||
    value.chemicalMeasurementVersion !== 1 ||
    !value.chemicalResults ||
    typeof value.chemicalResults !== 'object' ||
    Array.isArray(value.chemicalResults)
  )
    return false;
  const options = chemicalCriteria(risk);
  return (
    Object.entries(value.chemicalResults).length <= 300 &&
    Object.entries(value.chemicalResults).every(([id, r]: [string, any]) => {
      const option = options.find((o) => o.id === id);
      return (
        !!option &&
        !!r &&
        Object.keys(r).every((k) =>
          ['criterion', 'value', 'evidence'].includes(k),
        ) &&
        sameCriterion(r.criterion, option) &&
        resultNumber(r.value) !== null &&
        !!option.unit &&
        chemicalNumber(option.limit) !== null &&
        typeof r.evidence === 'string' &&
        r.evidence.length <= 2000
      );
    })
  );
}
/** Compatibilidade com consumidores legados: apenas resultado do próprio campo, sem trocar fontes. */
export function chemicalLegacyProjection(
  risk: any,
  measurement: ChemicalMeasurement,
) {
  const rows = chemicalComparisons(risk, measurement).filter((r) => r.valid);
  const out: Record<string, string> = {
    nr15ltValue: '',
    twaValue: '',
    stelValue: '',
    vmpValue: '',
    nr15lt: '',
    twa: '',
    stel: '',
    vmp: '',
  };
  for (const field of ['nr15lt', 'twa', 'stel', 'vmp']) {
    const matches = rows.filter((r) => r.criterion.field === field);
    if (matches.length === 1) {
      const r = matches[0];
      out[field + 'Value'] = r.displayValue;
      out[field] = String(r.limit);
    }
  }
  return out;
}
/** Leitura do legado por valores, sem usar a classificação preventiva como conclusão legal. */
export function annex11ConclusionMeasurement(risk: any, measurement: ChemicalMeasurement): ChemicalMeasurement {
  if (String(risk?.appendix) !== '11' || measurement.chemicalMeasurementVersion === 1) return measurement;
  const legacy = measurement as ChemicalMeasurement & Record<string, any>;
  const criteria = chemicalCriteria(risk);
  const chemicalResults: Record<string, ChemicalResult> = {};
  for (const field of ['nr15lt', 'vmp']) {
    const matches = criteria.filter(c => c.field === field);
    if (matches.length !== 1) continue;
    const criterion = matches[0];
    const unit = (v: string) => v?.replace('³', '3').trim().toLowerCase();
    if (legacy.unit && unit(legacy.unit) !== unit(criterion.unit)) continue;
    if (legacy[field] && chemicalNumber(legacy[field]) !== chemicalNumber(criterion.limit)) continue;
    if (typeof legacy[field + 'Value'] !== 'string') continue;
    chemicalResults[criterion.id] = {criterion, value: legacy[field + 'Value'], evidence: ''};
  }
  return {...measurement, chemicalMeasurementVersion: 1, chemicalResults};
}
export function chemicalNr15Conclusion(
  risk: any,
  measurement: ChemicalMeasurement,
) {
  const isAnnex11 = String(risk?.appendix) === '11';
  const comparisons = chemicalComparisons(risk, annex11ConclusionMeasurement(risk, measurement));
  const rows = comparisons.filter((r) => r.criterion.field === 'nr15lt');
  const above = rows.some((r) => r.valid && r.exceeded);
  const complete = rows.length > 0 && rows.every((r) => r.valid);
  const status = above
    ? 'ABOVE_LIMIT'
    : complete
      ? 'NOT_EXCEEDED'
      : 'INCONCLUSIVE';
  const vmp = String(risk?.appendix) === '11' ? comparisons.filter(r => r.criterion.field === 'vmp' && r.valid) : [];
  const urgentRows = isAnnex11 ? comparisons.filter(r => r.valid && r.exceeded && (r.criterion.field === 'vmp' || r.criterion.type === 'CEILING')) : [];
  const interruptionNotes = urgentRows.map(r =>
    `Uma amostra apresentou concentração de ${r.displayValue} ${r.criterion.unit}, superior ${r.criterion.field === 'vmp' ? 'ao valor máximo permissível (VMP)' : 'ao valor teto'} de ${r.limit} ${r.criterion.unit} (${r.criterion.source}). Essa ultrapassagem exige a interrupção das atividades expostas. ${r.criterion.field === 'vmp' ? 'A interrupção pelo VMP não caracteriza, isoladamente, insalubridade pelo critério da média da jornada.' : 'A indicação de interrupção é independente da classificação preventiva.'}`,
  );
  // IPVS é comparado somente quando há valor numérico e unidade identificável.
  const ipvsRaw = typeof risk?.ipvs === 'string' ? risk.ipvs.trim() : '';
  const ipvsMatch = ipvsRaw.match(/^(\d+(?:[.,]\d+)?)(?:\s*(ppm|mg\/m[³3]))?$/i);
  const unitKey = (unit: unknown) => typeof unit === 'string' ? unit.trim().toLowerCase().replace('³', '3') : '';
  const ipvsLimit = ipvsMatch ? Number(ipvsMatch[1].replace(',', '.')) : 0;
  const ipvsUnit = unitKey(risk?.json?.ipvs?.unit || ipvsMatch?.[2] || risk?.unit);
  const ipvsComparisons = isAnnex11 && ipvsLimit > 0 && ipvsUnit
    ? comparisons.filter(r => r.valid && unitKey(r.criterion.unit) === ipvsUnit).map(r => ({
      displayValue: r.displayValue, unit: r.criterion.unit, value: r.value!, limit: ipvsLimit,
      valid: !r.bounded || r.value! <= ipvsLimit,
      equal: !r.bounded && r.value === ipvsLimit,
      exceeded: !r.bounded && r.value! > ipvsLimit,
    })) : [];
  const ipvsRows = ipvsComparisons.filter(r => r.valid && r.exceeded);
  const ipvsSeen = new Set<string>();
  for (const r of ipvsRows) {
    const key = `${r.displayValue}:${ipvsUnit}`;
    if (ipvsSeen.has(key)) continue;
    ipvsSeen.add(key);
    interruptionNotes.push(`A concentração de ${r.displayValue} ${r.unit} ultrapassou o IPVS/IDLH de referência de ${ipvsLimit} ${r.unit}. É necessária a interrupção das atividades expostas. O IPVS não substitui o critério de insalubridade da NR-15.`);
  }
  const interruptionRequired = interruptionNotes.length > 0;
  const text = rows
    .map((r) =>
      r.valid
        ? !isAnnex11 ? `${r.criterion.label} — fração ${fractionLabel(r.criterion.fraction)}: resultado ${r.displayValue} ${r.criterion.unit}; limite ${r.limit} ${r.criterion.unit}. ${r.exceeded ? 'Limite ultrapassado.' : 'Limite não ultrapassado.'}` : `${String(risk?.appendix) === '11' ? r.criterion.type === 'CEILING' ? 'A concentração pontual' : 'A concentração média ponderada no tempo da jornada' : `${r.criterion.label} — fração ${fractionLabel(r.criterion.fraction)}: resultado`} foi de ${r.displayValue} ${r.criterion.unit} e ${r.exceeded ? 'ultrapassou' : !r.bounded && r.value === r.limit ? 'atingiu' : 'não ultrapassou'} ${r.criterion.type === 'CEILING' ? `o valor teto para ${risk?.name || 'o agente avaliado'},` : `o limite de tolerância para ${risk?.name || 'o agente avaliado'},`} de ${r.limit} ${r.criterion.unit}${r.baseLimit!==r.limit ? ` (LT normativo: ${r.baseLimit} ${r.criterion.unit}; limite ajustado à jornada)` : ''}. ${!r.exceeded && !r.bounded && r.value === r.limit ? 'A igualdade não constitui ultrapassagem nem indica interrupção por esse critério.' : ''}`
        : `${r.criterion.label} — fração ${fractionLabel(r.criterion.fraction)}: não há resultado válido que permita a comparação com o limite de exposição; resultados abaixo do limite de quantificação só permitem concluir quando esse limite analítico não supera o limite de exposição.`,
    )
    .join('\n');
  return {
    status,
    characterized: above,
    interruptionRequired,
    ipvsComparisons,
    interruptionText: interruptionNotes.join('\n\n'),
    text:
      (isAnnex11 ? annex11JourneyText(measurement.annex11Journey) + '\n\n' : '') +
      (text ||
        'Não foi identificado limite da NR-15 aplicável ao agente nas condições examinadas.') +
      '\n' +
      (status === 'INCONCLUSIVE'
        ? 'Conclusão quantitativa da NR-15 inconclusiva. Resultados de outras fontes não substituem o resultado exigido.'
        : above
          ? 'Há superação de limite da NR-15 no critério quantitativo examinado, sem neutralização demonstrada.'
          : !isAnnex11 ? 'Não houve superação dos limites da NR-15 informados para este cenário; isso não significa ausência de perigo.' : 'Não houve superação do LT da NR-15 pelo critério avaliado; não se caracteriza insalubridade por esse critério nas condições examinadas. Essa conclusão não significa ausência de perigo.'),
  };
}
