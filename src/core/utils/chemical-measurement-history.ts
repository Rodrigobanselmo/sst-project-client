import {
  chemicalCriteria,
  chemicalNumber,
  sameCriterion,
  ChemicalResult,
  ChemicalCriterion,
} from './chemical-measurement';

export type MeasurementChange = {
  intent: 'CORRECTION' | 'NEW_MEASUREMENT';
  expectedCurrent: string;
  previousEndOn?: string;
  reason: string;
};
export type MeasurementRecord = {
  result: ChemicalResult;
  measuredOn: string;
  effectiveFrom: string | null;
  revision: number;
};
export type ClosedMeasurement = MeasurementRecord & {
  effectiveThrough: string;
  reason: string;
  recordedAt: string;
  actorId?: number;
};
export type MeasurementTimeline = {
  version: 1;
  criteria: Record<
    string,
    {
      current: Omit<MeasurementRecord, 'result'>;
      history: ClosedMeasurement[];
      corrections: Array<
        MeasurementRecord & {
          reason: string;
          recordedAt: string;
          actorId?: number;
        }
      >;
    }
  >;
};
export function validMeasurementDay(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split('-').map(Number);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  return (
    y >= 1 &&
    y <= 9999 &&
    m >= 1 &&
    m <= 12 &&
    d >= 1 &&
    d <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
  );
}
export function nextMeasurementDay(v: string): string {
  if (!validMeasurementDay(v)) return '';
  let [y, m, d] = v.split('-').map(Number);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  if (
    ++d > [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
  ) {
    d = 1;
    if (++m > 12) {
      m = 1;
      y++;
    }
  }
  return y > 9999
    ? ''
    : `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
const unitKey = (v: any) =>
  String(v || '')
    .replace(/\s|\^/g, '')
    .replace('³', '3')
    .toLowerCase();
/** A leitura vigente vem do registro atual; legacyChemicalMeasurement é apenas cópia técnica, nunca outra vigência. */
export function currentChemicalRecords(
  risk: any,
  q: any,
): Record<string, MeasurementRecord> {
  const out: Record<string, MeasurementRecord> = {};
  const options = chemicalCriteria(risk);
  for (const c of options) {
    let result = q?.chemicalResults?.[c.id];
    if (q?.chemicalMeasurementVersion === 1) {
      if (!sameCriterion(result?.criterion, c)) continue;
    } else {
      if (
        !['nr15lt', 'twa', 'stel', 'vmp'].includes(c.field) ||
        options.filter((o) => o.field === c.field).length !== 1
      )
        continue;
      const value = q?.[c.field + 'Value'];
      if (typeof value !== 'string' || !value.trim()) continue;
      if (unitKey(q?.unit || risk?.unit) !== unitKey(c.unit)) continue;
      const oldLimit = chemicalNumber(q?.[c.field]);
      if (oldLimit !== null && oldLimit !== chemicalNumber(c.limit)) continue;
      if (c.field === 'stel' && !!q?.isStelTeto !== (c.type === 'CEILING'))
        continue;
      result = { criterion: c, value: value.trim(), evidence: '' };
    }
    const meta =
      q?.chemicalMeasurementTimeline?.version === 1
        ? q.chemicalMeasurementTimeline.criteria?.[c.id]?.current
        : undefined;
    out[c.id] = {
      result,
      measuredOn: meta?.measuredOn ?? q?.measuredOn ?? '',
      effectiveFrom: meta?.effectiveFrom || null,
      revision: meta?.revision || 0,
    };
  }
  return out;
}
export function measurementFingerprint(r: MeasurementRecord): string {
  const c = r.result.criterion;
  return JSON.stringify([
    c.id,
    c.field,
    c.source,
    c.type,
    c.limit,
    c.unit,
    c.fraction,
    c.notes,
    r.result.value,
    r.result.evidence,
    r.measuredOn,
    r.effectiveFrom,
    r.revision,
  ]);
}
const sameResult = (a: ChemicalResult, b: ChemicalResult) =>
  a.value.replace(',', '.') === b.value.replace(',', '.') &&
  a.evidence === b.evidence &&
  sameCriterion(a.criterion, b.criterion);
/** Servidor: histórico e revisões são construídos exclusivamente da versão persistida. */
export function applyChemicalMeasurementHistory(
  risk: any,
  previous: any,
  incoming: any,
  actorId?: number,
  now = new Date().toISOString(),
) {
  if (incoming.measuredOn && !validMeasurementDay(incoming.measuredOn))
    throw Error('Data da medição inválida.');
  const current = currentChemicalRecords(risk, previous),
    changes = incoming.chemicalResultChanges || {};
  if (!changes || typeof changes !== 'object' || Array.isArray(changes))
    throw Error('Escolha como deseja atualizar o resultado.');
  const timeline: MeasurementTimeline =
    previous?.chemicalMeasurementTimeline?.version === 1
      ? JSON.parse(JSON.stringify(previous.chemicalMeasurementTimeline))
      : { version: 1, criteria: {} };
  for (const id of Object.keys(changes))
    if (!incoming.chemicalResults?.[id] || !current[id])
      throw Error(
        'A escolha de atualização não corresponde a um dado vigente.',
      );
  for (const [id, old] of Object.entries(current))
    if (!incoming.chemicalResults?.[id])
      throw Error(
        'Um dado atual não pode ser removido ao registrar outra medição. Reabra e confira os resultados vigentes.',
      );
  for (const [id, value] of Object.entries(incoming.chemicalResults || {}) as [
    string,
    ChemicalResult,
  ][]) {
    const old = current[id],
      choice: MeasurementChange | undefined = changes[id];
    if (!old) {
      timeline.criteria[id] = {
        current: {
          measuredOn: incoming.measuredOn || '',
          effectiveFrom: null,
          revision: 1,
        },
        history: [],
        corrections: [],
      };
      continue;
    }
    const entry = timeline.criteria[id] || {
      current: {
        measuredOn: old.measuredOn,
        effectiveFrom: old.effectiveFrom,
        revision: old.revision,
      },
      history: [],
      corrections: [],
    };
    if (!choice) {
      if (!sameResult(value, old.result))
        throw Error(
          'Confirme se deseja corrigir o dado atual ou adicionar uma nova medição.',
        );
      timeline.criteria[id] = entry;
      continue;
    }
    if (
      Object.keys(choice).some(
        (k) =>
          !['intent', 'expectedCurrent', 'previousEndOn', 'reason'].includes(k),
      ) ||
      !['CORRECTION', 'NEW_MEASUREMENT'].includes(choice.intent) ||
      typeof choice.reason !== 'string' ||
      !choice.reason.trim() ||
      choice.reason.length > 2000
    )
      throw Error('Informe a natureza da alteração e seu motivo.');
    if (choice.expectedCurrent !== measurementFingerprint(old))
      throw Error(
        'O dado vigente mudou durante a edição. Reabra a medição antes de salvar.',
      );
    const snapshot = { ...old, result: JSON.parse(JSON.stringify(old.result)) };
    if (choice.intent === 'NEW_MEASUREMENT') {
      const end = choice.previousEndOn,
        start = end && nextMeasurementDay(end);
      if (
        !end ||
        !validMeasurementDay(end) ||
        !start ||
        (old.effectiveFrom && end < old.effectiveFrom)
      )
        throw Error(
          'Confira a data de encerramento do dado atual. Ela não pode anteceder seu início.',
        );
      entry.history.push({
        ...snapshot,
        effectiveThrough: end,
        reason: choice.reason.trim(),
        recordedAt: now,
        ...(actorId && { actorId }),
      });
      entry.current = {
        measuredOn: incoming.measuredOn || '',
        effectiveFrom: start,
        revision: old.revision + 1,
      };
    } else {
      if (choice.previousEndOn)
        throw Error('Correção não encerra a vigência atual.');
      entry.corrections.push({
        ...snapshot,
        reason: choice.reason.trim(),
        recordedAt: now,
        ...(actorId && { actorId }),
      });
      entry.current = {
        measuredOn: incoming.measuredOn || old.measuredOn,
        effectiveFrom: old.effectiveFrom,
        revision: old.revision + 1,
      };
    }
    timeline.criteria[id] = entry;
  }
  return timeline;
}
