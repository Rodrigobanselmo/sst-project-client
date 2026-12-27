export const LIMIT_FIELDS = [
  'nr15lt',
  'twa',
  'stel',
  'acgihCeiling',
  'nioshRel',
  'nioshStel',
  'nioshCeiling',
  'oshaPel',
  'oshaStel',
  'oshaCeiling',
  'aihaWeel',
  'aihaWeelStel',
  'aihaWeelCeiling',
] as const;
export type LimitField = (typeof LIMIT_FIELDS)[number];
export const FRACTIONS = {
  UNSPECIFIED: 'Não especificada',
  DUST_OPERATIONS: 'Poeiras — operações do item 1 (manganês)',
  FUME_OPERATIONS: 'Operações do item 2 / fumos (manganês)',
  TOTAL: 'Total',
  RESPIRABLE: 'Respirável',
  THORACIC: 'Torácica',
  INHALABLE: 'Inalável',
  INHALABLE_VAPOR: 'Inalável e vapor (IFV)',
  VAPOR: 'Vapor',
} as const;
export type Fraction = keyof typeof FRACTIONS;
export type FractionValue = {
  value: string;
  unit: string;
  fraction: Fraction;
  notes: string;
  sourceUrl?: string;
  originalText?: string;
};
export type LimitSpecification = {
  fraction: Fraction;
  notes: string;
  values: FractionValue[];
};
export type LimitSpecifications = {
  version: 1;
  fields: Partial<Record<LimitField, LimitSpecification>>;
};
const object = (v: unknown): v is Record<string, unknown> =>
  Boolean(v) && typeof v === 'object' && !Array.isArray(v);
export function isSourceQualifiedLimitValue(
  row: Record<string, unknown>,
): boolean {
  return (
    typeof row.sourceUrl === 'string' &&
    /^https:\/\/www\.cdc\.gov\/niosh\/npg\/npgd\d{4}\.html$/.test(
      row.sourceUrl,
    ) &&
    typeof row.originalText === 'string' &&
    Boolean(row.originalText.trim()) &&
    typeof row.notes === 'string' &&
    Boolean(row.notes.trim())
  );
}
export function completeLimitValue(row: Record<string, unknown>): boolean {
  const qualified = isSourceQualifiedLimitValue(row);
  return (
    typeof row.value === 'string' &&
    (qualified ? /^(?:[<>]=?\s*)?\d+(?:[.,]\d+)?$/ : /^\d+(?:[.,]\d+)?$/).test(
      row.value,
    ) &&
    typeof row.unit === 'string' &&
    Boolean(row.unit.trim()) &&
    (row.fraction !== 'UNSPECIFIED' || qualified) &&
    (!['DUST_OPERATIONS', 'FUME_OPERATIONS'].includes(String(row.fraction)) || Number(String(row.value).replace(',', '.')) > 0)
  );
}
export function parseLimitSpecifications(
  value: unknown,
  complete = false,
): LimitSpecifications | undefined {
  if (!object(value) || value.version !== 1 || !object(value.fields))
    return undefined;
  for (const [field, spec] of Object.entries(value.fields)) {
    if (
      !(LIMIT_FIELDS as readonly string[]).includes(field) ||
      !object(spec) ||
      !Object.hasOwn(FRACTIONS, String(spec.fraction)) ||
      typeof spec.notes !== 'string' ||
      spec.notes.length > 4000 ||
      !Array.isArray(spec.values) ||
      spec.values.length > 20
    )
      return undefined;
    for (const row of spec.values) {
      if (
        !object(row) ||
        typeof row.value !== 'string' ||
        row.value.length > 80 ||
        typeof row.unit !== 'string' ||
        row.unit.length > 80 ||
        !Object.hasOwn(FRACTIONS, String(row.fraction)) ||
        typeof row.notes !== 'string' ||
        row.notes.length > 4000
      )
        return undefined;
      if (complete && !completeLimitValue(row)) return undefined;
      if (
        row.sourceUrl !== undefined &&
        (typeof row.sourceUrl !== 'string' ||
          !/^https:\/\/www\.cdc\.gov\/niosh\/npg\/npgd\d{4}\.html$/.test(
            row.sourceUrl,
          ))
      )
        return undefined;
      if (
        row.originalText !== undefined &&
        typeof row.originalText !== 'string'
      )
        return undefined;
    }
  }
  return value as unknown as LimitSpecifications;
}
export const emptyLimitSpecification = (): LimitSpecification => ({
  fraction: 'UNSPECIFIED',
  notes: '',
  values: [],
});
export function mergeLimitSpecifications(
  json: Record<string, unknown> | null | undefined,
  draft: unknown,
) {
  if (draft === undefined) return { ...json };
  const validated = parseLimitSpecifications(draft, true);
  if (!validated)
    throw Error('Preencha valor, unidade e fração dos limites específicos.');
  return { ...json, limitSpecifications: validated };
}
