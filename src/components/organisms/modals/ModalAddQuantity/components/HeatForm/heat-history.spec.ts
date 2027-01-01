import assert from 'node:assert/strict';
import { changeValue, historyEvents, type Revisions } from './heat-history';
const event = (
  revision: number,
  quantity: any,
  extra = {},
): Revisions[number] => ({
  revision,
  createdAt: '2026-12-30T19:55:59Z',
  action: revision === 1 ? 'CREATE' : 'CORRECTION',
  actor: { id: 1, name: 'Pessoa' },
  snapshot: { quantity, name: 'Ficha', riskDataId: 'a', ...extra },
});
const first = {
  heatAssessment: {
    situations: [{ readings: ['25'], sensors: [{ tbs: null }] }],
  },
  heatResult: { value: 25 },
};
const next = {
  heatAssessment: {
    situations: [{ readings: ['26'], sensors: [{ tbs: '' }] }],
  },
  heatResult: { value: 26 },
  heatMeasurementTimeline: {
    timeAdjustments: [
      {
        mode: 'MANUAL',
        changes: [
          { index: 0, before: '08:00', after: '08:15', reason: 'Conferência' },
        ],
      },
    ],
  },
};
const revisions = [
  event(1, first),
  event(2, next),
  event(3, {
    ...next,
    adoptionDraft: { items: [{}] },
    heatCollectors: [{ name: 'Pessoa' }],
  }),
  event(4, next, {
    adoptions: ['a'],
    adoptionScopes: [{ jobs: [{ name: 'Mecânico' }] }],
  }),
  event(5, {
    ...next,
    professionalReview: { audit: { reviewedAt: '2026-12-30' } },
  }),
];
const original = JSON.stringify(revisions);
const [review, applied, draft, correction, creation] = historyEvents(revisions);
assert.equal(JSON.stringify(revisions), original);
assert.equal(creation.title, 'Criação da ficha');
assert.deepEqual(correction.changes, [
  ['Situação 1 · Horário', '08:00', '08:15'],
  ['Situação 1 · Leitura 1', '25 °C', '26 °C'],
]);
assert(correction.details.some((t) => t.includes('Conferência')));
assert.equal(correction.prior.value, 25);
assert.equal(correction.current.value, 26);
assert(draft.groups.has('Coleta') && draft.groups.has('Vínculos e aplicações'));
assert.match(draft.title, /rascunho/);
assert.match(applied.title, /Aplicação dos resultados/);
assert(applied.details.some((t) => t.includes('Mecânico')));
assert(review.groups.has('Revisão profissional'));
assert.equal(changeValue('ibtug', '24.13766666666667'), '24,1377 °C');
assert.equal(changeValue('measuredOn', '2026-11-18'), '18/11/2026');
assert.equal(changeValue('clothesType', 0), '0 °C');
assert.deepEqual(historyEvents([]), []);

const engineSheet = (revision: number, version: string) => ({
  heatMeasurementTimeline: {revision}, heatResult: {version}, measuredOn:'2026-11-18',
});
const rev14 = engineSheet(14,'HEAT/2');
const rev15 = engineSheet(15,'HEAT/4');
const engineAudit = {fromEngine:'HEAT/2',toEngine:'HEAT/4',engine:{
  reason:'Margem de até 0,5 °C.', rows:[{label:'Risco ocupacional',before:'Baixo',after:'Alto'}]
}};
const [later, engineCorrection] = historyEvents([event(28,rev14), event(29,rev15,{engineAudit}), event(30,rev15)]);
assert.equal(later.engine,null);
assert.equal(engineCorrection.engine?.heading,'Rev. 14 → Rev. 15');
assert.deepEqual(engineCorrection.engine?.rows,[['Risco ocupacional','Baixo','Alto']]);
assert.equal(engineCorrection.engine?.reason,engineAudit.engine.reason);
assert.match(engineCorrection.preview,/Baixo → Alto/);
assert.match(historyEvents([event(28,rev14),event(29,rev15)])[0].engine!.reason,/não foi registrado/);
const draftLog = historyEvents([event(1,first),event(2,{...first,heatDrafts:{current:{...first,measuredOn:'2026-11-18'}}},{draftSave:true,draftSlot:'current'})]);
assert.equal(draftLog[0].title,'Rascunho salvo');
assert.match(draftLog[0].preview,/18\/11\/2026/);
assert.equal(historyEvents([event(1,first),event(2,first,{draftDiscarded:true,draftSlot:'current'})])[0].title,'Rascunho descartado');
