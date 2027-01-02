import assert from 'node:assert/strict';
import { heatCollections, HeatSource, independentHeatSource, heatBindingName } from './ho-heat-records';
const source = {
  id: 'linked-risk', name: 'Grupo avaliado',
  json: {
    type: 'HEAT', ibtug: '29', measuredOn: '2026-12-30',
    heatMeasurementTimeline: { version: 1, revision: 4, history: [
      { change: 'CORRECTION', revision: 0, measurement: { ibtug: '23' } },
      { change: 'NEW_MEASUREMENT', revision: 1, measurement: { ibtug: '24', measuredOn: '2026-12-29' } },
      { change: 'CORRECTION', revision: 2, measurement: { ibtug: '28' } },
    ] },
  },
} as HeatSource;
const before = JSON.stringify(source);
const rows = heatCollections([source, { ...source, id: 'unmeasured', json: {} }]);
assert.equal(rows.length, 2, 'Corrections must not become additional collections; unmeasured bindings are not records');
assert.equal(rows[0].current, true);
assert.equal(rows[0].quantity.ibtug, '29');
assert.equal(rows[0].corrections.length, 1);
assert.equal(rows[1].current, false);
assert.equal(rows[1].quantity.ibtug, '24', 'An archived row must use the collection at closure, not a superseded correction');
assert.equal(rows[1].corrections.length, 1);
assert.equal(rows[1].quantity.heatMeasurementTimeline.history.length, 1);
assert.equal(JSON.stringify(source), before, 'Building the list must not mutate source data/history');
assert.equal(heatCollections([{ ...source, json: { type: 'HEAT', ibtug: '23' } }]).length, 1, 'Legacy results remain accessible without fabricated history');
console.log('Heat collection grouping: passed');

const independent = independentHeatSource({id:'standalone',name:'Simulação sem vínculo',simulation:true,riskDataId:null,revision:1,quantity:{type:'HEAT',heatMeasurementTimeline:{version:1,revision:1,history:[]}},revisions:[]});
assert.equal(heatCollections([independent]).length,1);
assert.equal(heatBindingName(independent),'Sem vínculo');
assert.equal(independent.fieldSheet?.simulation,true);

const projection={...source,json:{...source.json,fieldOrigin:{id:independent.id},heatMeasurementTimeline:{revision:1,version:1,history:[]}}};
assert.equal(heatCollections([independent,projection,{...projection,id:'another'}]).length,1);
assert.equal(heatCollections([independent,{...source,json:{...source.json,fieldOrigin:{id:independent.id}}}]).length,2,'Keep independent earlier measurements when a field sheet becomes current');

import {planHeatAdoption} from './ho-heat-records';
const sharedJob={id:'shared',name:'Soldador'};
const firstGroup={...source,id:'one',coverageJobs:[sharedJob]};
const secondGroup={...source,id:'two',coverageJobs:[sharedJob,{id:'second',name:'Operador'}]};
const selectedRows=[firstGroup,secondGroup];
const firstDecision=planHeatAdoption(firstGroup,selectedRows,'sheet',1,[]).decision;
const partialPlan=planHeatAdoption(secondGroup,selectedRows,'sheet',1,[firstDecision]);
assert.deepEqual(partialPlan.decision.jobIds,['second']);
assert.deepEqual(partialPlan.decision.excludedIds,['shared']);
assert.equal(partialPlan.decision.partial,true);
assert.deepEqual(planHeatAdoption(firstGroup,selectedRows,'sheet',1,[planHeatAdoption(secondGroup,selectedRows,'sheet',1,[]).decision]).included,[]);

import {restorationOptions} from './ho-heat-records';
const previousGroup={...firstGroup,json:{fieldOrigin:{id:'sheet',revision:1,jobs:[sharedJob]},heatAssessment:{reviewed:true}}};
const remainingGroup={...secondGroup,updatedAt:'current',json:{fieldOrigin:{id:'sheet',revision:1,jobs:[secondGroup.coverageJobs[1]],excluded:[sharedJob]},heatAssessment:{reviewed:true},heatScenarioContext:secondGroup.heatScenarioContextCurrent}};
assert.equal(restorationOptions(previousGroup,[previousGroup,remainingGroup],'sheet',1)[0].targets[0].id,secondGroup.id);
assert.deepEqual(restorationOptions(previousGroup,[previousGroup,remainingGroup],'sheet',2),[]);
assert.deepEqual(restorationOptions(previousGroup,[previousGroup,{...remainingGroup,coverageJobs:[]}],'sheet',1),[]);

import {editedHeatJobs} from './ho-heat-records';
const includeJob={id:secondGroup.id,jobId:'shared',updatedAt:'current',confirmed:true as const,include:true};
assert.deepEqual(editedHeatJobs(remainingGroup,[includeJob]).map(job=>job.id),['second','shared']);
assert.deepEqual(editedHeatJobs(remainingGroup,[]).map(job=>job.id),['second']);
assert.deepEqual(editedHeatJobs(remainingGroup,[{...includeJob,jobId:'second',include:false}]),[]);
assert.deepEqual(remainingGroup.json.fieldOrigin.jobs.map(job=>job.id),['second']);

import { heatCollectionStatus } from './ho-heat-records';
import { emptyHeatAssessment } from 'core/utils/heat-assessment';
const assessmentForStatus = emptyHeatAssessment();
const recordForStatus = {...rows[0], corrections: [] as any[], quantity: {heatAssessment:assessmentForStatus,measuredOn:''} as any};
assert.equal(heatCollectionStatus(recordForStatus),'Em preenchimento');
Object.assign(assessmentForStatus,{environment:'CLOSED', routine:'DAILY', clothing:'UNIFORM', acclimatization:'YES', representative:true, stabilized:true, instrument:'A', calibration:'B'});
Object.assign(assessmentForStatus.situations[0],{time:'10:00', task:'Teste', location:'A', activityId:'55', minutes:'60', readings:['25','25','25','25','26']});
assert.equal(heatCollectionStatus(recordForStatus),'Em preenchimento');
recordForStatus.quantity.measuredOn='2026-11-18';
assert.equal(heatCollectionStatus(recordForStatus),'Aguardando revisão');
assessmentForStatus.reviewed=true;
recordForStatus.quantity.heatReviewAudit={actorId:7};
assert.equal(heatCollectionStatus(recordForStatus),'Revisada');
recordForStatus.corrections.push({reviewAudit:recordForStatus.quantity.heatReviewAudit});
assessmentForStatus.reviewed=false;
recordForStatus.quantity.heatReviewAudit=null;
assert.equal(heatCollectionStatus(recordForStatus),'Revisão pendente');
assert.equal(heatCollectionStatus({...recordForStatus,current:false}),'Coleta anterior');

const reviewedSheetRow = {
  ...recordForStatus, source:independent,corrections:[],
  quantity:{heatAssessment:{...assessmentForStatus,reviewed:true},measuredOn:'2026-11-18',heatReviewAudit:{actorId:7}}
};
const technicalAudit={audit:{actorId:8}};
assert.equal(heatCollectionStatus(reviewedSheetRow),'Parcialmente revisada');
assert.equal(heatCollectionStatus({...reviewedSheetRow,quantity:{...reviewedSheetRow.quantity,professionalReview:technicalAudit}}),'Revisada');
assert.equal(heatCollectionStatus({...reviewedSheetRow,quantity:{heatAssessment:assessmentForStatus,professionalReview:technicalAudit}}),'Parcialmente revisada');
const prior = {revision:1,action:'CORRECTION',snapshot:{quantity:{professionalReview:technicalAudit}},createdAt:'2026-12-30',actor:{id:8,name:'Revisor'}};
const changedSource = {...independent,fieldSheet:{...independent.fieldSheet!,revisions:[prior]}};
assert.equal(heatCollectionStatus({...reviewedSheetRow,source:changedSource}),'Revisão pendente');
assert.equal(heatCollectionStatus({...reviewedSheetRow,current:false}),'Coleta anterior');

import { nextHeatCollection } from './ho-heat-records';
for (const mode of ['DIRECT', 'SIMPLE', 'VARIABLE', 'DETAILED'] as const) {
  const a = emptyHeatAssessment(true, 'DIRECT');
  a.instrument = 'Medidor 1';
  a.reviewed = a.representative = a.stabilized = true;
  const sensor = { tbn: '25', tg: '30', tbs: '27' };
  Object.assign(a.situations[0], {mode, task:'Manutenção', minutes:'60', time:'12:00', declared:true,
    variableConfirmed:true, directValue:'25', readings:Array(5).fill('25'), sensors:Array(5).fill(sensor), samples:Array(60).fill(sensor)});
  const original = JSON.stringify(a);
  const previous = {heatAssessment:a, heatCollectors:[{id:1,name:'Coletor'}], selectionReason:'Observação anterior'};
  const draft = nextHeatCollection(previous);
  const s = draft.heatAssessment.situations[0];
  assert.equal(draft.measuredOn,'');
  assert.deepEqual(draft.heatCollectors, []);
  assert.equal(draft.selectionReason, '');
  assert.equal(previous.heatCollectors[0].id, 1);
  assert.equal(previous.selectionReason, 'Observação anterior');
  assert.equal(draft.heatAssessment.instrument,a.instrument);
  assert.equal(s.task,'Manutenção');
  assert.equal(s.time,'12:00');
  assert.equal(s.directValue,'');
  assert.ok(s.readings.every(item=>item===''));
  assert.ok([...s.samples!, ...s.sensors!].every(row=>Object.values(row).every(v=>v==='')));
  assert.ok(!draft.heatAssessment.reviewed && !draft.heatAssessment.stabilized && !s.declared && !s.variableConfirmed);
  assert.equal(JSON.stringify(a),original);
}

import { linkedHeatCollection, canEditCollection, correctionTargets, latestHeatRevision, heatRevisionUsers } from './ho-heat-records';
const groupedSheet = independentHeatSource({id:'same', name:'Simulação', simulation:true, riskDataId:null, revision:28, revisions:[], quantity:source.json});
const linkedRows = heatCollections([groupedSheet]);
assert.equal(linkedHeatCollection(linkedRows, 'same', '4'), linkedRows[0]);
assert.equal(linkedHeatCollection(linkedRows, 'same', '1'), linkedRows[1]);
assert.equal(linkedHeatCollection(linkedRows, 'same', '2')?.quantity.ibtug, '28');
assert.equal(linkedHeatCollection(linkedRows, 'same', '2')?.current, false);
assert.equal(linkedHeatCollection(linkedRows, 'same', '28'), undefined);
assert.equal(linkedHeatCollection(linkedRows, 'other', '4'), undefined);
assert.equal(linkedHeatCollection(linkedRows, 'same', ''), undefined);

import { latestHeatCollection } from './ho-heat-records';
const dated = independentHeatSource({...groupedSheet.fieldSheet!, quantity:{
  ...source.json, measuredOn:'2026-06-18',
  heatMeasurementTimeline:{version:1,revision:4,history:['2026-11-18','2026-06-18','2026-09-18'].map((measuredOn,i)=>({
    change:'NEW_MEASUREMENT',revision:i+1,measurement:{measuredOn,ibtug:'23'}
  }))}
}});
const ordered = heatCollections([dated]);
assert.deepEqual(ordered.map(item=>item.quantity.heatMeasurementTimeline.revision),[1,3,4,2]);
assert.deepEqual(ordered.filter(latestHeatCollection).map(item=>item.quantity.measuredOn),['2026-11-18']);
assert.equal(ordered.find(item=>item.current)?.quantity.measuredOn,'2026-06-18');
assert.equal(linkedHeatCollection(ordered,'same','1'),ordered[0]);

const november = { measuredOn: '2026-11-18', ibtug: '24', heatAssessment: {} };
const multi = heatCollections([independentHeatSource({
  id: 'multi', name: 'Ficha', simulation: false, riskDataId: 'a', revision: 4, revisions: [],
  quantity: {
    type: 'HEAT', measuredOn: '2026-06-18', ibtug: '21',
    heatMeasurementTimeline: { version: 1, revision: 2, history: [
      { change: 'NEW_MEASUREMENT', revision: 1, measurement: november },
    ] },
    fieldUpdates: { 1: {
      type: 'HEAT', measuredOn: '2026-11-19', ibtug: '25', heatAssessment: {},
      heatMeasurementTimeline: { version: 1, revision: 3, history: [
        { change: 'CORRECTION', revision: 1, measurement: november },
      ] },
    } },
  },
})]);
assert.deepEqual(multi.map(row => row.quantity.ibtug), ['25', '21']);
assert.ok(multi.every(canEditCollection));
assert.equal(linkedHeatCollection(multi, 'multi', '3'), multi[0]);
assert.equal(linkedHeatCollection(multi, 'multi', '2'), multi[1]);
const priorNovember = linkedHeatCollection(multi, 'multi', '1')!;
assert.equal(priorNovember.quantity.ibtug, '24');
assert.equal(canEditCollection(priorNovember), false);

const targetRows = [1, 2, 3].map(revision => ({
  ...source, id: String(revision), updatedAt: '2026-12-10',
  coverageJobs: [{ id: 'j', name: 'Cargo' }, { id: 'k', name: 'Outro' }],
  json: { heatAssessment: { reviewed: revision !== 1 },
    fieldOrigin: { id: 'multi', revision, pending: revision === 1, jobs: [{ id: 'j' }] } },
})) as HeatSource[];
const correctedTimeline = multi[0].quantity.heatMeasurementTimeline;
const candidates = correctionTargets(targetRows, 'multi', correctedTimeline, true);
assert.deepEqual(candidates.map(item => item.row.id), ['1', '3']);
assert.deepEqual(candidates[0].decision?.jobIds, ['j']);
assert.deepEqual(candidates[0].decision?.excludedIds, ['k']);
assert.deepEqual(correctionTargets(targetRows, 'multi', correctedTimeline, false).map(item => item.row.id), ['1']);
assert.deepEqual(correctionTargets(targetRows, 'other', correctedTimeline, true), []);

assert.equal(latestHeatRevision(multi, priorNovember), multi[0]);
assert.equal(latestHeatRevision(multi, multi[1]), multi[1]);
assert.equal(latestHeatRevision([multi[1]], priorNovember), undefined);
assert.equal(latestHeatRevision(linkedRows, priorNovember), undefined);
assert.deepEqual(priorNovember.quantity.heatCollectors, []);

const appliedRow = (id: string, revision: number, extra = {}) => ({
  ...source, id, json: { type: 'HEAT', heatAssessment: { reviewed: true },
    fieldOrigin: { id: 'multi', revision, ...extra } },
});
const activeRow = appliedRow('a', 1, { pendingRevision: 3 });
const scheduledRow = { ...appliedRow('scheduled', 3), json: {
  ...appliedRow('scheduled', 3).json, heatMeasurementTimeline: {
    effectiveFrom: '2027-01-01', history: [{ change: 'NEW_MEASUREMENT', effectiveThrough: '2026-12-31',
      measurement: activeRow.json, fieldOrigin: activeRow.json.fieldOrigin }],
  },
} };
const byVersion = heatRevisionUsers([activeRow, activeRow, appliedRow('b', 3),
  appliedRow('withdrawn', 1, { pending: true }), appliedRow('other', 1, { id: 'other' }),
  scheduledRow], 'multi', '2026-12-31');
assert.deepEqual(byVersion.get(1)?.map(row => row.id), ['a', 'scheduled']);
assert.deepEqual(byVersion.get(3)?.map(row => row.id), ['b']);
assert.equal(heatRevisionUsers([scheduledRow], 'multi', '2027-01-01').get(3)?.length, 1);

import { heatInventoryLink } from './heat-inventory-link';
for (const [originType, label, view] of [
  ['OFFICE', 'Cargo', 'SIMPLE_BY_GROUP'], ['SECTOR', 'Setor', 'SIMPLE_BY_GROUP'],
  ['GSE', 'GSE', 'GSE'], ['OPERATION', 'Operação', 'CHARACTERIZATION'],
]) {
  const item = { ...source, originType, homogeneousGroupId: 'group', riskFactorGroupDataId: 'inventory',
    hierarchyId: view === 'SIMPLE_BY_GROUP' ? 'hierarchy' : null };
  const link = heatInventoryLink(item, 'company', 'workspace');
  assert.equal(link.label, label);
  const query = new URL(link.href!, 'http://localhost').searchParams;
  assert.equal(query.get('ghoId'), item.hierarchyId || 'group');
  assert.equal(query.get('riskDataId'), source.id);
  assert.equal(query.get('viewData'), view);
  assert.equal(query.get('tabWorkspaceId'), 'workspace');
  assert.equal(query.get('riskGroupId'), 'inventory');
}

import { heatApplicationHistory } from './heat-application-history';
const eventFor = (revision: number, snapshot: any) => ({
  revision, snapshot, createdAt: '2026-12-0' + revision, action: 'LINK',
  actor: { id: revision, name: 'Autor ' + revision },
});
const appliedSnapshot = { id: 'multi', quantity: multi[1].quantity, adoptions: ['b'] };
const auditEvents = [
  eventFor(1, appliedSnapshot),
  eventFor(2, { ...appliedSnapshot, collectionRevision: 1, adoptions: [], adoptionScopes: [{id:'b'}] }),
  eventFor(3, appliedSnapshot),
  eventFor(4, { ...appliedSnapshot, adoptions: ['a'] }),
  eventFor(5, { ...appliedSnapshot, adoptions: [], pendingAdoptions: [{ id: 'b' }] }),
];
const sent = heatApplicationHistory(appliedRow('b', 2), 'multi', 2, auditEvents, '2026-12-31');
assert.deepEqual(sent.map(e => [e.status, e.revision, e.measuredOn, e.actor, e.at]), [
  ['Vigente', 1, '2026-06-18', 'Autor 3', '2026-12-03'],
  ['Anterior', 2, '2026-11-19', 'Autor 2', '2026-12-02'],
  ['Anterior', 1, '2026-06-18', 'Autor 1', '2026-12-01'],
]);
assert.equal(auditEvents[0].revision, 1);

const reapplied = heatApplicationHistory(appliedRow('b', 2), 'multi', 2, [
  eventFor(4, { ...appliedSnapshot, adoptionScopes: [{id:'a',reason:'Outro'}, {id:'b',reason:'Atualização'}] }),
  eventFor(3, { id:'multi', withdrawn:['b'], quantity:multi[0].quantity }),
  eventFor(2, { id:'multi', withdrawn:['a'] }),
  eventFor(1, appliedSnapshot),
], '2026-12-31');
assert.deepEqual(reapplied.map(e => [e.kind, e.status, e.reason, e.actor, e.measuredOn]), [
  ['Reaplicação', 'Vigente', 'Atualização', 'Autor 4', '2026-06-18'],
  ['Retirada', undefined, undefined, 'Autor 3', '2026-06-18'],
  ['Aplicação', 'Anterior', undefined, 'Autor 1', '2026-06-18'],
]);
assert.equal(sent[0].kind, 'Reaplicação');
assert.equal(sent[0].reason, undefined);

import { collectionApplications } from './heat-application-history';
const removedAudit = [...auditEvents, eventFor(6, { id:'multi', withdrawn:['b'] })];
const removedHistory = collectionApplications([], 'multi', [2], removedAudit, '2026-12-31', new Map());
assert.equal(removedHistory.find(x => x.id === 'b')?.status, 'Aplicação retirada');
assert.deepEqual(removedHistory.find(x => x.id === 'b')?.events.map(e=>e.kind), ['Retirada','Reaplicação','Aplicação']);
assert.equal(collectionApplications([], 'multi', [3], removedAudit, '2026-12-31', new Map())[0].events.length, 1);
assert.equal(collectionApplications([], 'multi', [99], removedAudit, '2026-12-31', new Map()).length, 0);


import { applicationRevisions } from './heat-application-history';
const originalAudit = eventFor(1, { ...appliedSnapshot, name: 'Nome na aplicação',
  quantity: { ...appliedSnapshot.quantity, selectionReason: 'Primeiro envio' } });
const historyLinks = applicationRevisions('multi', [originalAudit, ...auditEvents.slice(1)], [...sent, ...sent]);
assert.equal(historyLinks.length, 2);
assert.equal(historyLinks[0].snapshot.quantity.measuredOn, '2026-06-18');
assert.equal(historyLinks[0].snapshot.quantity.selectionReason, appliedSnapshot.quantity.selectionReason);
assert.equal(historyLinks[1].snapshot.quantity.measuredOn, '2026-11-19');
assert.equal(originalAudit.snapshot.name, 'Nome na aplicação');
assert.equal(originalAudit.snapshot.quantity.selectionReason, 'Primeiro envio');
assert.equal(applicationRevisions('multi', auditEvents, reapplied).length, 1);

// A saved draft sits between the official measurement and its correction.
{
  const measurement = {ibtug:'23',measuredOn:'2027-01-01',heatAssessment:{reviewed:true}};
  const identity = {revision:1,recordedAt:'2027-01-01T12:00:00Z',actorId:7};
  const review = {audit:{actorId:8},notes:'Original',notesAudit:{actorId:9}};
  const team = [{id:10,name:'Equipe original'}];
  const original = {...measurement, type:'HEAT',professionalReview:review,heatCollectors:team,
    heatMeasurementTimeline:{version:1,...identity,history:[]},
    heatDrafts:{current:{professionalReview:{notes:'Rascunho'}}}};
  const resolve = (prior = {}, archive = {}, metadata = {}, previousNumber = 3) => {
    const entry = {...identity,change:'CORRECTION',measurement,replacedAt:'2027-01-02T12:00:00Z',
      reviewAudit:{actorId:7},...archive};
    const quantity = {...measurement,type:'HEAT',ibtug:'25',professionalReview:{notes:'Atual'},
      heatCollectors:[{id:15,name:'Outra equipe'}],heatMeasurementTimeline:{version:1,revision:2,history:[entry]}};
    const sheet = {id:'legacy',name:'Teste',simulation:true,revision:4,riskDataId:null,quantity,
      revisions:[
        {revision:previousNumber,action:'CORRECTION',snapshot:{id:'legacy',draftSave:true,quantity:{...original,...prior},...metadata}},
        {revision:4,action:'CORRECTION',snapshot:{id:'legacy',quantity}},
      ]};
    const frozen = JSON.stringify(sheet);
    const archived = linkedHeatCollection(heatCollections([independentHeatSource(sheet as any)]),'legacy','1')!.quantity;
    assert.equal(JSON.stringify(sheet),frozen);
    return archived;
  };
  assert.deepEqual(resolve().professionalReview,review);
  assert.deepEqual(resolve().heatCollectors,team);
  assert.deepEqual(resolve().heatReviewAudit,{actorId:7});
  assert.equal(resolve({}, {professionalReview:null}).professionalReview,null);
  assert.deepEqual(resolve({}, {collectors:[]}).heatCollectors,[]);
  assert.equal(resolve({professionalReview:null}).professionalReview,null);
  for (const uncertain of [resolve({draftOnly:true}),resolve({ibtug:'25'}),resolve({}, {actorId:42}),
    resolve({}, {recordedAt:null}),resolve({}, {}, {id:'other'}),resolve({}, {}, {},2)]) {
    assert.equal(uncertain.professionalReview,undefined);
    assert.deepEqual(uncertain.heatCollectors,[]);
  }
}
