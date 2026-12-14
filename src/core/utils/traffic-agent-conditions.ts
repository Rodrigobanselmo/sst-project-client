/** NR-16 Anexo VI, Portaria MTE 1.411/2025; PDF physical pages 17–18. */
export type TrafficAgentAnswer = 'YES' | 'NO' | 'UNKNOWN';
export interface TrafficAgentConditions {
  version: 1;
  assessmentDate?: string;
  agentDefinition?: TrafficAgentAnswer;
  professionalActivity?: TrafficAgentAnswer;
  accidentOrViolenceExposure?: TrafficAgentAnswer;
  legalRelationship?: 'CLT' | 'OTHER' | 'UNKNOWN';
  otherRelationshipCovered?: TrafficAgentAnswer;
  extremelyReduced?: TrafficAgentAnswer;
  notes?: string;
}
export const TRAFFIC_AGENT_LABELS = {
  agentDefinition:
    'O trabalhador é agente da autoridade de trânsito conforme as definições do Anexo I do CTB?',
  professionalActivity:
    'A atividade avaliada é exercida profissionalmente nessa condição?',
  accidentOrViolenceExposure:
    'Há exposição a colisões, atropelamentos ou outras espécies de acidentes ou violências na atividade?',
  extremelyReduced:
    'A exposição ocorre por tempo extremamente reduzido, exigindo apreciação específica?',
} as const;
export const selectedTrafficAgentActivity = (activities: unknown): boolean =>
  Array.isArray(activities) &&
  activities.some(
    (a) =>
      a?.activityType === 'PERICULOSIDADE' && a.normativeCode === 'NR16_VI_3.1',
  );
const validDate = (v: unknown) =>
  typeof v === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(v) &&
  Number.isFinite(Date.parse(v + 'T00:00:00Z')) &&
  new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
export function validTrafficAgentConditions(
  v: any,
): v is TrafficAgentConditions {
  if (!v || typeof v !== 'object' || Array.isArray(v) || v.version !== 1)
    return false;
  const keys = [
    'version',
    'assessmentDate',
    'notes',
    'legalRelationship',
    'otherRelationshipCovered',
    ...Object.keys(TRAFFIC_AGENT_LABELS),
  ];
  if (Object.keys(v).some((k) => !keys.includes(k))) return false;
  if (v.assessmentDate !== undefined && !validDate(v.assessmentDate))
    return false;
  if (
    v.notes !== undefined &&
    (typeof v.notes !== 'string' || v.notes.length > 4000)
  )
    return false;
  if (
    v.legalRelationship !== undefined &&
    !['CLT', 'OTHER', 'UNKNOWN'].includes(String(v.legalRelationship))
  )
    return false;
  return [
    ...Object.keys(TRAFFIC_AGENT_LABELS),
    'otherRelationshipCovered',
  ].every((k) => v[k] === undefined || ['YES', 'NO', 'UNKNOWN'].includes(v[k]));
}
export function evaluateTrafficAgentConditions(
  activities: unknown,
  value: unknown,
) {
  const pending: string[] = [],
    reasons: string[] = [];
  const c = validTrafficAgentConditions(value) ? value : undefined;
  if (!selectedTrafficAgentActivity(activities))
    pending.push('Selecionar a atividade normativa do Anexo VI, item 3.1.');
  if (!c)
    pending.push(
      'Preencher condições válidas da atividade dos agentes das autoridades de trânsito.',
    );
  if (!c?.assessmentDate)
    pending.push('Informar a data de referência da avaliação.');
  else if (c.assessmentDate < '2025-08-26')
    pending.push(
      'Período anterior à republicação de 26/08/2025: revisar legislação e decisões aplicáveis, sem retroação automática nem conclusão negativa por ausência do anexo.',
    );
  for (const [key, label] of Object.entries(TRAFFIC_AGENT_LABELS))
    if (key !== 'extremelyReduced' && (!c?.[key] || c[key] === 'UNKNOWN'))
      pending.push('Confirmar: ' + label);
  if (!c?.legalRelationship || c.legalRelationship === 'UNKNOWN')
    pending.push('Informar a relação jurídica avaliada.');
  if (c?.legalRelationship === 'OTHER' && c.otherRelationshipCovered !== 'YES')
    pending.push(
      'Confirmar a aplicabilidade prevista em lei à outra relação jurídica, conforme item 2.2. Não presumir concessão remuneratória automática.',
    );
  for (const key of [
    'agentDefinition',
    'professionalActivity',
    'accidentOrViolenceExposure',
  ])
    if (c?.[key] === 'NO')
      reasons.push(
        {
          agentDefinition:
            'Não foi caracterizada a condição de agente da autoridade de trânsito do item 2.1.1.',
          professionalActivity:
            'Não foi caracterizada atividade profissional nessa condição.',
          accidentOrViolenceExposure:
            'Não foi caracterizada a exposição a acidentes ou violências exigida pelo item 3.1.',
        }[key] || 'Condição profissional incompatível com a hipótese avaliada.',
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
