import { assessmentOpeningTarget as opening } from './assessment-opening-target';
import { annex11AssessmentSections } from './annex11-assessment-flow';

it.each(['PENDING', 'REVIEW'])(
  'opens directly at the saved %s neutralization task',
  (status) => {
    expect(opening(annex11AssessmentSections(status, false, false))).toEqual({
      step: 1,
      id: 'neutralization',
    });
  },
);
it.each(['DECLARED', 'DEMONSTRATED', 'NOT_DEMONSTRATED'])(
  'opens at the conclusion when %s has no outstanding task',
  (status) => {
    expect(opening(annex11AssessmentSections(status, false, false))).toEqual({
      step: 2,
      id: 'result',
    });
  },
);
it('prioritizes pending mineral identification before neutralization', () => {
  const sections = annex11AssessmentSections('PENDING', false, false, {
    complete: false,
    dirty: true,
  });
  expect(opening(sections)).toEqual({ step: 1, id: 'identification' });
});
it('selects the first technical pending substep in a four-stage review, skipping optional support', () => {
  const sections = [
    [
      { id: 'activity', state: 'complete' },
      { id: 'suggestion', state: 'optional' },
    ],
    [
      { id: 'selection', state: 'complete' },
      { id: 'references', state: 'info' },
    ],
    [
      { id: 'evidence', state: 'optional' },
      { id: 'conditions', state: 'pending' },
      { id: 'consent', state: 'pending' },
    ],
    [
      { id: 'conclusion', state: 'pending' },
      { id: 'saving', state: 'pending' },
    ],
  ];
  expect(opening(sections)).toEqual({ step: 2, id: 'conditions' });
  sections[2].forEach((s) => {
    s.state = 'complete';
  });
  expect(opening(sections)).toEqual({ step: 3, id: 'conclusion' });
  sections[0][0].state = 'pending';
  expect(opening(sections)).toEqual({ step: 0, id: 'activity' });
});
it('uses the three-stage vibration conclusion when its methodology and consent are complete', () => {
  expect(
    opening([
      [{ id: 'characterization', state: 'info' }],
      [
        { id: 'method', state: 'complete' },
        { id: 'neutralization', state: 'info' },
        { id: 'consent', state: 'complete' },
      ],
      [{ id: 'conclusion', state: 'complete' }],
    ]),
  ).toEqual({ step: 2, id: 'conclusion' });
});

it.each(['DECLARED', 'DEMONSTRATED', 'NOT_DEMONSTRATED', 'PENDING', 'REVIEW'])(
  'opens at incomplete saved mineral criteria before the %s neutralization state',
  (status) => {
    const sections = annex11AssessmentSections(status, false, false, {
      complete: false,
      dirty: false,
    });
    expect(sections[1].find((s) => s.id === 'identification')?.state).toBe(
      'pending',
    );
    expect(opening(sections)).toEqual({ step: 1, id: 'identification' });
  },
);
it.each(['DECLARED', 'DEMONSTRATED'])(
  'opens at the conclusion when mineral criteria and %s neutralization are complete',
  (status) => {
    expect(
      opening(
        annex11AssessmentSections(status, false, false, {
          complete: true,
          dirty: false,
        }),
      ),
    ).toEqual({ step: 2, id: 'result' });
  },
);
it('opens at neutralization when mineral criteria are complete and neutralization remains pending', () => {
  expect(
    opening(
      annex11AssessmentSections('PENDING', false, false, {
        complete: true,
        dirty: false,
      }),
    ),
  ).toEqual({ step: 1, id: 'neutralization' });
});
