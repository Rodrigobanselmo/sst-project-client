import { canSelectNeutralizationEpi, neutralizationEpiSelection } from './neutralization-epi-selection';

it.each([false, undefined, null, 'true', 1])('blocks an ineffective or unconfirmed persisted link: %s', efficientlyCheck => {
  const epi = { id: 11993, checks: { efficientlyCheck } };
  const ids = [11009];
  expect(canSelectNeutralizationEpi(epi)).toBe(false);
  expect(neutralizationEpiSelection(ids, epi, true)).toBe(ids);
  expect(ids).toEqual([11009]);
});
it('requires the saved query result: editing a separate draft or a failed save cannot unlock the old link', () => {
  const persisted = { id: 11993, checks: { efficientlyCheck: false } };
  const editing = { ...persisted, checks: { efficientlyCheck: true } };
  expect(canSelectNeutralizationEpi(persisted)).toBe(false);
  expect(editing.checks.efficientlyCheck).toBe(true);
  const refreshed = { ...persisted, checks: { efficientlyCheck: true } };
  expect(neutralizationEpiSelection([11009], refreshed, true)).toEqual([11009, 11993]);
  expect(persisted.checks.efficientlyCheck).toBe(false);
});
it('preserves other selections, avoids duplicates and never changes link checks', () => {
  const epi = { id: 11009, checks: { efficientlyCheck: true } };
  const before = JSON.stringify(epi);
  expect(neutralizationEpiSelection([11009], epi, true)).toEqual([11009]);
  expect(neutralizationEpiSelection([11009, 3], epi, false)).toEqual([3]);
  expect(JSON.stringify(epi)).toBe(before);
});
