import { heatDate } from 'core/utils/heat-validity';

export function measurementLabel(date?: string) {
  return date ? 'Medição de ' + heatDate(date) : 'Medição sem data';
}

export function officialRevisionLabel(revision?: number) {
  return revision ? 'Revisão oficial ' + revision : 'Sem revisão oficial';
}

export function bindingMeasurementLabel(date: string, revision?: number) {
  return [measurementLabel(date), !revision && 'Rascunho', officialRevisionLabel(revision)]
    .filter(Boolean).join(' · ');
}

export function finalRevisionLabel(current?: number, next?: number, readOnly = false) {
  if (readOnly) return officialRevisionLabel(current);
  if (!current) return next ? 'Primeira revisão oficial a criar' : officialRevisionLabel();
  return officialRevisionLabel(current) + (next ? ' → Revisão ' + next + ' a criar' : ' mantida');
}
