import assert from 'node:assert/strict';

import {
  characterizationStagePresentation,
  developmentOpenPendencyTooltip,
  developmentWaiverCaveatTooltip,
  gseStagePresentation,
} from './characterization-stage-presentation.util';

const pending = {
  stageSource: 'AUTOMATIC' as const,
  automaticStage: {
    key: 'ANALISE_COM_PENDENCIAS',
    label: 'Análise com Pendências',
    tone: 'yellow' as const,
  },
};

const processesAndConsiderations = characterizationStagePresentation({
  ...pending,
  hasDescription: true,
  hasProcesses: false,
  hasConsiderations: false,
  essentialPendencies: ['TECHNICAL_CONTENT'],
  risksWithoutEffectiveOffices: false,
});

assert.equal(processesAndConsiderations.label, 'Análise com Pendências');
assert.ok(processesAndConsiderations.tooltip.includes('Etapa automática'));
assert.ok(
  processesAndConsiderations.tooltip.includes(
    'Pendências essenciais: Processos de Trabalho e Considerações não preenchidos.',
  ),
);
assert.equal(
  processesAndConsiderations.tooltip.includes('Descrição'),
  false,
);
assert.equal(
  processesAndConsiderations.tooltip.includes(
    'descrição, processos ou considerações',
  ),
  false,
);

const considerations = characterizationStagePresentation({
  ...pending,
  hasDescription: true,
  hasProcesses: true,
  hasConsiderations: false,
  essentialPendencies: ['TECHNICAL_CONTENT'],
  risksWithoutEffectiveOffices: false,
});

assert.ok(
  considerations.tooltip.includes(
    'Pendência essencial: Considerações não preenchidas.',
  ),
);
assert.equal(considerations.tooltip.includes('Processos de Trabalho'), false);

const offices = characterizationStagePresentation({
  ...pending,
  hasDescription: true,
  hasProcesses: true,
  hasConsiderations: true,
  essentialPendencies: ['OCCUPATIONAL_COVERAGE'],
  risksWithoutEffectiveOffices: true,
});

assert.ok(
  offices.tooltip.includes(
    'Pendência essencial: nenhum cargo efetivamente abrangido.',
  ),
);
assert.equal(offices.tooltip.includes('Há fatores de risco'), false);
assert.equal(offices.tooltip.includes('não preenchid'), false);

const manual = characterizationStagePresentation({
  stageSource: 'MANUAL',
  stage: { name: 'Revisão interna', color: '#123456' },
  hasDescription: false,
  hasProcesses: false,
  hasConsiderations: false,
  essentialPendencies: [],
  risksWithoutEffectiveOffices: false,
});

assert.equal(manual.label, 'Revisão interna');
assert.equal(manual.color, '#123456');
assert.ok(manual.tooltip.includes('Etapa personalizada'));
assert.equal(manual.tooltip.includes('Etapa automática'), false);
assert.equal(manual.tooltip.includes('Pendência essencial'), false);

const concludedWithWaiver = characterizationStagePresentation({
  stageSource: 'AUTOMATIC',
  automaticStage: {
    key: 'ANALISE_CONCLUIDA',
    label: 'Análise Concluída',
    tone: 'green',
  },
  hasDescription: false,
  hasProcesses: true,
  hasConsiderations: true,
  essentialPendencies: [],
  risksWithoutEffectiveOffices: false,
  developmentWaiverCaveat: true,
  waivedTargets: ['DESCRIPTION'],
  waivedPendencyLabels: ['Descrição não preenchida'],
  activeDevelopmentWaiverCount: 1,
});

assert.equal(concludedWithWaiver.showCaveat, true);
assert.deepEqual(concludedWithWaiver.caveatLabels, ['Descrição não preenchida']);
const caveatTooltip = developmentWaiverCaveatTooltip([
  'Descrição não preenchida',
  'Considerações não preenchidas.',
]);
assert.equal(caveatTooltip.intro, 'Esta etapa possui pendências dispensadas.');
assert.deepEqual(caveatTooltip.items, [
  'Descrição não preenchida',
  'Considerações não preenchidas',
]);
assert.equal(caveatTooltip.action, 'Clique para consultar as dispensas.');
assert.equal(concludedWithWaiver.label, 'Análise Concluída');
assert.ok(concludedWithWaiver.tooltip.includes('Pendências dispensadas: Descrição não preenchida.'));
assert.ok(concludedWithWaiver.tooltip.includes('Conclusão mediante dispensa'));
assert.equal(concludedWithWaiver.tooltip.includes('Pendência essencial'), false);

const directRegistration = characterizationStagePresentation({
  stageSource: 'AUTOMATIC',
  automaticStage: {
    key: 'ANALISE_CONCLUIDA',
    label: 'Análise Concluída',
    tone: 'green',
  },
  hasDescription: true,
  hasProcesses: true,
  hasConsiderations: true,
  essentialPendencies: [],
  risksWithoutEffectiveOffices: false,
  developmentWaiverCaveat: true,
  waivedTargets: ['DIRECT_RISK_REGISTRATION'],
  waivedPendencyLabels: [
    'Ausência de fatores de risco cadastrados diretamente nesta origem',
  ],
});
assert.ok(
  directRegistration.tooltip.includes(
    'não declara inexistência de riscos ocupacionais',
  ),
);

const reduction = characterizationStagePresentation({
  stageSource: 'AUTOMATIC',
  automaticStage: {
    key: 'REDUCAO_PENDENTE',
    label: 'Redução Pendente',
    tone: 'red',
  },
  hasDescription: true,
  hasProcesses: true,
  hasConsiderations: true,
  essentialPendencies: [],
  risksWithoutEffectiveOffices: false,
  developmentWaiverCaveat: true,
  waivedTargets: ['DESCRIPTION'],
  waivedPendencyLabels: ['Descrição não preenchida'],
  openPendencyCount: 2,
});
assert.equal(reduction.showOpenPendencies, true);
assert.equal(reduction.showCaveat, true);
assert.equal(reduction.openPendencyCount, 2);
assert.equal(
  developmentOpenPendencyTooltip(1).intro,
  'Esta etapa possui 1 pendência não resolvida.',
);
assert.equal(
  developmentOpenPendencyTooltip(2).intro,
  'Esta etapa possui 2 pendências não resolvidas.',
);

const manualWithPendencies = characterizationStagePresentation({
  stageSource: 'MANUAL',
  stage: { name: 'Revisão interna', color: '#123456' },
  hasDescription: true,
  hasProcesses: true,
  hasConsiderations: true,
  essentialPendencies: [],
  risksWithoutEffectiveOffices: false,
  developmentWaiverCaveat: true,
  openPendencyCount: 1,
});
assert.equal(manualWithPendencies.label, 'Revisão interna');
assert.equal(manualWithPendencies.showCaveat, false);
assert.equal(manualWithPendencies.showOpenPendencies, true);

const quiet = gseStagePresentation({
  stageSource: 'AUTOMATIC',
  automaticStage: {
    key: 'ANALISE_CONCLUIDA',
    label: 'Análise Concluída',
    tone: 'green',
  },
  openPendencyCount: 0,
});
assert.equal(quiet.showOpenPendencies, false);
assert.equal(quiet.showCaveat, false);

console.log('characterization-stage-presentation.util.spec.ts OK');
