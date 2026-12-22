import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  biologicalLegacyActivities,
  biologicalLegacyActivityDraft,
} from './biological-legacy-activities';
import {
  biologicalAllowedDegrees,
  evaluateBiologicalAnnex14,
  validBiologicalActivities,
  synchronizeBiologicalMutation,
} from './biological-annex14';

const description =
  'Trabalhos e operações em contato permanente com pacientes, animais ou com material infecto-contagiante, em:';
const subActivity =
  'Contato em laboratórios, com animais destinados ao preparo de soro, vacinas e outros produtos.';
const legacy = {
  description: 'Insalubre em Grau Médio — ' + description,
  subActivity,
  activityType: 'INSALUBRIDADE',
};
const catalogue = {
  description,
  subActivities: [{ description: subActivity }],
  activityType: 'INSALUBRIDADE',
  normativeCode: 'NR15_14_07',
  grauInsalubridade: 'MED',
  normativeReference: 'NR-15 · Anexo 14 · Agentes biológicos · Grau médio',
};
const risk = {
  id: '11a13ffc-c394-4439-ac5b-ebd350eb6815',
  type: 'BIO',
  grauInsalubridade: 'MED',
  activities: [catalogue],
};

test('legacy animal-lab selection becomes a valid save contract without inventing facts or mutating source', () => {
  const original = JSON.stringify({ risk, legacy });
  const selected = biologicalLegacyActivities(risk, [legacy]);
  assert.deepEqual(selected[0], {
    ...legacy,
    normativeCode: catalogue.normativeCode,
    normativeReference: catalogue.normativeReference,
  });
  const activities = {
    realActivity: 'Sedação dos animais.',
    activities: selected,
    biologicalConditions: {
      version: 2,
      conclusionMode: 'NR15_LITERAL',
      operations: [],
    },
  };
  assert.equal(validBiologicalActivities(activities, risk), true);
  const result = evaluateBiologicalAnnex14(risk, { activities });
  assert.equal(result.status, 'INSUFFICIENT');
  assert.equal(result.degree, null);
  assert.equal(JSON.stringify({ risk, legacy }), original);
  assert.deepEqual(biologicalAllowedDegrees(risk), ['MED']);
  assert.deepEqual(biologicalLegacyActivities(risk, selected), selected);
});

test('unknown, ambiguous, contradictory and cross-factor selections are never repaired by guessing', () => {
  const cases = [
    [{ ...risk, id: 'OTHER' }, legacy],
    [{ ...risk, type: 'FIS' }, legacy],
    [{ ...risk, activities: [catalogue, catalogue] }, legacy],
    [{ ...risk, activities: [] }, legacy],
    [
      risk,
      { ...legacy, subActivity: 'Contato com animais em outra atividade' },
    ],
    [risk, { ...legacy, description: 'Outra atividade' }],
    [risk, { ...legacy, grauInsalubridade: 'MAX' }],
    [
      risk,
      { ...legacy, description: legacy.description.replace('Médio', 'Máximo') },
    ],
    [risk, { ...legacy, normativeCode: 'NR15_14_02' }],
    [risk, { ...legacy, optionalReferenceId: 'outro' }],
    [risk, { ...legacy, normativeReference: 'Outra referência' }],
    [{ ...risk, grauInsalubridade: 'MAX' }, legacy],
  ] as const;
  for (const [source, selection] of cases)
    assert.equal(biologicalLegacyActivities(source, [selection])[0], selection);
});

test('maximum-grade catalogue recovers only its own exact activity and retains 40% restriction', () => {
  const choice = {
    activityType: 'INSALUBRIDADE',
    description:
      'Insalubre em Grau Máximo — Trabalho ou operações, em contato permanente com:',
    subActivity: 'Lixo urbano (coleta e industrialização).',
  };
  const maximum = {
    id: '816f5007-6948-4fba-8f6a-d2fc66bc11b8',
    type: 'BIO',
    grauInsalubridade: 'MAX',
    activities: [
      {
        ...choice,
        description: 'Trabalho ou operações, em contato permanente com:',
        normativeCode: 'NR15_14_04',
        grauInsalubridade: 'MAX',
        subActivities: [{ description: choice.subActivity }],
      },
    ],
  };
  const selected = biologicalLegacyActivities(maximum, [choice]);
  assert.equal(selected[0].normativeCode, 'NR15_14_04');
  assert.deepEqual(biologicalAllowedDegrees(maximum), ['MAX']);
  assert.equal(
    validBiologicalActivities(
      {
        activities: selected,
        biologicalConditions: {
          version: 2,
          operations: [],
          conclusionMode: 'PROFESSIONAL',
          professionalResult: 'MED',
        },
      },
      maximum,
    ),
    false,
  );
  for (const professionalResult of ['MAX', 'NONE'])
    assert.equal(
      validBiologicalActivities(
        {
          activities: selected,
          biologicalConditions: {
            version: 2,
            operations: [],
            conclusionMode: 'PROFESSIONAL',
            professionalResult,
          },
        },
        maximum,
      ),
      true,
    );
});

test('recovered draft saves atomically with the existing habituality and no inferred answers', () => {
  const source = {
    activities: [legacy],
    realActivity: 'Sedação dos animais.',
    exposure: 'HP',
  };
  const draft = biologicalLegacyActivityDraft(risk, source);
  assert.deepEqual(draft.conditions.operations, [
    { code: 'NR15_14_07', routine: 'CONTINUOUS' },
  ]);
  const activities = {
    realActivity: source.realActivity,
    activities: draft.activities,
    biologicalConditions: draft.conditions,
  };
  const mutation = synchronizeBiologicalMutation(
    { activities },
    {
      activities: { activities: [legacy], realActivity: source.realActivity },
      exposure: source.exposure,
    },
    risk,
  );
  assert.equal(mutation.exposure, 'HP');
  assert.equal(validBiologicalActivities(mutation.activities, risk), true);
  assert.equal(
    evaluateBiologicalAnnex14(risk, { ...mutation, exposure: source.exposure })
      .status,
    'INSUFFICIENT',
  );
  assert.deepEqual(source.activities, [legacy]);
  const unknown = biologicalLegacyActivityDraft(risk, { activities: [legacy] });
  assert.deepEqual(unknown.conditions.operations, [
    { code: 'NR15_14_07', routine: 'UNKNOWN' },
  ]);
});

// Sanitized catalogue metadata; no company assessments or exposure answers.
import biologicalCatalogue from './biological-legacy-catalogue.spec.fixture.json';
for (const factor of biologicalCatalogue) {
  test(`${factor.grauInsalubridade}: ${factor.name} — legacy recognition, atomic save and fixed degree`, () => {
    const activity = factor.activities[0];
    const choice = {
      activityType: 'INSALUBRIDADE',
      description: `Insalubre em Grau ${factor.grauInsalubridade === 'MAX' ? 'Máximo' : 'Médio'} — ${activity.description}`,
      subActivity: activity.subActivities[0].description,
    };
    for (const exposure of ['HP', 'HI', 'O', null]) {
      const previous = {
        activities: {
          activities: [choice],
          realActivity: 'Descrição já registrada.',
        },
        exposure,
      };
      const before = JSON.stringify({ factor, previous });
      const draft = biologicalLegacyActivityDraft(factor, {
        ...previous.activities,
        exposure,
      });
      assert.equal(draft.recovered.length, 1);
      assert.deepEqual(draft.activities[0], {
        ...choice,
        normativeCode: activity.normativeCode,
        normativeReference: activity.normativeReference,
      });
      assert.deepEqual(draft.conditions.operations, [
        {
          code: activity.normativeCode,
          routine:
            exposure === 'HP'
              ? 'CONTINUOUS'
              : exposure === 'HI'
                ? 'INTERMITTENT'
                : exposure === 'O'
                  ? 'EVENTUAL'
                  : 'UNKNOWN',
        },
      ]);
      const next = {
        ...previous.activities,
        activities: draft.activities,
        biologicalConditions: draft.conditions,
      };
      const mutation = synchronizeBiologicalMutation(
        { activities: next },
        previous,
        factor,
      );
      assert.equal(mutation.exposure, exposure);
      assert.equal(validBiologicalActivities(next, factor), true);
      assert.equal(
        evaluateBiologicalAnnex14(factor, mutation).status,
        'INSUFFICIENT',
      );
      assert.deepEqual(biologicalAllowedDegrees(factor), [
        factor.grauInsalubridade,
      ]);
      for (const result of ['MED', 'MAX', 'NONE']) {
        assert.equal(
          validBiologicalActivities(
            {
              ...next,
              biologicalConditions: {
                ...draft.conditions,
                conclusionMode: 'PROFESSIONAL',
                professionalResult: result,
              },
            },
            factor,
          ),
          result === 'NONE' || result === factor.grauInsalubridade,
        );
      }
      assert.equal(JSON.stringify({ factor, previous }), before);
    }
  });
}

test('reviewed infectocontagiosas spelling recovers isolation identity without relaxing meaning or grade', () => {
  const factor = biologicalCatalogue.find(
    (f) => f.activities[0].normativeCode === 'NR15_14_01',
  )!;
  const activity = factor.activities[0];
  const choice = {
    activityType: 'INSALUBRIDADE',
    description: 'Insalubre em Grau Máximo — ' + activity.description,
    subActivity: activity.subActivities[0].description.replace(
      'infecto-contagiosas',
      'infectocontagiosas',
    ),
  };
  const draft = biologicalLegacyActivityDraft(factor, {
    activities: [choice],
    exposure: null,
  });
  assert.equal(draft.activities[0].normativeCode, 'NR15_14_01');
  assert.equal(draft.activities[0].subActivity, choice.subActivity);
  for (const selection of [
    {
      ...choice,
      subActivity: choice.subActivity.replace(
        'em isolamento',
        'fora de isolamento',
      ),
    },
    {
      ...choice,
      subActivity: choice.subActivity.replace(
        'não previamente esterilizados',
        'previamente esterilizados',
      ),
    },
    { ...choice, description: choice.description.replace('Máximo', 'Médio') },
  ])
    assert.equal(biologicalLegacyActivities(factor, [selection])[0], selection);
});
