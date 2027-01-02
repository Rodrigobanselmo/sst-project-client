import assert from 'node:assert/strict';
import { calculateHeat, emptyHeatAssessment } from 'core/utils/heat-assessment';
import { heatPendingPart, heatShortcuts } from './heat-navigation';
import { heatWizardSections } from './heat-wizard-flow';
import { checklist } from './heat-review';

const data = emptyHeatAssessment();
const sections = heatWizardSections(data, 'Teste');
const checks = checklist(sections, calculateHeat(data), data);
const before = JSON.stringify({ data, sections, checks });
const links = heatShortcuts(sections, checks, [], true);
assert.deepEqual(
  links[1].pending.filter((x) => x.id === 'equipment').map((x) => x.part),
  [1, 2],
);
assert.equal(links[3].pending[0].part, 1);
assert.equal(heatPendingPart('situations.1.readings.0'), 11);
assert.equal(heatPendingPart('situations.1.activityId'), 6);
assert.equal(heatPendingPart('situations.1.minutes'), 2);
assert.equal(heatPendingPart('acclimatization'), 3);
assert.equal(heatPendingPart('representative'), 3);
const withAlerts = heatShortcuts(
  sections,
  checks,
  [
    { id: 'equipment', part: 2, message: 'Certificado' },
    { id: 'nho06', part: 4, message: 'Teto' },
  ],
  true,
);
assert.deepEqual(
  withAlerts.map((group) => group.alerts.length),
  [0, 1, 1, 2],
);
assert.deepEqual(
  withAlerts.map((group) => group.pending),
  links.map((group) => group.pending),
);
assert.equal(withAlerts[2].alerts[0].part, 4);
assert.equal(withAlerts[3].alerts[0].part, 2);
assert.equal(JSON.stringify({ data, sections, checks }), before);

const withoutTeam = heatWizardSections(data, 'Teste', true, {collectorMissing:true});
const teamChecks = checklist(withoutTeam, calculateHeat(data), data, undefined, true);
const teamLink = heatShortcuts(withoutTeam, teamChecks, [], true)[0].pending.find(x=>x.field==='heatCollectors');
assert.equal(teamLink?.part, 3);
assert.equal(teamLink?.id, 'identification');
assert.match(teamLink!.label, /1\.1\.3/);
assert.equal(sections[0][0].state,'complete');
