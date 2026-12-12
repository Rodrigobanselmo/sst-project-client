export const PHYSICOCHEMICAL_FIELDS = {
  molecularWeight: 'Peso molecular',
  boilingPoint: 'Ponto de ebulição (°C)',
  meltingPoint: 'Ponto de fusão / congelamento (°C)',
  solubility: 'Solubilidade em água',
  vaporPressure: 'Pressão de vapor (mmHg)',
  ionizationPotential: 'Potencial de ionização (eV)',
  specificGravity: 'Densidade relativa (água = 1)',
  relativeGasDensity: 'Densidade relativa do gás (ar = 1)',
  flashPoint: 'Ponto de fulgor (°C)',
  upperExplosiveLimit: 'Limite superior de explosividade — LSE',
  lowerExplosiveLimit: 'Limite inferior de explosividade — LIE',
  minimumExplosiveConcentration: 'Concentração mínima explosiva',
  flammabilityClassification: 'Classificação de inflamabilidade',
  physicalDescription: 'Descrição física',
} as const;
export type PhysicochemicalKey = keyof typeof PHYSICOCHEMICAL_FIELDS;
export type PhysicochemicalField = {
  value: string;
  status?: string;
  entries?: Array<{
    sourceUrl: string;
    sourceField: string;
    originalValue: string | null;
    value?: string;
    conversions?: unknown[];
  }>;
  edited?: boolean;
};
export type PhysicochemicalProperties = {
  version: 1;
  fields: Partial<Record<PhysicochemicalKey, PhysicochemicalField>>;
};
export function parsePhysicochemicalProperties(
  input: unknown,
): PhysicochemicalProperties | undefined {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    return undefined;
  const value = input as PhysicochemicalProperties;
  if (
    value.version !== 1 ||
    !value.fields ||
    typeof value.fields !== 'object' ||
    Array.isArray(value.fields)
  )
    return undefined;
  for (const [key, field] of Object.entries(value.fields))
    if (
      !Object.hasOwn(PHYSICOCHEMICAL_FIELDS, key) ||
      !field ||
      typeof field !== 'object' ||
      typeof field.value !== 'string' ||
      field.value.length > 5000 ||
      (field.entries !== undefined &&
        (!Array.isArray(field.entries) ||
          field.entries.some(
            (e) =>
              !e ||
              (typeof e.originalValue !== 'string' &&
                e.originalValue !== null) ||
              typeof e.sourceField !== 'string' ||
              typeof e.sourceUrl !== 'string' ||
              !/^https:\/\/www\.cdc\.gov\/niosh\/npg\/npgd\d{4}\.html$/.test(
                e.sourceUrl,
              ),
          )))
    )
      return undefined;
  return value;
}
export function mergePhysicochemicalProperties(
  json: Record<string, unknown> | null | undefined,
  draft: unknown,
) {
  if (draft === undefined) return { ...json };
  const valid = parsePhysicochemicalProperties(draft);
  if (!valid) throw Error('Dados físico-químicos inválidos.');
  return { ...json, physicochemicalProperties: valid };
}
