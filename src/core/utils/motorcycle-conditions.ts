/** NR-16 Anexo V, Portaria MTE 2.021/2025; physical PDF pages 16–17. */
export type MotorcycleAnswer = 'YES' | 'NO' | 'UNKNOWN';
export interface MotorcycleConditions {
  version: 1;
  assessmentDate?: string;
  motorcycle?: MotorcycleAnswer;
  registrationRequired?: MotorcycleAnswer;
  licenseRequired?: MotorcycleAnswer;
  workDisplacement?: MotorcycleAnswer;
  publicRoads?: MotorcycleAnswer;
  commuteOnly?: MotorcycleAnswer;
  privateInternalOnly?: MotorcycleAnswer;
  localAccessRoadsOnly?: MotorcycleAnswer;
  extremelyReduced?: MotorcycleAnswer;
  notes?: string;
}
export const MOTORCYCLE_LABELS = {
  motorcycle:
    'Veículo corresponde à definição de motocicleta ou motoneta do item 2.2?',
  registrationRequired: 'O veículo necessita de emplacamento?',
  licenseRequired: 'O veículo exige CNH para condução?',
  workDisplacement: 'Há deslocamento do trabalhador em atividade laboral?',
  publicRoads: 'Há deslocamento em vias abertas à circulação pública?',
  commuteOnly:
    'Uso exclusivamente no trajeto residência/posto de trabalho e retorno?',
  privateInternalOnly:
    'Condução restrita a locais privados, vias internas ou não abertas ao público, admitida passagem eventual em via pública?',
  localAccessRoadsOnly:
    'Uso exclusivamente em estradas locais de acesso a propriedades lindeiras ou caminhos entre povoações contíguas?',
  extremelyReduced:
    'O uso habitual ocorre por tempo extremamente reduzido, segundo avaliação técnica?',
} as const;
export const selectedMotorcycleActivity = (activities: unknown): boolean =>
  Array.isArray(activities) &&
  activities.some(
    (a) =>
      a?.activityType === 'PERICULOSIDADE' && a.normativeCode === 'NR16_V_3.1',
  );
const validDate = (v: unknown) =>
  typeof v === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(v) &&
  Number.isFinite(Date.parse(v + 'T00:00:00Z')) &&
  new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
export function validMotorcycleConditions(v: any): v is MotorcycleConditions {
  if (!v || typeof v !== 'object' || Array.isArray(v) || v.version !== 1)
    return false;
  const keys = [
    'version',
    'assessmentDate',
    'notes',
    ...Object.keys(MOTORCYCLE_LABELS),
  ];
  if (Object.keys(v).some((k) => !keys.includes(k))) return false;
  if (v.assessmentDate !== undefined && !validDate(v.assessmentDate))
    return false;
  if (
    v.notes !== undefined &&
    (typeof v.notes !== 'string' || v.notes.length > 4000)
  )
    return false;
  return Object.keys(MOTORCYCLE_LABELS).every(
    (k) => v[k] === undefined || ['YES', 'NO', 'UNKNOWN'].includes(v[k]),
  );
}
export function evaluateMotorcycleConditions(
  activities: unknown,
  value: unknown,
  exposure: unknown,
) {
  const pending: string[] = [],
    reasons: string[] = [];
  const c = validMotorcycleConditions(value) ? value : undefined;
  if (!selectedMotorcycleActivity(activities))
    pending.push('Selecionar a atividade normativa do Anexo V, item 3.1.');
  if (!c)
    pending.push('Preencher condições válidas de utilização de motocicletas.');
  if (!c?.assessmentDate)
    pending.push('Informar a data de referência da avaliação.');
  else if (c.assessmentDate < '2026-04-03')
    pending.push(
      'Período anterior a 03/04/2026: revisar o regime e as decisões aplicáveis, sem retroagir automaticamente a Portaria MTE 2.021/2025.',
    );
  for (const [key, label] of Object.entries(MOTORCYCLE_LABELS))
    if (!c?.[key] || c[key] === 'UNKNOWN') pending.push('Confirmar: ' + label);
  if (!['HP', 'HI', 'O'].includes(String(exposure)))
    pending.push('Selecionar o tipo de exposição.');
  if (c?.motorcycle === 'NO')
    reasons.push('Veículo fora da definição do item 2.2.');
  if (c?.registrationRequired === 'NO' || c?.licenseRequired === 'NO')
    reasons.push(
      'Veículo sem necessidade de emplacamento ou CNH: exclusão do item 2.3.',
    );
  if (c?.workDisplacement === 'NO')
    reasons.push('Não há deslocamento laboral caracterizado.');
  if (c?.publicRoads === 'NO')
    reasons.push(
      'Não há deslocamento laboral em vias abertas à circulação pública, exigido pelo item 3.1.',
    );
  if (c?.commuteOnly === 'YES')
    reasons.push(
      'Trajeto exclusivamente residência/posto/retorno: exclusão do item 3.2(a).',
    );
  if (c?.privateInternalOnly === 'YES')
    reasons.push(
      'Condução restrita a locais privados, vias internas ou não abertas, mesmo com passagem eventual em via pública: item 3.2(b).',
    );
  if (c?.localAccessRoadsOnly === 'YES')
    reasons.push(
      'Uso exclusivamente nas estradas locais e caminhos descritos no item 3.2(c).',
    );
  if (exposure === 'O')
    reasons.push('Uso eventual ou fortuito: exclusão do item 3.2(d).');
  if (c?.extremelyReduced === 'YES')
    reasons.push(
      'Uso habitual por tempo extremamente reduzido: exclusão do item 3.2(d), conforme avaliação técnica declarada; não foi fixado limite arbitrário de minutos.',
    );
  return {
    status: pending.length
      ? 'PENDING'
      : reasons.length
        ? 'NOT_CHARACTERIZED'
        : 'CHARACTERIZED',
    pending,
    reasons,
    conditions: c,
  };
}
