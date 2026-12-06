// Limites do S-2210: schemas/evtCAT.xsd e tipos.xsd usados pelo emissor.
export const CAT_TEXT_LIMITS = {
  obsCAT: 999,
  dscLocal: 255,
  dscLograd: 100,
  nrLograd: 10,
  complemento: 30,
  bairro: 90,
  codPostal: 12,
  dscCompLesao: 200,
  diagProvavel: 100,
  observacao: 255,
  durTrat: 4,
} as const;
export type CatLimitedField = keyof typeof CAT_TEXT_LIMITS;
export function catLengthErrors(
  values: Record<string, unknown>,
  fields: readonly CatLimitedField[],
) {
  return fields.filter(
    (field) => String(values[field] ?? '').length > CAT_TEXT_LIMITS[field],
  );
}
