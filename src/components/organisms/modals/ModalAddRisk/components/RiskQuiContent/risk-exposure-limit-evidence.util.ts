type Data = Record<string, unknown>;
const object = (v: unknown): Data | undefined =>
  v && typeof v === 'object' && !Array.isArray(v) ? (v as Data) : undefined;
const unitKey = (v: unknown) =>
  String(v ?? '')
    .trim()
    .toLowerCase()
    .replaceAll('³', '3')
    .replace('fibers/cm3', 'f/cc');
const numeric = (v: unknown) =>
  String(v ?? '')
    .trim()
    .replace('.', ',');

export function getExposureLimitEvidence(json: unknown) {
  const data = object(json);
  const original = object(data?.nioshPocketGuide);
  const evidence = object(data?.nioshExposureLimits);
  if (
    evidence?.version !== 1 ||
    evidence.source !== 'NIOSH_POCKET_GUIDE' ||
    typeof original?.sha256 !== 'string' ||
    evidence.sourceSnapshotSha256 !== original.sha256 ||
    !Array.isArray(evidence.entries)
  )
    return undefined;
  const pages =
    Array.isArray(original.variants) && original.variants.length
      ? original.variants
      : [original];
  const entries = evidence.entries.map(object);
  if (
    entries.length !== pages.length ||
    entries.some(
      (entry) =>
        !entry ||
        typeof entry.originalText !== 'string' ||
        !pages.some((v) => {
          const page = object(v);
          return (
            page?.sourceUrl === entry.sourceUrl &&
            page?.sha256 === entry.sourceSha256 &&
            object(object(page?.fields)?.['Exposure Limits'])?.text ===
              entry.originalText
          );
        }),
    )
  )
    return undefined;
  return {
    fields: object(evidence.fields),
    reviewRequired: Object.entries(object(evidence.fields) ?? {}).some(
      ([field, value]) => {
        const trace = object(value);
        if (trace?.action !== 'REVIEW_REQUIRED') return false;
        const specification = object(
          object(object(data?.limitSpecifications)?.fields)?.[field],
        );
        const values = specification?.values;
        return !(
          trace.reason === 'MULTIPLE_FRACTIONS_OR_FORMS' &&
          Array.isArray(values) &&
          values.length > 0 &&
          values.every((row) => {
            const item = object(row);
            return (
              typeof item?.value === 'string' &&
              /^\d+(?:[.,]\d+)?$/.test(item.value) &&
              typeof item.unit === 'string' &&
              item.unit.trim() &&
              ['TOTAL', 'RESPIRABLE', 'THORACIC', 'INHALABLE'].includes(
                String(item.fraction),
              )
            );
          })
        );
      },
    ),
    entries: entries.map((entry) => ({
      text: entry!.originalText as string,
      url:
        typeof entry!.sourceUrl === 'string' &&
        /^https:\/\/www\.cdc\.gov\/niosh\/npg\/npgd\d{4}\.html$/.test(
          entry!.sourceUrl,
        )
          ? entry!.sourceUrl
          : '',
    })),
  };
}

export function getExposureLimitHelper(
  evidence: ReturnType<typeof getExposureLimitEvidence>,
  field: string,
  currentValue: unknown,
  currentUnit: unknown,
) {
  const trace = object(evidence?.fields?.[field]);
  if (
    trace?.action !== 'FILL' ||
    typeof trace.appliedValue !== 'string' ||
    numeric(currentValue) !== trace.appliedValue ||
    typeof trace.appliedUnit !== 'string' ||
    unitKey(currentUnit) !== unitKey(trace.appliedUnit) ||
    typeof trace.sourceText !== 'string'
  )
    return undefined;
  return `Unidade: ${trace.appliedUnit}. Fonte ${trace.provider === 'OSHA' ? 'OSHA' : 'NIOSH'}: ${trace.sourceText}`;
}
