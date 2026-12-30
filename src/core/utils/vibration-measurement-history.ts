/** Measurement history without effective periods. Only the API creates audit metadata. */
export type VibrationMeasurement = {
  type: 'VL' | 'VFB';
  aren: string;
  vdvr: string;
  measuredOn: string;
  selectedMeasurement: string;
  selectionReason: string;
};
export type VibrationMeasurementChange = {
  intent: 'CORRECTION' | 'NEW_MEASUREMENT';
  expectedCurrent: string;
  reason?: string;
};
export type VibrationMeasurementTimeline = {
  version: 1;
  revision: number;
  recordedAt: string | null;
  actorId?: number;
  history: Array<{
    measurement: VibrationMeasurement;
    revision: number;
    recordedAt: string | null;
    actorId?: number;
    replacedAt: string;
    replacedById?: number;
    change: VibrationMeasurementChange['intent'];
    reason: string;
  }>;
};
export function vibrationMeasurement(q: any): VibrationMeasurement {
  return {
    type: q?.type,
    aren: String(q?.aren ?? ''),
    vdvr: q?.type === 'VFB' ? String(q?.vdvr ?? '') : '',
    measuredOn: q?.measuredOn || '',
    selectedMeasurement: q?.selectedMeasurement || '',
    selectionReason: q?.selectionReason || '',
  };
}
export function hasVibrationMeasurement(q: any) {
  return (
    ['VL', 'VFB'].includes(q?.type) &&
    ['aren', 'vdvr'].some(
      (k) => q[k] !== undefined && String(q[k]).trim() !== '',
    )
  );
}
export function vibrationMeasurementFingerprint(q: any) {
  return JSON.stringify([
    vibrationMeasurement(q),
    q?.vibrationMeasurementTimeline?.revision || 0,
  ]);
}
export function applyVibrationMeasurementHistory(
  previous: any,
  incoming: any,
  actorId?: number,
  now = new Date().toISOString(),
): any {
  if (!['VL', 'VFB'].includes(incoming?.type))
    throw Error('Tipo de medição de vibração inválido.');
  const next = vibrationMeasurement(incoming);
  for (const field of ['aren', 'vdvr'] as const) {
    if (next[field] && !/^<?\s*\d+(\.\d+)?$/.test(next[field]))
      throw Error('Informe valores de vibração válidos, positivos ou zero.');
  }
  if (!hasVibrationMeasurement(next))
    throw Error('Informe ao menos um resultado de vibração.');
  if (next.measuredOn) {
    const date = new Date(next.measuredOn + 'T00:00:00Z');
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(next.measuredOn) ||
      !Number.isFinite(+date) ||
      date.toISOString().slice(0, 10) !== next.measuredOn
    )
      throw Error('Data da medição inválida.');
  }
  const timeline: VibrationMeasurementTimeline =
    previous?.vibrationMeasurementTimeline?.version === 1
      ? JSON.parse(JSON.stringify(previous.vibrationMeasurementTimeline))
      : { version: 1, revision: 0, recordedAt: null, history: [] };
  const change = incoming.vibrationMeasurementChange as
    | VibrationMeasurementChange
    | undefined;
  const exists = hasVibrationMeasurement(previous);
  const changed =
    JSON.stringify(vibrationMeasurement(previous)) !== JSON.stringify(next);
  if (exists && (changed || change)) {
    if (!change || !['CORRECTION', 'NEW_MEASUREMENT'].includes(change.intent))
      throw Error(
        'Escolha substituir o registro atual ou adicionar nova medição mantendo o histórico.',
      );
    if (change.expectedCurrent !== vibrationMeasurementFingerprint(previous))
      throw Error(
        'A medição mudou em outra edição. Reabra o modal antes de salvar.',
      );
    if (previous.type !== next.type)
      throw Error('O tipo de vibração mudou. Reabra a medição.');
    if (
      change.reason !== undefined &&
      (typeof change.reason !== 'string' || change.reason.length > 2000)
    )
      throw Error('Observação da alteração inválida.');
    timeline.history.push({
      measurement: vibrationMeasurement(previous),
      revision: timeline.revision,
      recordedAt: timeline.recordedAt,
      ...(timeline.actorId && { actorId: timeline.actorId }),
      replacedAt: now,
      ...(actorId && { replacedById: actorId }),
      change: change.intent,
      reason: change.reason || '',
    });
  }
  if (!exists || changed || change) {
    timeline.revision += 1;
    timeline.recordedAt = now;
    delete timeline.actorId;
    if (actorId) timeline.actorId = actorId;
  }
  const result = { ...incoming, vibrationMeasurementTimeline: timeline };
  delete result.vibrationMeasurementChange;
  return result;
}
