/** NR-16 Anexo III, itens 1–3. Facts must be characterized by the responsible professional. */
export const ROBBERY_PUBLIC_SOURCE =
  '/biblioteca/nr16-texto-oficial-2025.pdf#page=12';
export const ROBBERY_OPERATIONS = {
  '1': 'Vigilância patrimonial',
  '2': 'Segurança de eventos',
  '3': 'Segurança nos transportes coletivos',
  '4': 'Segurança ambiental e florestal',
  '5': 'Transporte de valores',
  '6': 'Escolta armada',
  '7': 'Segurança pessoal',
  '8': 'Supervisão/fiscalização operacional',
  '9': 'Telemonitoramento/telecontrole',
} as const;
type Answer = 'YES' | 'NO' | 'UNKNOWN';
export interface RobberyConditions {
  version: 1;
  operation: keyof typeof ROBBERY_OPERATIONS;
  operationConfirmed?: Answer;
  professionalSecurity?: Answer;
  exposureConfirmed?: Answer;
  employment?: Answer;
  route?:
    | 'PRIVATE_COMPANY'
    | 'OWN_SERVICE'
    | 'PUBLIC_DIRECT'
    | 'OTHER'
    | 'UNKNOWN';
  authorization?: Answer;
  authorizationEvidence?: string;
  publicInstallation?: Answer;
  armedEscort?: Answer;
  directSupervision?: Answer;
  electronicSecurity?: Answer;
  extremelyReduced?: Answer;
}
const answers = ['YES', 'NO', 'UNKNOWN'];
export function selectedRobberyOperations(
  activities: unknown,
): (keyof typeof ROBBERY_OPERATIONS)[] {
  if (!Array.isArray(activities)) return [];
  return activities
    .filter((a) => a?.activityType === 'PERICULOSIDADE')
    .map((a) => /^NR16_III_3_([1-9])$/.exec(a.normativeCode || '')?.[1])
    .filter(Boolean) as (keyof typeof ROBBERY_OPERATIONS)[];
}
export function validRobberyConditions(c: any): c is RobberyConditions {
  if (
    !c ||
    typeof c !== 'object' ||
    Array.isArray(c) ||
    c.version !== 1 ||
    !Object.hasOwnProperty.call(ROBBERY_OPERATIONS, c.operation)
  )
    return false;
  const fields = [
    'operationConfirmed',
    'professionalSecurity',
    'exposureConfirmed',
    'employment',
    'authorization',
    'publicInstallation',
    'armedEscort',
    'directSupervision',
    'electronicSecurity',
    'extremelyReduced',
  ];
  const keys = [
    'version',
    'operation',
    'route',
    'authorizationEvidence',
    ...fields,
  ];
  return (
    Object.keys(c).every((k) => keys.includes(k)) &&
    fields.every((k) => c[k] === undefined || answers.includes(c[k])) &&
    (c.route === undefined ||
      [
        'PRIVATE_COMPANY',
        'OWN_SERVICE',
        'PUBLIC_DIRECT',
        'OTHER',
        'UNKNOWN',
      ].includes(c.route)) &&
    (c.authorizationEvidence === undefined ||
      (typeof c.authorizationEvidence === 'string' &&
        c.authorizationEvidence.trim().length <= 2000))
  );
}
export function evaluateRobberyConditions(activities: unknown, raw: unknown) {
  const selected = selectedRobberyOperations(activities),
    pending: string[] = [],
    exclusions: string[] = [];
  const basis =
    'NR-16, Anexo III, itens 1, 2 e 3 (página física 12). O enquadramento exige atividade profissional de segurança pessoal ou patrimonial, exposição a roubos ou violência física e uma das condições do item 2. O nome do cargo e a criminalidade do local não comprovam esses requisitos.';
  if (
    selected.length !== 1 ||
    !validRobberyConditions(raw) ||
    raw.operation !== selected[0]
  )
    return {
      status: 'REQUIRES_REVIEW',
      pending: [
        'Selecionar uma única atividade do Anexo III e registrar condições válidas correspondentes.',
      ],
      basis,
      conditions: null,
    };
  const c = raw;
  const check = (
    value: Answer | undefined,
    question: string,
    exclusion: string,
  ) => {
    if (!value || value === 'UNKNOWN') pending.push(question);
    else if (value === 'NO') exclusions.push(exclusion);
  };
  check(
    c.operationConfirmed,
    'Confirmar a correspondência da atividade real à descrição do quadro do item 3.',
    'A atividade real não corresponde à hipótese selecionada no quadro do item 3.',
  );
  check(
    c.professionalSecurity,
    'Caracterizar o exercício profissional de segurança pessoal ou patrimonial.',
    'Não exerce atividade profissional de segurança pessoal ou patrimonial; risco genérico de assalto não basta.',
  );
  check(
    c.exposureConfirmed,
    'Caracterizar a exposição a roubos ou outras espécies de violência física na atividade de segurança.',
    'Não foi caracterizada exposição a roubos ou violência física na atividade avaliada.',
  );
  check(
    c.employment,
    'Verificar o vínculo de empregado exigido no item 2; outros vínculos exigem apreciação específica.',
    'O vínculo caracterizado não atende à condição de empregado do item 2 nesta hipótese.',
  );
  if (!c.route || c.route === 'UNKNOWN')
    pending.push(
      'Identificar a condição de enquadramento do item 2(a) ou 2(b).',
    );
  else if (c.route === 'OTHER')
    exclusions.push(
      'O vínculo informado não corresponde às condições do item 2(a) ou 2(b).',
    );
  else if (c.route === 'PUBLIC_DIRECT')
    check(
      c.publicInstallation,
      'Confirmar contratação direta pela administração pública direta/indireta e segurança nas instalações ou bens públicos do item 2(b).',
      'A condição de contratação direta e atuação nas instalações ou bens públicos do item 2(b) não é atendida.',
    );
  else {
    check(
      c.authorization,
      'Verificar registro e autorização da empresa prestadora ou serviço orgânico, considerando o regime vigente e sua documentação.',
      'O registro e a autorização caracterizados não atendem ao item 2(a); eventual controvérsia exige apreciação específica.',
    );
    // Documentary reference is optional; the professional confirms authorization.
  }
  if (c.operation === '6')
    check(
      c.armedEscort,
      'Confirmar a escolta armada no acompanhamento de carga ou valores.',
      'Não há escolta armada caracterizada para esta hipótese.',
    );
  if (c.operation === '8')
    check(
      c.directSupervision,
      'Confirmar supervisão/fiscalização direta dos locais de trabalho para acompanhar e orientar vigilantes.',
      'A supervisão informada não corresponde à supervisão/fiscalização direta prevista no quadro.',
    );
  if (c.operation === '9')
    check(
      c.electronicSecurity,
      'Confirmar controle/monitoramento de locais por sistemas eletrônicos de segurança.',
      'O monitoramento informado não é de locais por sistemas eletrônicos de segurança.',
    );
  // Resolve all technical unknowns before returning a negative conclusion; do not silently infer absence.
  const status = pending.length
    ? 'REQUIRES_REVIEW'
    : exclusions.length
      ? 'NOT_CHARACTERIZED'
      : 'CHARACTERIZED';
  return {
    status,
    pending,
    conditions: c,
    basis:
      basis +
      ' ' +
      (exclusions.length
        ? exclusions.join(' ')
        : 'Hipótese avaliada: ' + ROBBERY_OPERATIONS[c.operation] + '.') +
      ' O item 2(a) conserva referência à Lei 7.102/1983, revogada pela Lei 14.967/2024; a verificação documental deve considerar o regime vigente, sem presumir autorização. Arma de fogo não é requisito geral deste anexo; a escolta armada é hipótese específica. Controles e risco residual não afastam isoladamente o enquadramento.',
  };
}
