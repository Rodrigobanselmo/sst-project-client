type Data = Record<string, unknown>;
const object = (value: unknown): Data | undefined =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Data)
    : undefined;

export function getRiskRespiratoryRecommendations(json: unknown) {
  const data = object(json);
  const source = object(data?.nioshPocketGuide);
  const variants = Array.isArray(source?.variants) ? source.variants : [];
  const translation = object(data?.nioshRespiratoryTranslation);
  const entries =
    translation?.version === 1 &&
    translation.locale === 'pt-BR' &&
    typeof source?.sha256 === 'string' &&
    translation.sourceSnapshotSha256 === source.sha256 &&
    Array.isArray(translation.entries)
      ? translation.entries
      : [];

  return (variants.length ? variants : [source]).flatMap((value) => {
    const item = object(value);
    const fields = object(item?.fields);
    const original =
      object(item?.respiratoryProtection)?.text ??
      object(fields?.['Respirator Recommendations'])?.text;
    if (typeof original !== 'string' || !original.trim()) return [];
    const match = entries
      .map(object)
      .find(
        (entry) =>
          entry &&
          entry.sourceUrl === item?.sourceUrl &&
          typeof item?.sha256 === 'string' &&
          entry.sourceSha256 === item.sha256 &&
          entry.originalText === original &&
          typeof entry.translatedText === 'string' &&
          entry.translatedText.trim(),
      );
    const translated = match?.translatedText;
    return [
      {
        name: typeof item?.name === 'string' ? item.name : '',
        originalText: original,
        text: typeof translated === 'string' ? translated : original,
        translated: typeof translated === 'string',
        url:
          typeof item?.sourceUrl === 'string' &&
          /^https:\/\/www\.cdc\.gov\/niosh\/npg\/npgd\d{4}\.html$/.test(
            item.sourceUrl,
          )
            ? item.sourceUrl
            : '',
      },
    ];
  });
}
