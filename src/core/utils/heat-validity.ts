import {
  nextMeasurementDay,
  validMeasurementDay,
} from './chemical-measurement-history';
import { chemicalMeasurementToday } from './chemical-measurement';

export type HeatChange = {
  intent?: 'CORRECTION' | 'NEW_MEASUREMENT';
  previousEndOn?: string;
  reason?: string;
};
export function heatChangeError(change: HeatChange, start?: string) {
  if (!change.intent)
    return 'Escolha entre corrigir o dado atual e adicionar uma nova medição.';
  if (change.intent === 'NEW_MEASUREMENT') {
    const end = change.previousEndOn;
    if (
      !validMeasurementDay(end) ||
      !nextMeasurementDay(end) ||
      (start && end < start)
    )
      return 'Confira o último dia de vigência do registro anterior.';
  }
  if (!change.reason?.trim()) return 'Informe o motivo da alteração.';
  return '';
}
export const heatDate = (v?: string) =>
  v?.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3/$2/$1');
export const heatPeriod = (t: {
  effectiveFrom?: string;
  effectiveThrough?: string;
}) =>
  (t.effectiveFrom
    ? 'Desde ' + heatDate(t.effectiveFrom)
    : 'Início não registrado') +
  (t.effectiveThrough ? ' até ' + heatDate(t.effectiveThrough) : '');
export const heatScheduled = (t?: { effectiveFrom?: string }) =>
  !!t?.effectiveFrom && t.effectiveFrom > chemicalMeasurementToday();
