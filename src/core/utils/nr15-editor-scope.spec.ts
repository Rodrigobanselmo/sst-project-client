import {
  isPhysicalQuantitativeNr15Risk,
  quantitativeNr15ReviewDraft,
  requestsNr15Editor,
} from './nr15-editor-scope';

it.each(['1', '2', '3', '5'])(
  'uses quantitative flow for NR15 physical annex %s',
  (appendix) => {
    expect(isPhysicalQuantitativeNr15Risk({ type: 'FIS', appendix })).toBe(
      true,
    );
  },
);
it.each(['6', '7', '8', '9', '10', '11', '12', '13', '14'])(
  'keeps other NR15 editors independent: %s',
  (appendix) => {
    expect(isPhysicalQuantitativeNr15Risk({ type: 'FIS', appendix })).toBe(
      false,
    );
  },
);
it('does not infer NR15 scope from the number of an NR16 annex', () => {
  expect(
    isPhysicalQuantitativeNr15Risk({
      type: 'ACI',
      appendix: '1',
      otherAppendix: 'NR 16 Anexo 1',
    }),
  ).toBe(false);
  expect(requestsNr15Editor({ assessmentScope: 'NR15' })).toBe(true);
  expect(requestsNr15Editor({})).toBe(false);
});
it('updates only NR15 review while retaining other saved technical payloads', () => {
  const previous = {
    realActivity: 'Texto anterior',
    activities: [
      { activityType: 'PERICULOSIDADE', normativeCode: 'NR16_RAD_1' },
    ],
    radiationConditions: { version: 1, operations: [] },
    radiationReview: { accepted: true, context: 'existing' },
    unknownLegacyField: { keep: true },
  };
  const snapshot = JSON.stringify(previous),
    review = { version: 1, accepted: true, context: 'nr15-context' };
  expect(quantitativeNr15ReviewDraft(previous, review)).toEqual({
    ...previous,
    nr15ActivityReview: review,
  });
  expect(JSON.stringify(previous)).toBe(snapshot);
});
it('keeps absent quantitative descriptions empty, without inventing an activity', () => {
  expect(
    quantitativeNr15ReviewDraft(null, {
      version: 1,
      accepted: false,
      context: '',
    }),
  ).toMatchObject({ realActivity: '', activities: [] });
});
