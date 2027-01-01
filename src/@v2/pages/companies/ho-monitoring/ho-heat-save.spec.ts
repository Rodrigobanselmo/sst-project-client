import assert from 'node:assert/strict';
import { test } from 'node:test';
import { officialHeatTarget, heatApplicationChange, replacementReason, officialHeatApplication, heatSheetWriter, IndependentHeatSheet } from './ho-heat-records';

test('a new sheet creates once, retries the same revision after failure and advances after success', async () => {
  const sheet: IndependentHeatSheet = {
    id: 'one',
    name: 'Ficha',
    revision: 0,
    quantity: {},
    riskDataId: null,
    simulation: false,
    revisions: [],
  };
  const calls: unknown[] = [];
  const save = heatSheetWriter(sheet, '/sheets', async (url, body) => {
    calls.push([url, body.id, body.revision]);
    if (calls.length === 2) throw Error('Falha de conexão');
    return {
      ...sheet,
      quantity: body.quantity,
      revision: Number(body.revision || 0) + 1,
    };
  });
  await save({ first: true });
  await assert.rejects(save({ second: true }), /Falha/);
  await save({ second: true });
  await save({ third: true });
  assert.deepEqual(calls, [
    ['/sheets', 'one', undefined],
    ['/sheets/one/correction', undefined, 1],
    ['/sheets/one/correction', undefined, 1],
    ['/sheets/one/correction', undefined, 2],
  ]);
  assert.equal(sheet.revision, 0);
});

test('successive corrections keep targeting the selected collection', async () => {
  const sheet = { id: 'one', name: 'Ficha', revision: 4, quantity: {}, riskDataId: null, simulation: false, revisions: [] };
  const calls: unknown[] = [];
  const save = heatSheetWriter(sheet, '/sheets', async (_, body) => {
    calls.push([body.revision, body.collectionRevision]);
    return { ...sheet, revision: Number(body.revision) + 1 };
  }, 1);
  await save({});
  await save({});
  assert.deepEqual(calls, [[4, 1], [5, 1]]);
});

test('apply June from the official sheet without sending draft or creating a correction', () => {
  const measuredOn = '2026-06-18';
  const assessment = {reviewed: true, instrument:'sensor', situations:[]};
  const quantity = {
    type:'HEAT', measuredOn, heatAssessment:assessment,
    heatReviewAudit:{actorId:1}, professionalReview:{audit:{actorId:1}},
    heatMeasurementTimeline:{version:1, revision:2, history:[]},
    heatDrafts:{current:{measuredOn,heatAssessment:{...assessment,reviewed:false}}},
  };
  const snapshot = {id:'ba',name:'BA',revision:6,simulation:true,quantity};
  const form:any = {
    heatIndependent:true, heatFieldOperation:'CORRECTION', heatSheetId:'ba',
    heatMeasurementTimeline:quantity.heatMeasurementTimeline, heatDraft:true,
    heatRevisions:[{revision:6,snapshot}],heatAssessment:quantity.heatDrafts.current.heatAssessment,
    heatProfessionalNotes:'',heatCollectors:[],heatTimeConfirmations:[],
    heatAdoptions:[{id:'element'}],heatBindingIds:['element'],heatWithdrawals:[],heatJobEdits:[],
  };
  const command = (changes = {}) => officialHeatApplication({...form,...changes}, measuredOn, '');
  const before = JSON.stringify(snapshot);
  assert.ok(officialHeatTarget({...form,heatAdoptions:[]},measuredOn,''));
  assert.equal(command({heatScenarioContextCurrent:'changed'}),undefined);
  const decision = form.heatAdoptions[0];
  const period = heatApplicationChange(decision,{intent:'NEW_MEASUREMENT', previousEndOn:'2026-11-19',reason:'Teste'});
  assert.equal(period.previousEndOn,'2026-11-19');
  const replacement = heatApplicationChange(period,{intent:'CORRECTION'});
  assert.equal(replacement.previousEndOn,undefined);
  assert.equal(replacement.reason,replacementReason);
  assert.equal(heatApplicationChange(replacement,{intent:'CORRECTION',reason:'Teste'}).reason,'Teste');
  assert.equal(decision.intent,undefined);
  assert.equal(command({heatRevisions:[{revision:6,snapshot:{...snapshot,quantity:{...quantity,professionalReview:null}}}]}),undefined);
  assert.deepEqual(command(), {name:'BA',simulation:true,revision:6,riskDataIds:['element'],
    adoptions:[{id:'element'}],withdrawals:[],jobEdits:[]});
  assert.deepEqual(command({heatAssessment:assessment}),command());
  assert.equal(JSON.stringify(snapshot),before);
  for (const change of [{heatFieldOperation:'NEW_MEASUREMENT'}, {heatAdoptions:[]},
    {heatAssessment:{...assessment,instrument:'different'}}, {heatProfessionalNotes:'new'},
    {heatEngineChanged:true}, {heatMeasurementTimeline:{revision:3}}])
    assert.equal(command(change),undefined);
  assert.equal(officialHeatApplication(form,'2026-11-18',''),undefined);
  assert.equal(officialHeatApplication(form,measuredOn,'changed'),undefined);
});
