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
          ? /(?:^|[\s(])T(?:$|[\s)])/i.test(row.value)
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
export function chemicalComparisons(
  risk: any,
  measurement: ChemicalMeasurement,
) {
  return chemicalCriteria(risk).map((criterion) => {
    const result = chemicalResultAtDate(measurement, criterion.id)?.result;
    const bounded =
      typeof result?.value === 'string' && result.value.trim().startsWith('<');
    const value = resultNumber(result?.value),
      limit = chemicalNumber(criterion.limit);
    const valid =
      sameCriterion(result?.criterion, criterion) &&
      value !== null &&
      limit !== null &&
      limit > 0 &&
      !!criterion.unit &&
      (!bounded || value! <= limit!);
    return {
      criterion,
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
export function chemicalNr15Conclusion(
  risk: any,
  measurement: ChemicalMeasurement,
) {
  const rows = chemicalComparisons(risk, measurement).filter(
    (r) => r.criterion.field === 'nr15lt',
  );
  const above = rows.some((r) => r.valid && r.exceeded);
  const complete = rows.length > 0 && rows.every((r) => r.valid);
  const status = above
    ? 'ABOVE_LIMIT'
    : complete
      ? 'NOT_EXCEEDED'
      : 'INCONCLUSIVE';
  const text = rows
    .map((r) =>
      r.valid
        ? `${r.criterion.label} — fração ${fractionLabel(r.criterion.fraction)}: resultado ${r.displayValue} ${r.criterion.unit}; limite ${r.limit} ${r.criterion.unit}. ${r.exceeded ? 'Limite ultrapassado.' : 'Limite não ultrapassado.'}`
        : `${r.criterion.label} — fração ${fractionLabel(r.criterion.fraction)}: falta resultado válido associado a este limite ou o cadastro foi alterado; resultados abaixo do limite de quantificação só permitem concluir quando esse limite analítico não supera o limite de exposição.`,
    )
    .join('\n');
  return {
    status,
    characterized: above,
    text:
      (text ||
        'Não há limite da NR-15 aplicável identificado neste cadastro.') +
      '\n' +
      (status === 'INCONCLUSIVE'
        ? 'Conclusão quantitativa da NR-15 inconclusiva. Resultados de outras fontes não substituem o resultado exigido.'
        : above
          ? 'Há superação de limite da NR-15 no critério quantitativo examinado, sem neutralização demonstrada.'
          : 'Não houve superação dos limites da NR-15 informados para este cenário; isso não significa ausência de perigo.'),
  };
}
