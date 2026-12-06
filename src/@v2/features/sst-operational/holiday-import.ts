export type ImportedHoliday = {
  date: string;
  name: string;
  level: 'NATIONAL' | 'STATE' | 'MUNICIPAL';
  sourceUrl: string;
  confirmation?: 'SOURCE_CHECKED' | 'NEEDS_REVIEW' | 'REVIEWED';
  evidenceNote?: string;
};
export type HolidayImportReview = {
  version: string;
  year: number;
  state: string;
  municipalityCode: string;
  sources: {
    level: string;
    sourceUrl: string;
    status: string;
    checkedAt: string;
    note: string;
    sha256?: string;
  }[];
  warnings: string[];
};
export type HolidaySearchResult = HolidayImportReview & {
  municipality: string;
  holidays: ImportedHoliday[];
};
export type HolidayDraft = {
  name?: string;
  state: string;
  municipality: string;
  municipalityCode: string;
  coverageFrom: string;
  coverageThrough: string;
  holidays: ImportedHoliday[];
  reviewNote: string;
  importReviews?: HolidayImportReview[];
};
/** An explicit search adds to a draft; existing dates and manual edits always win. */
export function mergeHolidaySearch(
  draft: HolidayDraft,
  result: HolidaySearchResult,
): HolidayDraft {
  if (
    result.version !== 'OFFICIAL_HOLIDAY_DRAFT_V1' ||
    result.state !== draft.state ||
    result.municipalityCode !== draft.municipalityCode ||
    !Number.isInteger(result.year) ||
    result.year < 2024 ||
    result.year > 2035
  )
    throw new Error(
      'A busca não corresponde ao município e ao ano selecionados.',
    );
  const from = [draft.coverageFrom, `${result.year}-01-01`]
    .filter(Boolean)
    .sort()[0];
  const through = [draft.coverageThrough, `${result.year}-12-31`]
    .filter(Boolean)
    .sort()
    .at(-1)!;
  if (Number(through.slice(0, 4)) - Number(from.slice(0, 4)) > 3)
    throw new Error(
      'A busca ampliaria a cobertura para mais de quatro anos. Crie outro calendário para esse período.',
    );
  const dates = new Map(draft.holidays.map((h) => [h.date, h]));
  const conflicts: string[] = [];
  for (const holiday of result.holidays) {
    if (!holiday.date.startsWith(`${result.year}-`))
      throw new Error('A fonte retornou uma data fora do ano solicitado.');
    const previous = dates.get(holiday.date);
    if (!previous) dates.set(holiday.date, holiday);
    else if (
      previous.confirmation === 'NEEDS_REVIEW' &&
      holiday.confirmation === 'SOURCE_CHECKED' &&
      previous.name === holiday.name &&
      previous.level === holiday.level &&
      draft.importReviews?.some(
        (report) =>
          report.year === result.year &&
          report.sources.some(
            (source) => source.sourceUrl === previous.sourceUrl,
          ),
      )
    ) {
      // Refresh evidence of an unchanged imported date after an official source recovers.
      // Manual names/sources outside the import record and human-reviewed rows stay intact.
      dates.set(holiday.date, {
        ...previous,
        sourceUrl: holiday.sourceUrl,
        confirmation: holiday.confirmation,
        evidenceNote: holiday.evidenceNote,
      });
    } else if (
      previous.name !== holiday.name ||
      previous.level !== holiday.level ||
      previous.sourceUrl !== holiday.sourceUrl
    )
      conflicts.push(holiday.date);
  }
  if (dates.size > 200)
    throw new Error('O calendário ultrapassaria o limite de 200 feriados.');
  const warnings = [
    ...result.warnings,
    ...(conflicts.length
      ? [
          `Datas já cadastradas foram preservadas; confira diferenças de nome, abrangência ou fonte em: ${conflicts.join(', ')}.`.slice(
            0,
            1000,
          ),
        ]
      : []),
  ];
  const report: HolidayImportReview = {
    version: result.version,
    state: result.state,
    municipalityCode: result.municipalityCode,
    year: result.year,
    sources: result.sources,
    warnings,
  };
  const importReviews = [
    ...(draft.importReviews || []).filter((r) => r.year !== result.year),
    report,
  ];
  if (importReviews.length > 4)
    throw new Error('Use outro calendário para importar mais de quatro anos.');
  return {
    ...draft,
    coverageFrom: from,
    coverageThrough: through,
    holidays: [...dates.values()].sort((a, b) => a.date.localeCompare(b.date)),
    importReviews,
  };
}
