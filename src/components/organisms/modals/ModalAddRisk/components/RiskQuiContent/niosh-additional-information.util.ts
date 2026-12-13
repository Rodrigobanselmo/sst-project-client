import { PhysicochemicalField } from 'core/utils/physicochemical-properties';
export const NIOSH_ADDITIONAL_FIELDS = {
  formula: 'Fórmula química',
  conversion: 'Conversão ppm ↔ mg/m³ — NIOSH',
  rtecs: 'Identificador RTECS',
  dot: 'Identificação de transporte DOT e guia',
  cancerSite: 'Órgãos/localizações de câncer — NIOSH',
  symptoms: 'Sintomas — referência NIOSH',
  targetOrgans: 'Órgãos-alvo — referência NIOSH',
  idlh: 'IPVS/IDLH — referência NIOSH',
} as const;
export type NioshAdditionalKey = keyof typeof NIOSH_ADDITIONAL_FIELDS;
export function getNioshAdditionalInformation(
  json: unknown,
  cas: string | null | undefined,
) {
  if (!json || typeof json !== 'object' || Array.isArray(json))
    return undefined;
  const data = json as Record<string, any>;
  const root = data.nioshAdditionalInformation;
  if (
    !root ||
    root.version !== 1 ||
    root.locale !== 'pt-BR' ||
    root.cas !== String(cas ?? '').replace(/\s/g, '') ||
    !root.fields ||
    typeof root.fields !== 'object' ||
    (data.nioshPocketGuide &&
      root.sourceSnapshotSha256 !== data.nioshPocketGuide.sha256)
  )
    return undefined;
  for (const [key, f] of Object.entries(root.fields) as [
    string,
    PhysicochemicalField,
  ][]) {
    if (
      !Object.hasOwn(NIOSH_ADDITIONAL_FIELDS, key) ||
      !f ||
      typeof f.value !== 'string' ||
      !Array.isArray(f.entries) ||
      f.entries.some(
        (e) =>
          !e ||
          typeof e.sourceField !== 'string' ||
          typeof e.sourceUrl !== 'string' ||
          !/^https:\/\/www\.cdc\.gov\/niosh\/npg\/npgd\d{4}\.html$/.test(
            e.sourceUrl,
          ) ||
          (typeof e.originalValue !== 'string' && e.originalValue !== null),
      )
    )
      return undefined;
  }
  return root as {
    version: 1;
    fields: Partial<Record<NioshAdditionalKey, PhysicochemicalField>>;
    actions?: Record<string, string>;
    links?: string[];
  };
}

export function nioshSupplementLink(url: string) {
  if (url === 'https://www.cdc.gov/niosh/npg/pgintrod.html')
    return 'Como interpretar os dados do NIOSH Pocket Guide';
  if (url === 'https://www.cdc.gov/niosh/docs/2005-110/')
    return 'Publicação NIOSH sobre exames médicos — edição histórica de 2004 · p. 1';
  if (/^https:\/\/www\.ilo\.org\/dyn\/icsc\/showcard\.display\?/.test(url))
    return 'Ficha Internacional de Segurança Química — ICSC';
  return undefined;
}
