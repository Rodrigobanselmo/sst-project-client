import type { checklist, reviewNotices } from './heat-review';
import type { heatWizardSections } from './heat-wizard-flow';

export type HeatShortcut = {
  step: number;
  id: string;
  label: string;
  field?: string;
  part?: number;
};

// The situation groups include their heading before the individual fields.
export function heatPendingPart(field: string) {
  const fixed: Record<string, number> = {
    measuredOn: 2,
    heatCollectors: 3,
    instrument: 1,
    calibration: 2,
    environment: 1,
    artificialSource: 2,
    routine: 3,
    clothing: 1,
    hood: 2,
    acclimatization: 3,
    stabilized: 2,
    representative: 3,
  };
  const match = /^situations\.(\d+)\.(\w+)/.exec(field);
  if (!match) return fixed[field];
  const index = Number(match[1]);
  const key = match[2];
  if (key === 'location' || key === 'minutes') return index + 1;
  if (key === 'task' || key === 'activityId')
    return index * 3 + (key === 'task' ? 2 : 3);
  const readings: Record<string, number> = {
    solar: 2,
    time: 4,
    endTime: 4,
    directValue: 5,
    readings: 5,
    sensors: 5,
    declared: 6,
    samples: 5,
  };
  return index * 6 + (readings[key] || 1);
}

export function heatShortcuts(
  sections: ReturnType<typeof heatWizardSections>,
  checks: ReturnType<typeof checklist>,
  alerts: ReturnType<typeof reviewNotices>['alerts'],
  datesValid: boolean,
  applications: import('./heat-application-issues').ApplicationIssue[] = [],
) {
  return sections.map((group, step) => {
    const pending: HeatShortcut[] = [];
    const technicalAlerts: HeatShortcut[] = [];
    group.forEach(({ id, title, state, statusLabel }, i) => {
      const label = `${step + 1}.${i + 1} ${title}`;
      const base = { step, id, label };
      // Count each destination once, even though the final check also reports the block.
      if (id === 'binding' && applications.length) {
        for (const issue of applications) pending.push({
          ...base, part: 3, field: 'application-' + issue.id,
          label: '4.3.3 ' + issue.name + ' — ' + issue.message,
        });
      } else if (state === 'pending' && !(id === 'summary' && applications.length)) {
        const problems = checks.find((check) => check.id === id)?.problems;
        if (problems?.length) {
          for (const problem of problems) {
            const field =
              problem.field ||
              (id === 'identification' && !datesValid ? 'measuredOn' : '');
            pending.push({
              ...base,
              field,
              part: heatPendingPart(field),
              label: label + ' — ' + problem.message,
            });
          }
        } else
          pending.push({
            ...base,
            part: id === 'pending' ? 1 : undefined,
            label: label + ' — ' + statusLabel,
          });
      }
      for (const alert of alerts) {
        if (alert.id !== id && id !== 'pending') continue;
        technicalAlerts.push({
          ...base,
          part: id === 'pending' ? 2 : alert.part,
          label: label + ' — ' + alert.message,
        });
      }
    });
    return { pending, alerts: technicalAlerts };
  });
}
