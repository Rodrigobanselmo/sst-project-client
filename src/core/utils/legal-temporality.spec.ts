import assert from 'node:assert/strict';
import { legalPeriodAt, legalTemporalReview, MANUAL_PATH, type LegalPeriod } from './legal-temporality';
const periods: LegalPeriod[] = [
  {start:null,end:'1997-03-05',criterion:'80',method:'NPS',limit:80,unit:'dB(A)'},
  {start:'1997-03-06',end:'2003-11-18',criterion:'90',method:'NPS',limit:90,unit:'dB(A)'},
  {start:'2003-11-19',end:'2003-12-31',criterion:'85',method:'transição',limit:85,unit:'dB(A)'},
  {start:'2004-01-01',end:null,criterion:'85',method:'NEN',limit:85,unit:'dB(A)'},
];
for(const [date,limit,method] of [['1997-03-05',80,'NPS'],['1997-03-06',90,'NPS'],['2003-11-18',90,'NPS'],['2003-11-19',85,'transição'],['2003-12-31',85,'transição'],['2004-01-01',85,'NEN']] as const){const p=legalPeriodAt(periods,date);assert.equal(p?.limit,limit);assert.equal(p?.method,method);}
assert.equal(legalPeriodAt(periods,'2003-02-29'),null);
assert.equal(legalPeriodAt(periods,'2004-02-29')?.method,'NEN');
assert.equal(legalPeriodAt(periods,'31/12/2003'),null);
assert.equal(legalPeriodAt([...periods,periods[0]],'1997-03-05'),null);
const review={version:'LEGAL_TEMPORAL_REVIEW_20261213',scope:'PREVIDENCIARY',identity:{id:'r',name:'Ruído',type:'FIS'},kind:'NOISE',periods,notes:[],sources:[{label:'Manual',url:MANUAL_PATH+'#page=89'}]};
const risk={id:'r',name:'Ruído',type:'FIS',json:{legalTemporalReview:review}};
assert(legalTemporalReview(risk));
assert.equal(legalTemporalReview({...risk,id:'copy'}),null);
assert.equal(legalTemporalReview({...risk,name:'Frio'}),null);
assert.equal(legalTemporalReview({...risk,json:{legalTemporalReview:{...review,sources:[{label:'unsafe',url:'javascript:alert(1)'}]}}}),null);
console.log('PASS: noise boundaries, civil date validation, ambiguity rejection, identity and source integrity');
