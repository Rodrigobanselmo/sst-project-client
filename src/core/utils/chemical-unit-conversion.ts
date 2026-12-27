/** Conversão de concentração de gás/vapor, em 25 °C e 1 atm. Não converte limites publicados. */
export type ChemicalConversion = {
  factor: number;
  molecularWeight?: number;
  method: 'NIOSH_FACTOR' | 'MOLECULAR_WEIGHT';
  sourceUrl: string;
  conditions: string;
};
export const CONVERSION_CONDITIONS = '25 °C e 1 atm; concentração de gás/vapor';
export function concentrationUnit(unit: string) {
  return typeof unit === 'string'
    ? unit.replace(/\s|\^/g, '').replace('³', '3').toLowerCase()
    : '';
}
const numeric = (v: any) =>
  typeof v === 'string' && /^\d+(?:[.,]\d+)?$/.test(v.trim())
    ? Number(v.replace(',', '.'))
    : NaN;
export function chemicalConversion(risk: any): ChemicalConversion | undefined {
  const cas = String(risk?.cas || '').trim();
  if (!/^\d{2,7}-\d{2}-\d$/.test(cas)) return;
  // Particulados, grupos e bases expressas como elemento não usam conversão de gás ideal.
  const name = String(risk?.name || '');
  if (
    /poeir|fumos?|névoa|nevoa|aeross|fibr|asbesto|amianto|mistur|compostos|como\s+[A-Z][a-z]?(?:\b|[.,])|todos os|fração.*vapor/i.test(
      name,
    )
  )
    return;
  const j = risk.json || {},
    guide = j.nioshPocketGuide,
    additional = j.nioshAdditionalInformation;
  const sources = [guide, additional].filter((s) => s?.cas === cas);
  if (!sources.length) return;
  const candidates: ConversionCandidate[] = [];
  for (const s of sources) {
    const conversion =
      s.fields?.Conversion?.text || s.fields?.conversion?.value;
    const sourceUrl =
      s.sourceUrl || s.fields?.conversion?.entries?.[0]?.sourceUrl;
    const m =
      typeof conversion === 'string' &&
      conversion
        .trim()
        .match(
          /^1\s*ppm\s*=\s*(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*m(?:3|³|\^3)\s*$/i,
        );
    if (
      m &&
      /^https:\/\/www\.cdc\.gov\/niosh\/npg\/npgd\d{4}\.html$/.test(
        sourceUrl || '',
      )
    )
      candidates.push({ factor: Number(m[1].replace(',', '.')), sourceUrl });
  }
  const factors = [...new Set(candidates.map((c) => c.factor))];
  if (factors.length > 1) return;
  if (factors.length === 1 && factors[0] > 0)
    return {
      ...candidates[0],
      method: 'NIOSH_FACTOR',
      conditions: CONVERSION_CONDITIONS,
    };
  const field = j.physicochemicalProperties?.fields?.molecularWeight;
  const weight = numeric(
    field?.value || guide?.fields?.['Molecular Weight']?.text,
  );
  const sourceUrl = field?.entries?.[0]?.sourceUrl || guide?.sourceUrl;
  // MW só é usado quando a descrição física identifica gás ou líquido (vapor).
  const description = String(
    j.physicochemicalProperties?.fields?.physicalDescription?.value ||
      guide?.fields?.['Physical Description']?.text ||
      '',
  );
  if (
    !/g[aá]s|\bgas\b|liquid|líquid|vapor/i.test(description) ||
    /solid|sólid|powder|poeir|crystal|cristal|fume|névoa|mistur/i.test(
      description,
    )
  )
    return;
  if (
    Number.isFinite(weight) &&
    weight > 0 &&
    /^https:\/\/www\.cdc\.gov\/niosh\/npg\/npgd\d{4}\.html$/.test(
      sourceUrl || '',
    )
  )
    return {
      factor: weight / 24.45,
      molecularWeight: weight,
      method: 'MOLECULAR_WEIGHT',
      sourceUrl,
      conditions: CONVERSION_CONDITIONS,
    };
}
type ConversionCandidate = { factor: number; sourceUrl: string };
export function convertConcentration(
  value: string,
  from: string,
  to: string,
  conversion: ChemicalConversion,
) {
  const a = concentrationUnit(from),
    b = concentrationUnit(to);
  if (!((a === 'ppm' && b === 'mg/m3') || (a === 'mg/m3' && b === 'ppm')))
    return;
  if (typeof value !== 'string') return;
  const m = value.trim().match(/^(<=?\s*)?(\d+(?:[.,]\d+)?)$/);
  if (!m) return;
  const n =
    Number(m[2].replace(',', '.')) *
    (a === 'ppm' ? conversion.factor : 1 / conversion.factor);
  if (!Number.isFinite(n)) return;
  return (m[1]?.trim() || '') + String(Number(n.toPrecision(15)));
}
export function conversionDescription(
  conversion: ChemicalConversion,
  originalValue: string,
  originalUnit: string,
  value: string,
  unit: string,
) {
  return `Resultado convertido: ${originalValue} ${originalUnit} → ${value} ${unit}. ${conversion.method === 'NIOSH_FACTOR' ? 'Fator NIOSH cadastrado' : `Fator calculado pela massa molar (${conversion.molecularWeight} g/mol) / 24,45 L/mol`}: 1 ppm = ${Number(conversion.factor.toPrecision(12))} mg/m³. Condições: ${conversion.conditions}.`;
}
