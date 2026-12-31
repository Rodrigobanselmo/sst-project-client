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
