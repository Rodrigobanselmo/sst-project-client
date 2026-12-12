type Data = Record<string, unknown>;
const object = (v: unknown): Data | undefined =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Data) : undefined;
export const CHEMICAL_SAFETY_SECTIONS = {
  incompatibilities: {
    title: 'Incompatibilidades e reatividade',
    field: 'Incompatibilities & Reactivities',
  },
  personalProtection: {
    title: 'Proteção pessoal e higiene',
    field: 'Personal Protection/Sanitation',
  },
  firstAid: { title: 'Primeiros socorros', field: 'First Aid' },
} as const;
export type ChemicalSafetySection = keyof typeof CHEMICAL_SAFETY_SECTIONS;
const pageUrl = (v: unknown): v is string =>
  typeof v === 'string' &&
  /^https:\/\/www\.cdc\.gov\/niosh\/npg\/npgd\d{4}\.html$/.test(v);
const procedureUrl = (v: unknown): v is string =>
  typeof v === 'string' &&
  /^https:\/\/www\.cdc\.gov\/niosh\/npg\/(?:firstaid|protect)\.html(?:#[\w-]+)?$/.test(
    v,
  );
export function getRiskChemicalSafety(
  json: unknown,
  cas: string | undefined | null,
  section: ChemicalSafetySection,
) {
  const data = object(json);
  const translation = object(data?.nioshChemicalSafetyTranslation);
  const source = object(data?.nioshPocketGuide);
  const normalizedCas = String(cas ?? '').replace(/\s/g, '');
  if (
    translation?.version !== 1 ||
    translation.locale !== 'pt-BR' ||
    translation.cas !== normalizedCas ||
    typeof translation.sourceSnapshotSha256 !== 'string' ||
    (source && translation.sourceSnapshotSha256 !== source.sha256)
  )
    return [];
  const entries = object(translation.sections)?.[section];
  if (!Array.isArray(entries)) return [];
  const pages = source
    ? Array.isArray(source.variants) && source.variants.length
      ? source.variants
      : [source]
    : [];
  return entries.flatMap((value) => {
    const entry = object(value);
    if (
      !entry ||
      !pageUrl(entry.sourceUrl) ||
      entry.sourceField !== CHEMICAL_SAFETY_SECTIONS[section].field ||
      typeof entry.sourceSha256 !== 'string' ||
      typeof entry.originalText !== 'string' ||
      !entry.originalText.trim() ||
      typeof entry.translatedText !== 'string' ||
      !entry.translatedText.trim()
    )
      return [];
    if (
      source &&
      !pages.some((p) => {
        const page = object(p);
        return (
          page?.sourceUrl === entry.sourceUrl &&
          page?.sha256 === entry.sourceSha256 &&
          object(object(page?.fields)?.[entry.sourceField as string])?.text ===
            entry.originalText
        );
      })
    )
      return [];
    return [
      {
        name: typeof entry.name === 'string' ? entry.name : '',
        text: entry.translatedText,
        originalText: entry.originalText,
        url: entry.sourceUrl,
        links: Array.isArray(entry.links)
          ? entry.links.filter(procedureUrl)
          : [],
      },
    ];
  });
}
