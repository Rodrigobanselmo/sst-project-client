import { expect, it } from '@jest/globals';
import {
  BENZENE_ID,
  BENZENE_OTHER,
  benzeneScenarioContext,
  evaluateBenzene,
} from './benzene-assessment';
import {
  prepareActivityDraftForSave,
  persistActivityDraft,
} from './save-activity-draft';
function fixture() {
  const risk = { id: BENZENE_ID, severity: 5 };
  const value: any = {
    realActivity: 'Atividade anterior',
    activities: [
      { normativeCode: BENZENE_OTHER, activityType: 'INSALUBRIDADE' },
    ],
    benzeneAssessment: {
      version: 1,
      professionalMode: 'CURRENT_OCCUPATIONAL_RISK',
      professionalAdopted: true,
      justification: 'Fundamentação do cenário.',
    },
  };
  const row: any = {
    activities: value,
    probability: 3,
    exposure: 'HI',
    generateSources: [{ name: 'Fonte' }],
    engs: [],
    adms: [],
    epis: [],
  };
  value.benzeneAssessment.professionalContext = benzeneScenarioContext(
    risk,
    row,
  );
  value.benzeneAssessment.neutralizationContext =
    value.benzeneAssessment.professionalContext;
  return { risk, value, row };
}
it('texto adotado salva como rascunho sem carregar aprovação do cenário anterior', () => {
  const { risk, value, row } = fixture();
  const draft = {
    ...value,
    realActivity: 'Nova atividade adotada da sugestão',
  };
  const original = JSON.stringify(draft);
  const next = prepareActivityDraftForSave(draft, risk, row, 'HI');
  expect(next.realActivity).toBe(draft.realActivity);
  expect(next.benzeneAssessment.professionalAdopted).toBe(false);
  expect(next.benzeneAssessment.professionalContext).toBeUndefined();
  expect(next.benzeneAssessment.neutralizationContext).toBeUndefined();
  expect(next.benzeneAssessment.justification).toBe(
    value.benzeneAssessment.justification,
  );
  expect(evaluateBenzene(next, risk, { ...row, activities: next }).status).toBe(
    'REVIEW_REQUIRED',
  );
  expect(JSON.stringify(draft)).toBe(original);
});
it('confirmação feita expressamente para o novo texto é preservada', () => {
  const { risk, value, row } = fixture();
  const draft = {
    ...value,
    realActivity: 'Texto revisto pelo profissional',
    benzeneAssessment: { ...value.benzeneAssessment },
  };
  draft.benzeneAssessment.professionalContext = benzeneScenarioContext(risk, {
    ...row,
    activities: draft,
  });
  expect(prepareActivityDraftForSave(draft, risk, row, 'HI')).toBe(draft);
  expect(
    evaluateBenzene(draft, risk, { ...row, activities: draft }).status,
  ).toBe('CHARACTERIZED');
});
it('demais agentes e avaliações não confirmadas são preservados', () => {
  const { value, row } = fixture();
  expect(prepareActivityDraftForSave(value, { id: 'outro' }, row)).toBe(value);
  value.benzeneAssessment.professionalAdopted = false;
  expect(prepareActivityDraftForSave(value, { id: BENZENE_ID }, row)).toBe(
    value,
  );
});
it('modal só fecha depois de a persistência terminar com sucesso', async () => {
  const events: string[] = [];
  let finish!: () => void;
  const pending = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const operation = persistActivityDraft(
    () => {
      events.push('save');
      return pending;
    },
    () => events.push('close'),
  );
  expect(events).toEqual(['save']);
  finish();
  expect(await operation).toEqual({ ok: true });
  expect(events).toEqual(['save', 'close']);
});
it('erro HTTP mantém editor aberto e é tratado sem rejeição não capturada', async () => {
  const error = {
    response: { status: 400, data: { message: 'O cenário atual mudou.' } },
  };
  let closed = false;
  const result = await persistActivityDraft(
    () => Promise.reject(error),
    () => {
      closed = true;
    },
  );
  expect(result).toEqual({ ok: false, error });
  expect(closed).toBe(false);
});
it('falha síncrona também mantém o editor e permite nova tentativa', async () => {
  const error = new Error('Falha');
  let closes = 0;
  expect(
    await persistActivityDraft(
      () => {
        throw error;
      },
      () => closes++,
    ),
  ).toEqual({ ok: false, error });
  expect(closes).toBe(0);
  expect(
    await persistActivityDraft(
      () => Promise.resolve(),
      () => closes++,
    ),
  ).toEqual({ ok: true });
  expect(closes).toBe(1);
});
