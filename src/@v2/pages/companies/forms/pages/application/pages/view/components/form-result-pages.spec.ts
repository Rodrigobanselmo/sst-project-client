import assert from 'node:assert/strict';
import { getFormResultPages, resolveFormResultPage } from './form-result-pages';

const completed = {
  canViewResults: true,
  isPartialPsychosocialForm: false,
  canAnalyzeRisks: true,
  isPsychosocialForm: true,
  canViewParticipants: true,
  isDone: true,
};
const values = (access: typeof completed) =>
  getFormResultPages(access).map((page) => page.value);
assert.deepEqual(values(completed), [1, 2, 3, 4, 5, 6, 7, 8]);
assert.deepEqual(
  values({
    ...completed,
    canViewResults: false,
    canAnalyzeRisks: false,
    isDone: false,
    isPartialPsychosocialForm: true,
  }),
  [5, 6, 8],
);
assert.deepEqual(
  values({
    ...completed,
    isDone: false,
    isPartialPsychosocialForm: true,
    canAnalyzeRisks: false,
  }),
  [1, 2, 5, 6, 8],
);
assert.deepEqual(
  values({ ...completed, isPsychosocialForm: false, canAnalyzeRisks: false }),
  [1, 2, 3, 6, 7, 8],
);
assert.deepEqual(
  values({ ...completed, canViewParticipants: false }),
  [1, 2, 3, 4, 5, 7, 8],
);

const pages = getFormResultPages(completed);
assert.equal(resolveFormResultPage('relatorios', 2, pages, 1), 7); // URL wins over remembered page.
assert.equal(resolveFormResultPage(undefined, 6, pages, 1), 6);
assert.equal(resolveFormResultPage('inexistente', 6, pages, 1), 1);
assert.equal(resolveFormResultPage(['graficos', 'relatorios'], 6, pages, 1), 1);
const management = getFormResultPages({
  ...completed,
  canViewResults: false,
  canAnalyzeRisks: false,
  isDone: false,
});
assert.equal(resolveFormResultPage('analise-de-riscos', 4, management, 6), 6);
assert.equal(resolveFormResultPage(undefined, 1, management, 6), 6);
assert.equal(resolveFormResultPage('simulado', null, management, 6), 8);
console.log(
  'Form pages: completed, partial, generic, unavailable, URL and remembered selection passed.',
);
