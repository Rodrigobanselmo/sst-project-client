import test from 'node:test';
import assert from 'node:assert/strict';
import {
  optionalBiologicalReferences,
  scenarioActivityChoice,
} from './biological-optional-references';
import { ActivityTypeEnum } from 'core/interfaces/api/IRiskFactors';
import { isActivity } from './helpers/isQuantity';
import { biologicalClassification } from './biological-review';
const fixture = () => ({
  id: 'sanitary',
  name: 'Limpeza',
  type: 'BIO',
  grauInsalubridade: null,
  esocialCode: null,
  isPPP: false,
  activities: [],
  json: {
    biologicalReview: {
      version: 'BIO_LEGAL_BASES_20261213',
      legalBasis: 'UNSPECIFIED',
      status: 'NO_SPECIFIC_ENTRY',
      identity: { id: 'sanitary', name: 'Limpeza' },
      referenceDegree: null,
      esocialCode: null,
      condition: 'Descrição genérica',
      sources: ['https://www.gov.br/nr15'],
    },
    biologicalOptionalReferences: {
      version: 'BIO_OPTIONAL_REFERENCES_20261213',
      identity: { id: 'sanitary', name: 'Limpeza' },
      scenarioSelectionRequired: true,
      references: [
        {
          id: 'labour',
          activityType: ActivityTypeEnum.INSALUBRIDADE,
          description: 'NR-15',
          grauInsalubridade: 'MAX',
          normativeCode: 'NR15',
          normativeReference: 'Anexo 14 e Súmula 448 II',
          condition: 'Grande circulação',
          sources: ['https://www.gov.br/nr15'],
          subActivities: [{ description: 'Higienização' }],
        },
        {
          id: 'social',
          activityType: ActivityTypeEnum.NOCIVIDADE_PREVIDENCIARIA,
          description: 'Microorganismos',
          normativeCode: 'RPS',
          normativeReference: 'Anexo IV 3.0.1 g',
          referenceEsocialCode: '03.01.007',
          condition: 'Análise independente',
          sources: ['https://www.planalto.gov.br/decreto'],
          subActivities: [{ description: 'Coleta e industrialização do lixo' }],
        },
      ],
    },
  },
});
test('options enable explicit scenario activity selection without marking the catalogue', () => {
  const r = fixture(),
    before = structuredClone(r);
  assert.equal(optionalBiologicalReferences(r).length, 2);
  assert.equal(isActivity(r as any), true);
  assert.equal(biologicalClassification(r), null);
  assert.deepEqual(r, before);
});
test('labour and social selections preserve independent metadata without selecting the other option', () => {
  const r = fixture();
  const [labour, social] = optionalBiologicalReferences(r);
  const l = scenarioActivityChoice(
    labour,
    labour.subActivities![0].description,
  );
  const s = scenarioActivityChoice(
    social,
    social.subActivities![0].description,
  );
  assert.equal(l.grauInsalubridade, 'MAX');
  assert.equal(l.referenceEsocialCode, undefined);
  assert.equal(s.referenceEsocialCode, '03.01.007');
  assert.equal(s.grauInsalubridade, undefined);
  assert.equal(s.optionalReferenceId, 'social');
  assert.equal(s.normativeReference, 'Anexo IV 3.0.1 g');
  assert.equal(r.esocialCode, null);
  assert.equal(r.isPPP, false);
});
test('changed identity, incomplete contract or existing classification does not expose optional references', () => {
  for (const patch of [
    { id: 'other' },
    { name: 'other' },
    { grauInsalubridade: 'MAX' },
    { esocialCode: '03.01.007' },
  ])
    assert.deepEqual(
      optionalBiologicalReferences({ ...fixture(), ...patch }),
      [],
    );
  const r = fixture();
  r.json.biologicalOptionalReferences.references.pop();
  assert.deepEqual(optionalBiologicalReferences(r), []);
});
