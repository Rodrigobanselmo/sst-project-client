import assert from 'node:assert/strict';
import { emptyHeatAssessment } from 'core/utils/heat-assessment';
import { heatApplicationBasis, heatApplicationReady, heatDraftSession, heatComparisonKey, heatAdvanceAction, heatSaveBehavior, heatAssessmentForSave, heatStepCompletion, heatDraftAssessment, heatFieldTarget, heatWizardSections, HEAT_WIZARD_STEPS } from './heat-wizard-flow';
const assessment=emptyHeatAssessment();
assessment.situations[0].readings=['25','25','25','25','26'];
const before=JSON.stringify(assessment);
const sections=heatWizardSections(assessment);
assert.deepEqual(HEAT_WIZARD_STEPS.map(step=>step.label),['Coleta','Contexto técnico','Resultados','Revisão']);
assert.equal(sections.length,4);
assert.equal(heatWizardSections(assessment, '  ')[0][0].state, 'pending');
assert.equal(heatWizardSections(assessment, 'Coleta')[0][0].state, 'complete');
assert.equal(heatWizardSections(assessment, 'Coleta', false)[0][0].state, 'pending');
assert.equal(heatWizardSections(undefined, 'Histórico')[0][0].state, 'info');
assert.equal(new Set(sections.flat().map(section=>section.id)).size,sections.flat().length);
assert.equal(sections[3].find(section=>section.id==='binding')?.state,'optional');
assert.equal(sections[3].find(section=>section.id==='consent')?.state,'optional');
assert(sections[2].every(section=>section.state==='info'));
assert.deepEqual(heatFieldTarget('situations.0.readings.4'),{step:0,section:'readings'});
assert.deepEqual(heatFieldTarget('situations.0.minutes'),{step:0,section:'planning'});
assert.deepEqual(heatFieldTarget('situations.0.task'),{step:0,section:'activities'});
assert.deepEqual(heatFieldTarget('calibration'),{step:1,section:'equipment'});
assert.deepEqual(heatFieldTarget('routine'),{step:1,section:'environment'});
assert.deepEqual(heatFieldTarget('measuredOn'),{step:0,section:'identification'});
assert.equal(JSON.stringify(assessment),before,'Navigation/status must not modify readings or review');
const reviewed={...assessment,reviewed:true};
assert.equal(heatDraftAssessment(reviewed).reviewed,false);
assert.equal(reviewed.reviewed,true,'Saving a draft must not mutate the editor data or prior version');
assert.deepEqual(heatDraftAssessment(reviewed).situations,assessment.situations);
assert.equal(heatWizardSections().length,4,'Legacy results must remain navigable without inventing a structured sheet');
const complete = emptyHeatAssessment();
Object.assign(complete, {environment:'CLOSED', routine:'DAILY', clothing:'UNIFORM', acclimatization:'YES', representative:true, stabilized:true, instrument:'A', calibration:'B'});
Object.assign(complete.situations[0], {time:'10:00', task:'Teste', location:'A', activityId:'55', minutes:'60', readings:['25','25','25','25','26']});
const linked = heatWizardSections(complete, 'Ficha', true, {hasBinding:true});
assert.deepEqual(heatStepCompletion(linked), [true,true,true,false]);
assert.equal(linked[3][2].state, 'complete');
const viewedKey = heatComparisonKey(complete);
const comparison = () => heatWizardSections(complete, 'Ficha', true, {
  comparisonViewed: viewedKey === heatComparisonKey(complete),
})[2].find(item => item.id === 'comparison')!;
assert.equal(linked[2].find(item => item.id === 'comparison')!.statusLabel, 'Informativo');
assert.equal(comparison().state, 'complete');
assert.equal(comparison().statusLabel, 'Consultado');
const changed = JSON.parse(JSON.stringify(complete));
changed.situations[0].readings.fill('30');
assert.notEqual(heatComparisonKey(changed), viewedKey);
assert.notEqual(heatComparisonKey({...complete, measurementUncertainty:'0,5', uncertaintySource:'Certificado'}), viewedKey);
complete.reviewed = true;
const marked = heatWizardSections(complete, 'Ficha', true, {hasDate:true, reviewPending:true});
assert.equal(marked[3][3].state, 'pending');
assert.equal(heatStepCompletion(marked)[3], false);
const done = heatWizardSections(complete, 'Ficha', true, {hasDate:true});
assert.deepEqual(heatStepCompletion(done), [true,true,true,true]);
assert.equal(done[3][2].state,'optional');
assert.equal(done[3][4].state,'info');
assert.equal(heatWizardSections(complete,'Ficha',true,{historyViewed:true})[3][4].state,'complete');
complete.situations[0].time = '';
assert.deepEqual(heatStepCompletion(heatWizardSections(complete,'Ficha',true,{hasDate:true})), [false,true,false,false]);
assert.deepEqual(heatStepCompletion(heatWizardSections()),[false,false,false,false]);
console.log('Heat wizard: stages, optional links, pending destinations and immutable draft preparation passed');

const saved = { heatAssessment: reviewed, heatReviewAudit: { actorId: 7 }, measuredOn:'2026-11-18' };
assert(heatAssessmentForSave(reviewed, saved, {...saved, name:'Outro nome', riskDataIds:['gse']}).reviewed);
assert(!heatAssessmentForSave(reviewed, undefined, saved).reviewed);
assert(!heatAssessmentForSave(reviewed, {...saved,heatReviewAudit:null}, saved).reviewed);
assert(!heatAssessmentForSave(reviewed, saved, {...saved,measuredOn:''}).reviewed);
assert(!heatAssessmentForSave({...reviewed,instrument:'Outro'}, saved, saved).reviewed);
assert(!heatAssessmentForSave(reviewed, saved, {...saved,heatScenarioContext:'alterado'}).reviewed);

import {heatPlanning,heatNavigationIssues,heatWarningsBefore} from './heat-wizard-flow';
const planRows=(values:string[])=>values.map((minutes,i)=>({...assessment.situations[0],id:String(i),minutes,location:'Local '+i}));
for(const values of [['60'],['30','30'],['20','40'],['15','20','25'],['19,5','40,5']]){
 const plan=heatPlanning(planRows(values));
 assert.equal(plan.issue,'');
}
for(const values of [[''],['45'],['20','20','25'],['0','60'],['-1','61'],['60',''],['x']]){
 const plan=heatPlanning(planRows(values));
 assert(plan.issue);
}
assert.equal(heatPlanning(planRows(['20',''])).suggestion(1),'40');
assert.equal(heatPlanning(planRows(['25','20',''])).suggestion(2),'15');
assert(heatPlanning([{...planRows(['60'])[0],location:' '}]).issue);

const variableSheet = emptyHeatAssessment();
const series = variableSheet.situations[0];
Object.assign(series, {
  mode: 'VARIABLE', solar: 'NO', interval: 1, minutes: '60',
  time: '12:05', endTime: '13:04', location: 'Teste',
  samples: Array.from({length:60},()=>({tbn:'22',tg:'28',tbs:''})),
});
const readingsStatus = () => heatWizardSections(variableSheet)[0].find(s=>s.id==='readings')!;
assert.equal(readingsStatus().state,'pending');
assert.match(readingsStatus().statusLabel ?? '', /representatividade da série/);
series.variableConfirmed = true;
assert.equal(readingsStatus().state,'complete');
assert.equal(readingsStatus().statusLabel,'Preenchido');
series.samples![0].tg = '';
assert.equal(readingsStatus().state,'pending');
assert.match(readingsStatus().statusLabel ?? '', /sensores/);

import { reconcileHeatChecks } from './heat-wizard-flow';
const checked = {...assessment, stabilized:true, representative:true};
function checks(patch: Partial<typeof checked>, row: Partial<typeof checked.situations[number]> = {}) {
  const next = reconcileHeatChecks(checked, {...checked, situations:[{...checked.situations[0], ...row}], ...patch});
  return [next.stabilized, next.representative];
}
assert.deepEqual(checks({instrument:'novo'}), [false,true]);
assert.deepEqual(checks({calibration:'nova'}), [false,true]);
assert.deepEqual(checks({}, {readings:['26','25','25','25','26']}), [false,true]);
assert.deepEqual(checks({}, {activityId:'outra'}), [true,false]);
assert.deepEqual(checks({}, {task:'nova tarefa'}), [true,false]);
assert.deepEqual(checks({}, {time:'13:05'}), [false,false]);
assert.deepEqual(checks({}, {minutes:'45'}), [false,false]);
assert.deepEqual(checks({hood:!checked.hood}), [true,true]);
assert.deepEqual(checks({stabilized:false}), [false,true]);
assert.deepEqual(checks({representative:false}), [true,false]);
assert.deepEqual(checks({}), [true,true]);

import { calculateHeat } from 'core/utils/heat-assessment';
const draft = {...complete, reviewed:false, instrument:'', calibration:'', situations:[{...complete.situations[0],time:'10:00'}]};
const checkDraft = () => heatWizardSections(draft, 'Ficha');
const warnings = () => heatNavigationIssues(checkDraft(),calculateHeat(draft),draft);
const seen = new Set<string>();
const forward = () => heatWarningsBefore(warnings(),seen,4,8,2,0,false);
assert.equal(checkDraft()[2][0].statusLabel,'Resultado preliminar');
assert.equal(checkDraft()[3][1].state,'optional');
assert.deepEqual(forward().map(w=>w.id),['equipment']);
assert.equal(heatWarningsBefore(warnings(),seen,8,4,1,0,false).length,0);
assert.equal(heatWarningsBefore(warnings(),seen,4,8,2,0,true).length,0);
forward().forEach(w=>seen.add(w.key));
assert.equal(forward().length,0);
draft.instrument='Medidor';
assert.equal(forward().length,1);
draft.calibration='Certificado';
assert.equal(forward().length,0);
draft.situations[0].minutes='20';
assert(heatWarningsBefore(warnings(),seen,1,2,0,2,false).some(w=>w.id==='planning'));

const reviewedSave = heatSaveBehavior('review', true);
assert.equal(reviewedSave.stay, true);
assert.equal(reviewedSave.review, true);
assert.deepEqual(reviewedSave.afterSuccess, {heatAdoptions:[],heatWithdrawals:[],heatJobEdits:[]});
assert.deepEqual(heatSaveBehavior('stay', true), {stay:true,review:false,afterSuccess:{}});
assert.deepEqual(heatSaveBehavior('close', true), {stay:false,review:false,afterSuccess:{}});
assert.equal(heatSaveBehavior('review', false).stay, false);

assert.equal(heatAdvanceAction(false,false,false),null);
assert.equal(heatAdvanceAction(true,false,true),null);
assert.equal(heatAdvanceAction(true,false,false)?.mode,'stay');
assert.equal(heatAdvanceAction(true,true,true)?.mode,'review');
assert.equal(heatAdvanceAction(true,true,false)?.mode,'review');

for (const action of ['CONFIRM', 'KEEP', 'CLEAR']) {
  const form = {
    heatAssessment: { reviewed: action !== 'CLEAR' },
    professionalReview: action === 'KEEP' ? { audit: { actorId: 1 } } : undefined,
    heatTechnicalAction: action,
    heatProfessionalNotes: 'Teste',
  };
  const draft = { heatAssessment: { reviewed: false }, professionalReview: undefined };
  assert.deepEqual({ ...draft, ...heatDraftSession(form) }, form);
  assert.equal(draft.heatAssessment.reviewed, false);
}

const collectionDay = '2026-06-18';
const selectedBasis = heatApplicationBasis(complete, collectionDay);
assert.equal(heatApplicationBasis({...complete, reviewed: false, nr15ReviewEdition: undefined}, collectionDay), selectedBasis);
assert.notEqual(heatApplicationBasis({...complete, instrument: 'outro instrumento'}, collectionDay), selectedBasis);
assert.notEqual(heatApplicationBasis(complete, '2026-11-18'), selectedBasis);
const calculated = calculateHeat(complete);
const readyResult = {...calculated, valid:true, nr15:{...calculated.nr15, scopeMissing:[]}};
for (const legal of [false,true]) for (const technical of [false,true]) {
  assert.equal(heatApplicationReady(legal, technical, collectionDay, readyResult), legal && technical);
}
assert.equal(heatApplicationReady(true,true,'',readyResult),false);
assert.equal(heatApplicationReady(true,true,collectionDay,{...readyResult,valid:false}),false);

import { procedureSummary } from './heat-procedure';
assert.deepEqual(checks({ routine: 'DAILY' }), [true, false]);
assert.deepEqual(checks({}, { periodRationale: 'Novo intervalo' }), [false, false]);
assert.deepEqual(checks({}, { location: 'Outro local' }), [false, false]);
assert.deepEqual(checks({ acclimatization: 'YES' }), [true, true]);
const conference = {
  ...complete, reviewed: false, situations: [{...complete.situations[0], time:'10:00', minutes:'60'}], artificialSource: 'YES' as const,
  calibration: 'Calibração em 16/11/2026 · Vencimento em 16/11/2027',
  representative: false, stabilized: false,
};
const originalConference = JSON.stringify(conference);
const summaryAt = (date: string) => procedureSummary(conference, calculateHeat(conference), date);
assert.equal(summaryAt('2026-06-18').heading, '6 itens verificados · 1 alerta técnico · 2 confirmações pendentes');
assert.match(summaryAt('2026-11-18').heading, /0 alertas/);
assert.deepEqual(summaryAt('2026-11-18').rows.map(row => heatFieldTarget(row.field).section),
  ['planning','readings','activities','equipment','environment','clothing']);
assert.equal(JSON.stringify(conference), originalConference);

const manual = { ...conference, calibration: 'Certificado sem datas' };
const manualSummary = procedureSummary(manual, calculateHeat(manual), '2026-06-18');
assert.match(manualSummary.heading, /0 alertas técnicos/);
assert.equal(manualSummary.rows[3].alert, false);
assert.equal(manualSummary.rows[3].informational, true);
assert.match(manualSummary.rows[3].details[0], /^Informação complementar/);
