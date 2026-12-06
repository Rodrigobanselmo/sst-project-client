import assert from 'node:assert/strict';
import {
  mergeHolidaySearch,
  HolidayDraft,
  HolidaySearchResult,
} from './holiday-import';
const manual = {
  date: '2027-01-01',
  name: 'Nome revisado pelo usuário',
  level: 'NATIONAL' as const,
  sourceUrl: 'https://www.planalto.gov.br/lei',
};
const draft: HolidayDraft = {
  state: 'BA',
  municipality: 'Salvador',
  municipalityCode: '2927408',
  coverageFrom: '2027-01-01',
  coverageThrough: '2027-12-31',
  holidays: [manual],
  reviewNote: 'Preservar',
};
const result: HolidaySearchResult = {
  version: 'OFFICIAL_HOLIDAY_DRAFT_V1',
  state: 'BA',
  municipality: 'Salvador',
  municipalityCode: '2927408',
  year: 2027,
  sources: [],
  warnings: ['Cobertura municipal pendente'],
  holidays: [
    { ...manual, name: 'Ano Novo' },
    {
      date: '2027-06-24',
      name: 'São João',
      level: 'MUNICIPAL',
      sourceUrl: 'https://www.trf1.jus.br/fonte',
      confirmation: 'NEEDS_REVIEW',
    },
  ],
};
const merged = mergeHolidaySearch(draft, result);
assert.deepEqual(merged.holidays[0], manual);
assert.equal(merged.holidays.length, 2);
assert.equal(merged.holidays[1].confirmation, 'NEEDS_REVIEW');
assert.match(merged.importReviews![0].warnings.join(' '), /preservadas/);
assert.equal(merged.reviewNote, 'Preservar');
assert.deepEqual(draft.holidays, [manual]);
assert.equal(mergeHolidaySearch(merged, result).holidays.length, 2);
assert.equal(mergeHolidaySearch(merged, result).importReviews!.length, 1);
assert.throws(
  () => mergeHolidaySearch(draft, { ...result, municipalityCode: '2905701' }),
  /não corresponde/,
);
assert.throws(
  () => mergeHolidaySearch(draft, { ...result, year: 2035 }),
  /quatro anos/,
);
assert.throws(
  () =>
    mergeHolidaySearch(draft, {
      ...result,
      holidays: [{ ...manual, date: '2026-01-01' }],
    }),
  /fora do ano/,
);
console.log(
  'Importação: preservação de edição manual, isolamento municipal, deduplicação, evidências e limites aprovados.',
);

const pending = {
  ...manual,
  name: 'Ano Novo',
  confirmation: 'NEEDS_REVIEW' as const,
};
const refreshed = mergeHolidaySearch(
  {
    ...draft,
    holidays: [pending],
    importReviews: [
      {
        ...result,
        sources: [
          {
            level: 'NATIONAL',
            sourceUrl: pending.sourceUrl,
            status: 'REVIEWED_BASE',
            checkedAt: '2026-12-06T12:00:00.000Z',
            note: 'Fonte indisponível',
          },
        ],
      },
    ],
  },
  {
    ...result,
    holidays: [
      {
        ...pending,
        sourceUrl:
          'https://legis.senado.leg.br/norma/552483/publicacao/15677132',
        confirmation: 'SOURCE_CHECKED',
      },
    ],
  },
);
assert.equal(refreshed.holidays[0].confirmation, 'SOURCE_CHECKED');
assert.match(refreshed.holidays[0].sourceUrl, /senado/);
