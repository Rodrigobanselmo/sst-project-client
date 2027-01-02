import assert from 'node:assert/strict';
import { heatConfirmationStatus, heatDraftBaselineAction, canRestoreHeatChecks, canSaveHeatDraft, heatDraftReviewLabels, heatEditKey } from './heat-edit-state';
import { activeHeatDraft } from '@v2/pages/companies/ho-monitoring/ho-heat-records';
const q = {
  measuredOn: '2026-06-18',
  heatAssessment: { reviewed: true, clothing: 'UNIFORM' },
  heatMeasurementTimeline: { revision: 2 },
  heatCollectors: [{ id: 1 }],
  professionalReview: { notes: 'ok', audit: { actorId: 1 } },
};
const draft = {
  ...q,
  draftOnly: true,
  draftName: 'Ficha',
  draftBindingIds: ['a'],
  heatAssessment: { ...q.heatAssessment, reviewed: false },
  professionalReview: { notes: 'ok' },
  heatMeasurementTimeline: { revision: 0 },
};
const check = (patch = {}) =>
  activeHeatDraft({
    quantity: q,
    collectionRevision: 1,
    source: {
      fieldSheet: { name: 'Ficha', riskDataId: 'a', quantity: {} },
      json: { heatDrafts: { 1: { ...draft, ...patch } } },
    },
  } as any);
assert.equal(check(), undefined);
for (const patch of [
  { draftName: 'Outro' },
  { draftBindingIds: [] },
  { heatCollectors: [] },
  { professionalReview: { notes: 'new' } },
  { measuredOn: '2026-06-19' },
  { adoptionDraft: { items: [{}] } },
  { heatAssessment: { reviewed: false, clothing: 'OTHER' } },
  { heatMeasurementTimeline: { timeAdjustments: [{}] } },
])
  assert.ok(check(patch));
const f: any = {
  ...q,
  heatFieldSourceName: 'Ficha',
  heatBindingIds: ['a'],
  heatProfessionalNotes: 'ok',
  heatAdoptions: [],
  heatWithdrawals: [],
  heatJobEdits: [],
  heatTimeConfirmations: [],
  heatTechnicalAction: 'KEEP',
};
const key = (patch = {}, decisions = true) =>
  heatEditKey({ ...f, ...patch }, undefined, undefined, decisions);
assert.equal(key({ heatSavedAt: 'ontem' }), key());
assert.notEqual(key({ heatTechnicalAction: 'CLEAR' }), key());
assert.equal(
  key(
    { heatTechnicalAction: 'CLEAR', heatAssessment: draft.heatAssessment },
    false,
  ),
  key({}, false),
);
for (const patch of [
  { heatCollectors: [] },
  { heatAdoptions: [{}] },
  { heatTimeConfirmations: [{}] },
  { heatBindingIds: [] },
  { heatFieldSourceName: 'Outra' },
  { heatProfessionalNotes: 'xx' },
  { selectionReason: 'abc' },
  { heatJobEdits: [{}] },
  { heatWithdrawals: [{}] },
])
  assert.notEqual(key(patch), key());

const fresh = { ...f, heatIndependent: true, heatNewFieldSheet: true,
  heatDraft: false, heatFieldOperation: 'NEW_MEASUREMENT' as const, heatFieldSourceName: '' };
const initial = heatEditKey(fresh);
const editable = (patch = {}) => canSaveHeatDraft(fresh, heatEditKey({ ...fresh, ...patch }) !== initial);
assert.equal(editable(), false);
assert.equal(editable({ heatFieldSourceName: '  ' }), false);
assert.equal(editable({ heatFieldSourceName: 'Coleta' }), true);
assert.equal(editable({ heatFieldSourceName: '' }), false);
assert.equal(editable({ heatAssessment: { ...q.heatAssessment, clothing: 'OTHER' } }), true);
const repeatSheet = { ...fresh, heatNewFieldSheet: false };
assert.equal(canSaveHeatDraft(repeatSheet, false), true);
assert.equal(canSaveHeatDraft({ ...repeatSheet, heatDraft: true }, false), false);
assert.equal(canSaveHeatDraft({ ...repeatSheet, heatFieldOperation: 'CORRECTION' }, false), false);
assert.equal(canSaveHeatDraft({ ...repeatSheet, heatFieldOperation: 'VIEW' }, true), false);

assert.deepEqual(heatDraftReviewLabels('Sem confirmação', false, false, false), {
  professional: 'Rascunho · Sem confirmação',
  summary: 'Rascunho · Sem novas alterações',
});
assert.match(heatDraftReviewLabels('Sem confirmação', true, false, false).summary, /não salvas/);
assert.match(heatDraftReviewLabels('Ambas marcadas', false, false, true).summary, /final pendente/);
assert.match(heatDraftReviewLabels('Sem confirmação', true, true, false).summary, /Aplicação a conferir/);
assert.equal(heatDraftReviewLabels(undefined, false, false, false).professional, 'Rascunho');

const official22 = {
  ...f, heatIndependent: true, heatFieldOperation: 'CORRECTION',
  heatOriginalMeasurement: { heatReviewAudit: { actorId: 1 } },
  heatAssessment: { ...q.heatAssessment, stabilized: true, representative: true,
    situations: [{ id: 'a', variableConfirmed: true, readings: ['27,6'] },
      { id: 'b', declared: true, readings: ['28'] }] },
};
const reverted22 = {
  ...official22, heatTechnicalAction: 'CLEAR',
  heatAssessment: { ...official22.heatAssessment, reviewed: false, stabilized: false,
    representative: false, situations: [{ id: 'a', variableConfirmed: false, readings: ['27,6'] },
      { id: 'b', declared: false, readings: ['28'] }] },
};
const restore22 = (patch = {}, manual = false) =>
  canRestoreHeatChecks(official22, { ...reverted22, ...patch }, q.measuredOn, '', manual);
assert.ok(restore22());
assert.equal(restore22({}, true), false);
for (const patch of [
  { heatAssessment: { ...reverted22.heatAssessment, situations: [
    reverted22.heatAssessment.situations[0], { id: 'b', declared: false, readings: ['29'] }] } },
  { heatAssessment: { ...reverted22.heatAssessment, clothing: 'OTHER' } },
  { heatTechnicalAction: 'CONFIRM' }, { heatEngineChanged: true }, { heatDraft: true },
  { heatFieldOperation: 'NEW_MEASUREMENT' }, { heatTimeConfirmations: [{}] },
  { heatProfessionalNotes: 'changed' }, { heatBindingIds: [] }, { heatAdoptions: [{}] },
  { heatWithdrawals: [{}] }, { heatJobEdits: [{}] }, { heatScenarioContextCurrent: 'new' },
]) assert.equal(restore22(patch), false);

const correctedDraft = { heatAssessment: draft.heatAssessment, heatTechnicalAction: 'CLEAR' };
const baselineDraft = { ...correctedDraft, heatTechnicalAction: heatDraftBaselineAction('CLEAR', false, false) };
assert.equal(key(correctedDraft), key(baselineDraft));
assert.notEqual(key({...correctedDraft, heatProfessionalNotes:'nova edição'}), key(baselineDraft));
assert.notEqual(key({...correctedDraft, heatTechnicalAction:'CONFIRM'}), key(baselineDraft));
assert.equal(heatDraftBaselineAction('CLEAR', true, false), 'KEEP');
assert.equal(heatDraftBaselineAction('CLEAR', false, true), 'KEEP');
assert.equal(heatDraftBaselineAction('CONFIRM', false, false), 'KEEP');
assert.equal(heatConfirmationStatus(false, false, true, 1), 'Nova confirmação necessária para a revisão 2');
assert.equal(heatConfirmationStatus(false, false, false, 1), 'Aguardando confirmação');
assert.equal(heatConfirmationStatus(true, false, true), 'Confirmada');
assert.equal(heatConfirmationStatus(true, true, true, 1), 'Marcada · Aguardando salvamento');
