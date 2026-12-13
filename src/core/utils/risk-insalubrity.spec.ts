import assert from 'node:assert/strict';
import test from 'node:test';
import {
  riskInsalubrity,
  nr15ChemicalReview,
  riskAsphyxiant,
  hasActivityLinkedInsalubrity,
} from './risk-insalubrity.ts';
const base = {
  version: 'NR15_CHEMICAL_REVIEW_20261212',
  status: 'GRADED',
  annex: '11',
  subject: 'Acetona',
  condition: 'Acima do limite.',
  possibleDegrees: ['MIN'],
  referenceDegree: 'MIN',
  identity: { cas: '67-64-1', name: 'Acetona' },
};
const risk = {
  type: 'QUI',
  cas: '67-64-1',
  grauInsalubridade: 'MIN',
  json: { nr15ChemicalReview: base },
};
test('grade drives the tag, never a manually typed name or eSocial code', () => {
  assert.equal(riskInsalubrity(risk)?.label, 'Insalubre · 10%');
  assert.equal(riskInsalubrity({}), null);
  assert.equal(
    riskInsalubrity({ type: 'QUI', grauInsalubridade: 'MED' })?.label,
    'Insalubre · 20%',
  );
  assert.equal(
    riskInsalubrity({ type: 'QUI', grauInsalubridade: 'MAX' })?.label,
    'Insalubre · 40%',
  );
});
test('changed identity or grade invalidates the displayed review', () => {
  assert.equal(
    riskInsalubrity({ ...risk, cas: '75-01-4' })?.label,
    'Revisão NR-15 pendente',
  );
  assert.equal(
    riskInsalubrity({ ...risk, grauInsalubridade: 'MAX' })?.label,
    'Revisão NR-15 pendente',
  );
});
test('multiple possible degrees do not become a fixed legal conclusion', () => {
  const review = {
    ...base,
    status: 'CONDITIONAL_ACTIVITY',
    referenceDegree: null,
    possibleDegrees: ['MIN', 'MED', 'MAX'],
  };
  assert.equal(
    riskInsalubrity({
      ...risk,
      grauInsalubridade: null,
      json: { nr15ChemicalReview: review },
    })?.label,
    'Enquadramento condicionado à atividade',
  );
});
test('single Annex 13 degree is explicitly conditional', () => {
  assert.equal(
    riskInsalubrity({
      ...risk,
      json: { nr15ChemicalReview: { ...base, status: 'CONDITIONAL_ACTIVITY' } },
    })?.label,
    'Insalubre · 10% (cond.)',
  );
});
test('special cases never become non-insalubre just because their degree is empty', () => {
  for (const status of [
    'LISTED_NO_DEGREE',
    'ZERO_EXPOSURE',
    'BENZENE_13A',
    'IDENTITY_REVIEW',
    'REVIEW_REQUIRED',
  ]) {
    const result = riskInsalubrity({
      ...risk,
      grauInsalubridade: null,
      json: {
        nr15ChemicalReview: {
          ...base,
          status,
          referenceDegree: null,
          possibleDegrees: [],
        },
      },
    });
    assert(result);
    assert(!result.label.startsWith('Não enquadrado'));
  }
});
test('negative review is bounded to the reviewed annexes; malformed metadata is rejected', () => {
  assert.equal(
    riskInsalubrity({
      ...risk,
      grauInsalubridade: null,
      json: {
        nr15ChemicalReview: {
          ...base,
          status: 'NO_SPECIFIC_ENTRY',
          referenceDegree: null,
          possibleDegrees: [],
        },
      },
    })?.label,
    'Sem enquadramento específico · NR-15 (11–13)',
  );
  assert.equal(
    nr15ChemicalReview({
      json: { nr15ChemicalReview: { ...base, possibleDegrees: ['INVALID'] } },
    }),
    null,
  );
  assert.equal(
    nr15ChemicalReview({
      json: { nr15ChemicalReview: { ...base, status: 'UNKNOWN' } },
    }),
    null,
  );
});

test('biological and physical classification remains outside this chemical review', () => {
  assert.equal(riskInsalubrity({ ...risk, type: 'BIO' }), null);
  assert.equal(riskInsalubrity({ ...risk, type: 'FIS' }), null);
});

test('asphyxiant tag stays visible independently from a degree edit, but never transfers to a different CAS', () => {
  const source = {
    ...risk,
    grauInsalubridade: null,
    json: {
      nr15ChemicalReview: {
        ...base,
        status: 'LISTED_NO_DEGREE',
        referenceDegree: null,
        possibleDegrees: [],
      },
    },
  };
  assert.equal(riskAsphyxiant(source)?.label, 'Asfixiante simples');
  assert.equal(
    riskAsphyxiant({ ...source, grauInsalubridade: 'MAX' })?.label,
    'Asfixiante simples',
  );
  assert.equal(riskAsphyxiant({ ...source, cas: '75-01-4' }), null);
  assert.equal(riskAsphyxiant({ ...source, type: 'BIO' }), null);
  assert.equal(riskAsphyxiant(risk), null);
});

test('known chemical asphyxiants keep their insalubrity tag independently', () => {
  const source = { type: 'QUI', cas: '630-08-0', grauInsalubridade: 'MAX' };
  assert.equal(riskAsphyxiant(source)?.label, 'Asfixiante químico');
  assert.equal(riskInsalubrity(source)?.label, 'Insalubre · 40%');
  assert.equal(
    riskAsphyxiant({ ...source, cas: '460-19-5' })?.label,
    'Asfixiante químico',
  );
  assert.equal(riskAsphyxiant({ ...source, cas: '75-01-4' }), null);
});

test('agent eligibility is displayed independently from a diagnosed workplace scenario', () => {
  const eligibility = {
    version: 'NR15_ELIGIBILITY_17_20261212',
    decision: 'ELIGIBLE',
    family: 'Fenóis',
  };
  assert.equal(
    riskInsalubrity({
      ...risk,
      json: {
        nr15ChemicalReview: {
          ...base,
          status: 'CONDITIONAL_ACTIVITY',
          eligibility,
        },
      },
    })?.label,
    'Elegível à insalubridade · 10%',
  );
  assert.equal(
    riskInsalubrity({
      ...risk,
      grauInsalubridade: null,
      json: {
        nr15ChemicalReview: {
          ...base,
          status: 'CONDITIONAL_ACTIVITY',
          referenceDegree: null,
          possibleDegrees: ['MED', 'MAX'],
          eligibility,
        },
      },
    })?.label,
    'Elegível à insalubridade',
  );
  assert.equal(
    riskInsalubrity({
      ...risk,
      json: {
        nr15ChemicalReview: {
          ...base,
          eligibility: { ...eligibility, decision: 'NOT_ESTABLISHED' },
        },
      },
    })?.label,
    'Elegibilidade NR-15 a confirmar',
  );
  assert.equal(
    riskInsalubrity({
      ...risk,
      json: {
        nr15ChemicalReview: {
          ...base,
          eligibility: { ...eligibility, decision: 'invalid' },
        },
      },
    })?.label,
    'Revisão NR-15 pendente',
  );
});

test('the pilot classification explicitly links the degree to the activity and never picks the maximum', () => {
  const linked = {
    ...risk,
    grauInsalubridade: null,
    json: {
      nr15ChemicalReview: {
        ...base,
        degreeDefinition: 'ACTIVITY_LINKED',
        referenceDegree: null,
        possibleDegrees: ['MED', 'MAX'],
      },
    },
  };
  assert.equal(
    riskInsalubrity(linked)?.label,
    'Insalubre — grau vinculado à atividade',
  );
  assert.equal(hasActivityLinkedInsalubrity(linked), true);
  assert.equal(hasActivityLinkedInsalubrity(risk), false);
  assert.equal(
    hasActivityLinkedInsalubrity({ ...linked, cas: 'other' }),
    false,
  );
  assert.equal(
    riskInsalubrity({ ...linked, grauInsalubridade: 'MAX' })?.label,
    'Revisão NR-15 pendente',
  );
});
