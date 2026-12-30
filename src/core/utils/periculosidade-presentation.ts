/** Presentation only: never changes the evaluator status, adopted facts or professional text. */
export type PericulosidadeJob = { id: string; name: string; sector?: string };
export type PericulosidadeSource = { label: string; url: string };
export type PericulosidadePresentation = {
  status: string;
  headline: string;
  paragraphs: string[];
  outcomeIntroduction: string;
  finalIntroduction: string;
  jobs: PericulosidadeJob[];
  basisParagraphs: string[];
  sources: PericulosidadeSource[];
  complementaryParagraphs: string[];
  complementarySources: PericulosidadeSource[];
};
/** Exact legacy example wording revised by the user; no inference or change to the assessment. */
export function periculosidadeActivityPresentation(activity: string): string {
  return LEGACY_EXAMPLE_ACTIVITY_WORDING.get(activity) ?? activity;
}
const LEGACY_EXAMPLE_ACTIVITY_WORDING = new Map<string, string>([
  ["Agente da autoridade de trânsito conforme CTB, empregado CLT, participa de operação com exposição eventual ou fortuita a colisões e atropelamentos. O profissional adota posicionamento técnico próprio identificado, divergente do critério de frequência do sistema. Premissas fictícias.", "Agente da autoridade de trânsito conforme CTB, empregado CLT, participa de operação com exposição eventual ou fortuita a colisões e atropelamentos."],
  ["CENÁRIO HIPOTÉTICO GAIA. Participação na atividade de verificação de detonações falhadas, alínea f do Quadro 1 do Anexo I da NR-16. Fonte e controles são premissas fictícias para demonstração do sistema, sem instalação ou empregado real. O trabalhador participa efetivamente dessa operação, em condições simuladas do item 16.5. A variante habitual/intermitente integra a rotina, com interrupções; a variante ocasional/eventual representa participação fortuita ou fora da rotina. A avaliação é individualizada para esta operação e não pressupõe participação nas demais atividades do Anexo I.", "Participação na atividade de verificação de detonações falhadas, alínea f do Quadro 1 do Anexo I da NR-16. A avaliação é individualizada para esta operação e não pressupõe participação nas demais atividades do Anexo I."],
  ["CENÁRIO HIPOTÉTICO GAIA. Participação na atividade de manuseio de explosivos, alínea h do Quadro 1 do Anexo I da NR-16. Fonte e controles são premissas fictícias para demonstração do sistema, sem instalação ou empregado real. O trabalhador participa efetivamente dessa operação, em condições simuladas do item 16.5. A variante habitual/intermitente integra a rotina, com interrupções; a variante ocasional/eventual representa participação fortuita ou fora da rotina. A avaliação é individualizada para esta operação e não pressupõe participação nas demais atividades do Anexo I.", "Participação na atividade de manuseio de explosivos, alínea h do Quadro 1 do Anexo I da NR-16. A avaliação é individualizada para esta operação e não pressupõe participação nas demais atividades do Anexo I."],
  ["CENÁRIO HIPOTÉTICO GAIA. Participação na atividade de detonação, alínea e do Quadro 1 do Anexo I da NR-16. Fonte e controles são premissas fictícias para demonstração do sistema, sem instalação ou empregado real. O trabalhador participa efetivamente dessa operação, em condições simuladas do item 16.5. A variante habitual/intermitente integra a rotina, com interrupções; a variante ocasional/eventual representa participação fortuita ou fora da rotina. A avaliação é individualizada para esta operação e não pressupõe participação nas demais atividades do Anexo I.", "Participação na atividade de detonação, alínea e do Quadro 1 do Anexo I da NR-16. A avaliação é individualizada para esta operação e não pressupõe participação nas demais atividades do Anexo I."],
  ["CENÁRIO HIPOTÉTICO GAIA. Participação na atividade de queima e destruição de explosivos deteriorados, alínea g do Quadro 1 do Anexo I da NR-16. Fonte e controles são premissas fictícias para demonstração do sistema, sem instalação ou empregado real. O trabalhador participa efetivamente dessa operação, em condições simuladas do item 16.5. A variante habitual/intermitente integra a rotina, com interrupções; a variante ocasional/eventual representa participação fortuita ou fora da rotina. A avaliação é individualizada para esta operação e não pressupõe participação nas demais atividades do Anexo I.", "Participação na atividade de queima e destruição de explosivos deteriorados, alínea g do Quadro 1 do Anexo I da NR-16. A avaliação é individualizada para esta operação e não pressupõe participação nas demais atividades do Anexo I."],
]);
export const PERICULOSIDADE_NO_JOBS = 'Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.';
const pdf = (label: string, page: number, file = 'nr16-texto-oficial-2025.pdf'): PericulosidadeSource => ({ label: label + ` (PDF p. ${page})`, url: `/biblioteca/${file}#page=${page}` });
export function periculosidadeLegalSources(category: string): PericulosidadeSource[] {
  const refs: Record<string, PericulosidadeSource[]> = {
    EXPLOSIVOS_1: [pdf('NR-16, Anexo I — atividades com explosivos', 2), pdf('NR-16, Anexo I — áreas de risco', 3), pdf('NR-16, Anexo I — continuação das áreas', 4)],
    INFLAMAVEIS_2: [
      pdf('NR-16, Anexo II — atividades', 4),
      pdf('NR-16, Anexo II — definições', 6),
      pdf('NR-16, Anexo II — áreas de risco', 7),
      pdf('NR-16, Anexo II — áreas e item 4.1', 8),
      pdf('NR-16, Anexo II — item 4.2 e Quadro I', 9),
      pdf('NR-16, Anexo II — continuação do Quadro I', 10),
    ],
    ROUBO_3: [
      pdf('NR-16, Anexo III — itens 1–3', 12),
      { label: 'Polícia Federal — legislação de segurança privada', url: 'https://www.gov.br/pf/pt-br/assuntos/seguranca-privada/legislacao-normas-e-orientacoes/leis' },
    ],
    ELETRICIDADE_4: [
      pdf('NR-16, Anexo IV — hipóteses, exclusões e frequência', 13),
      pdf('NR-16, Anexo IV — atividades do SEP', 14),
      pdf('NR-16, Anexo IV — Quadro I', 15),
      pdf('NR-16, Anexo IV — continuação do Quadro I', 16),
      ...[
        [11, 'alta e baixa tensão'],
        [12, 'extra-baixa tensão'],
        [2, 'proteção coletiva'],
        [5, 'desenergização'],
        [13, 'SEP e proximidade'],
        [14, 'zonas e distâncias'],
      ].map(([page, label]) => pdf('NR-10, edição de 2019 — ' + label, Number(page), 'nr10-texto-oficial-2019.pdf')),
    ],
    MOTOCICLETA_5: [pdf('NR-16, Anexo V — motocicletas', 16), pdf('NR-16, Anexo V — continuação', 17)],
    TRANSITO_VI: [pdf('NR-16, Anexo VI — agentes de trânsito', 17), pdf('NR-16, Anexo VI — continuação', 18)],
    RADIACAO_6: [
      pdf('NR-16, Anexo (*) — materiais radioativos', 18),
      pdf('NR-16, Anexo (*) — reatores e irradiadores', 20),
      pdf('NR-16, Anexo (*) — medicina nuclear', 21),
      pdf('NR-16, Anexo (*) — Nota Explicativa', 22),
      pdf('TST, Tema 10 — raios X móveis', 1, 'tst-tema-10-raios-x-moveis.pdf'),
      pdf('TST, Tema 248 — radiação ionizante', 1, 'tst-tema-248-radiacoes.pdf'),
    ],
  };
  return [
    { label: 'CLT — arts. 193 e 195 (Planalto)', url: 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm#art193' },
    pdf('TST — Súmula 364, item I', 124, 'tst-sumulas-anexo14.pdf'),
    pdf('NR-16 — parte geral', 2),
    ...(refs[category] || []),
  ];
}
export function periculosidadeCoveredJobs(jobs: PericulosidadeJob[], row: any): PericulosidadeJob[] {
  const allowed = Array.isArray(row?.applicableJobs) ? new Set(row.applicableJobs.map((job: any) => job.id)) : null;
  const unique = new Map<string, PericulosidadeJob>();
  for (const job of jobs) if (!allowed || allowed.has(job.id)) unique.set(job.id, { ...job });
  return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}
export function withPericulosidadeCoverage(p: PericulosidadePresentation, jobs: PericulosidadeJob[]): PericulosidadePresentation {
  const ids = new Set(jobs.map((job) => job.id));
  const covered = p.jobs.filter((job) => ids.has(job.id));
  return { ...p, jobs: covered, finalIntroduction: covered.length ? p.outcomeIntroduction : PERICULOSIDADE_NO_JOBS };
}
/** Edits generated passages only; free professional statements are kept verbatim. */
const GENERATED_REPLACEMENTS: [string, string][] = [
  ['Faixa selecionada:', 'Faixa quantitativa examinada:'],
  ['A faixa selecionada não é uma quantidade exata nem uma medição de distância.', 'A faixa quantitativa examinada não representa uma quantidade exata nem uma medição de distância.'],
  ['Posição confirmada pelo profissional:', 'Posição examinada:'],
  ['Conclusão de periculosidade pendente de aceite profissional das condições avaliadas.', 'Conclusão de periculosidade pendente de revisão profissional das condições avaliadas.'],
  [
    'Ocasional / Eventual é a definição operacional da opção escolhida, não uma expressão específica do Anexo I.',
    'A exposição ocasional corresponde, nesta avaliação, à participação eventual ou fortuita, fora da rotina de trabalho; essa designação não constitui expressão específica do Anexo I.',
  ],
  [
    'Área previamente classificada: confirmação do profissional, sem cálculo pelo sistema e sem tipo ou quantidade presumidos.',
    'A delimitação da área de risco corresponde à apreciação profissional, sem cálculo geométrico adicional nesta avaliação e sem presumir tipo ou quantidade de explosivos.',
  ],
  [
    'Posição dentro da área confirmada pelo profissional; sem determinação geométrica adicional nesta avaliação.',
    'A posição examinada situa-se no interior da área de risco, sem determinação geométrica adicional nesta avaliação.',
  ],
  ['A exposição informada integra a rotina de trabalho', 'A exposição integra a rotina de trabalho'],
  ['na exposição integrante da rotina informada', 'na exposição integrante da rotina de trabalho'],
  ['A frequência não atende ao critério escolhido.', 'A frequência não atende ao critério interpretativo fundamentado nesta avaliação.'],
  ['Critério adotado: considerar Súmula 364, I, do TST,', 'A análise considera a Súmula 364, I, do TST,'],
  [
    'Considerar Súmula 364, I, do TST: HP e HI podem atender à frequência; O significa',
    'Pela Súmula 364, I, do TST, a exposição habitual e permanente ou habitual e intermitente pode atender ao requisito de frequência; a exposição ocasional corresponde à',
  ],
  ['HP e HI podem atender à frequência; O significa', 'A exposição habitual e permanente ou habitual e intermitente pode atender ao requisito de frequência; a exposição ocasional corresponde à'],
  ['HP/HI podem atender à frequência; O é', 'A exposição habitual e permanente ou habitual e intermitente pode atender ao requisito de frequência; a exposição ocasional corresponde à'],
  ['Analisar a exposição independentemente do local, inclusive em atividades internas.', 'A análise da exposição independe do local de execução, inclusive nas atividades internas.'],
  [
    'Raios X móveis: distinguir operador e mera permanência na área; aplicar Nota Explicativa e Tema 10 do TST, inclusive sua orientação temporal, sem estender a exclusão a fontes fixas, industriais ou outras exposições.',
    'Para raios X móveis, a Nota Explicativa e o Tema 10 do TST distinguem a operação do equipamento da mera permanência na área, observada a abrangência temporal da decisão. Essa exclusão não se estende automaticamente a fontes fixas, industriais ou outras exposições.',
  ],
  ['não presumir dose ou efeitos.', 'a avaliação não permite presumir dose ou efeitos.'],
  ['independentemente da seleção da Súmula 364', 'independentemente da interpretação da Súmula 364'],
  ['Leitura literal escolhida do art. 193', 'Leitura literal do art. 193'],
  ['trata-se do critério interpretativo escolhido', 'trata-se do critério interpretativo fundamentado nesta avaliação'],
  ['Observações opcionais:', 'Observações técnicas:'],
  ['Exposição: HP.', 'A exposição é habitual e permanente.'],
  ['Exposição: HI.', 'A exposição é habitual e intermitente.'],
  ['Exposição: O.', 'A exposição é ocasional.'],
];
function generatedProse(text: string): string {
  for (const [before, after] of GENERATED_REPLACEMENTS) text = text.split(before).join(after);
  return text.trim();
}
const QUESTION_SUBJECTS: Record<string, string> = {
  'O trabalhador é agente da autoridade de trânsito conforme as definições do Anexo I do CTB': 'a condição de agente da autoridade de trânsito conforme o Anexo I do CTB',
  'A atividade avaliada é exercida profissionalmente nessa condição': 'o exercício profissional da atividade nessa condição',
  'Há exposição a colisões, atropelamentos ou outras espécies de acidentes ou violências na atividade':
    'a exposição a colisões, atropelamentos ou outras espécies de acidentes ou violências na atividade',
  'A exposição ocorre por tempo extremamente reduzido, exigindo apreciação específica': 'a exposição por tempo extremamente reduzido',
  'Veículo corresponde à definição de motocicleta ou motoneta do item 2.2': 'a correspondência do veículo à definição de motocicleta ou motoneta do item 2.2',
  'O veículo necessita de emplacamento': 'a exigência de emplacamento do veículo',
  'O veículo exige CNH para condução': 'a exigência de CNH para a condução do veículo',
  'Há deslocamento do trabalhador em atividade laboral': 'o deslocamento do trabalhador em atividade laboral',
  'Há deslocamento em vias abertas à circulação pública': 'o deslocamento em vias abertas à circulação pública',
  'Uso exclusivamente no trajeto residência/posto de trabalho e retorno': 'o uso exclusivo no trajeto entre residência e posto de trabalho e retorno',
  'Condução restrita a locais privados, vias internas ou não abertas ao público, admitida passagem eventual em via pública':
    'a condução restrita a locais privados, vias internas ou não abertas ao público, admitida passagem eventual em via pública',
  'Uso exclusivamente em estradas locais de acesso a propriedades lindeiras ou caminhos entre povoações contíguas':
    'o uso exclusivo em estradas locais de acesso a propriedades lindeiras ou caminhos entre povoações contíguas',
  'O uso habitual ocorre por tempo extremamente reduzido, segundo avaliação técnica': 'o uso habitual por tempo extremamente reduzido',
};
function factProse(line: string): string {
  const match = line.match(/^(.*?)\? (Sim|Não|Não verificado)\.$/);
  const subject = match && QUESTION_SUBJECTS[match[1]];
  if (!subject) return generatedProse(line);
  const verb = match[2] === 'Sim' ? 'A avaliação considera' : match[2] === 'Não' ? 'A avaliação não caracteriza' : 'Não foi possível determinar';
  return `${verb} ${subject}.`;
}
function editorialBasis(d: any, row: any): string[] {
  let text = String(d.technicalBasis || '');
  const professionalBasis = row.activities?.periculosidadeInterpretation?.professionalBasis;
  if (typeof professionalBasis === 'string' && professionalBasis.trim()) text = text.replace(professionalBasis, '\u0000PROFESSIONAL_BASIS\u0000');
  text = text
    .replace(/\nConclusão personalizada pelo profissional responsável[^\n]*?O resultado automático permanece disponível para comparação\./g, '')
    .replace(/^Posicionamento técnico próprio adotado pelo profissional\. A conclusão considera a exposição caracterizada\.\n?/, '')
    .replace(/^Fundamentação registrada: \u0000PROFESSIONAL_BASIS\u0000\n?/m, d.conclusionCustomized || d.status !== 'PROFESSIONAL_OPINION' ? '\u0000PROFESSIONAL_BASIS\u0000\n' : '')
    .replace('Prévia técnica ainda não adotada:', 'Fundamento técnico sujeito à revisão profissional:')
    .replace(/\nReferências de apoio e limites de aplicação:[\s\S]*$/, '');
  const activity = String(d.realActivity || '').trim();
  const conclusion = String(d.activityConclusion || '').trim();
  return [
    ...new Set(
      text
        .split(/\n+/)
        .map((line) => line.trim())
        .filter((line) => line && line !== conclusion && !(activity && line.startsWith('Atividade real: ' + activity)))
        .map((line) => (line === '\u0000PROFESSIONAL_BASIS\u0000' ? professionalBasis : factProse(line))),
    ),
  ];
}
function pendingNarrative(text: string): string | null {
  if (/^Vincular os cargos|^Vincular cargos/i.test(text)) return null;
  const known: Record<string, string> = {
    'Registrar uma fundamentação profissional válida, com pelo menos 30 caracteres.': 'A fundamentação profissional necessária ao posicionamento técnico ainda é insuficiente.',
    'Selecionar a atividade de periculosidade avaliada.': 'A atividade normativa correspondente às condições examinadas ainda não está suficientemente definida.',
    'Individualizar uma hipótese do Anexo II por avaliação.': 'A correspondência da atividade a uma hipótese específica do Anexo II ainda não está suficientemente definida.',
    'Distância no limite da zona controlada: confirmar o alcance efetivo antes de concluir.':
      'A distância situa-se no limite da zona controlada, mas o alcance efetivo ainda não está suficientemente caracterizado para concluir o enquadramento.',
    'Selecionar o tipo de exposição.': 'A frequência e a natureza da exposição ainda não estão suficientemente caracterizadas.',
    'Detalhar a fonte geradora.': 'A fonte geradora ainda não está suficientemente caracterizada.',
    'Descrever a atividade e as condições caracterizadas.': 'A atividade e as condições de exposição ainda não estão suficientemente caracterizadas.',
    'Descrever a atividade real.': 'A atividade efetivamente executada ainda não está suficientemente caracterizada.',
  };
  if (known[text]) return known[text];
  const question = text.replace(/^Confirmar[:\s]+/, '').replace(/\?$/, '');
  if (QUESTION_SUBJECTS[question]) return 'Não foi possível determinar ' + QUESTION_SUBJECTS[question] + '.';

  const verbs =
    /^(?:Confirmar no Enquadramento|Confirmar|Selecionar|Detalhar|Descrever|Esclarecer|Revisar|Vincular|Registrar|Informar no Enquadramento|Informar|Preencher|Individualizar|Apreciar|Verificar)[:\s]+/;
  if (verbs.test(text))
    return (
      'Permanece sem definição técnica suficiente: ' +
      text
        .replace(verbs, '')
        .replace(/[.!?]+$/, '')
        .replace(/\bselecionad([ao]s?)\b/g, 'examinad$1')
        .replace(/\bno Enquadramento\b/g, '')
        .replace(/condições válidas e compatíveis/g, 'a correspondência das condições')
        .replace(/condições válidas de/g, 'as condições de')
        .replace(/\buma atividade canônica\b/g, 'a correspondência da atividade à hipótese normativa')
        .replace(/\bpreencher\b/gi, 'caracterizar')
        .replace(/;?\s*sem inventar fatos\.?/g, '') +
      '.'
    );
  return generatedProse(text)
    .replace(/; revisar[^.]*sem inventar fatos\./g, '. A conclusão depende da reavaliação técnica das condições examinadas.')
    .replace(
      /Revisar a atividade, a fonte geradora e a fundamentação antes de reconhecer a periculosidade por posicionamento próprio\./g,
      'A conclusão depende da reavaliação técnica da atividade, da fonte geradora e da fundamentação.',
    );
}
export function periculosidadePresentation(d: any, row: any, jobs: PericulosidadeJob[]): PericulosidadePresentation {
  const customized = !!d.conclusionCustomized,
    professional = d.status === 'PROFESSIONAL_OPINION';
  const positive = ['ACTIVITY_CHARACTERIZED', 'FAVORABLE_REPORT'].includes(d.status),
    negative = d.status === 'ACTIVITY_NOT_CHARACTERIZED';
  const headline = customized
    ? 'Parecer técnico sobre periculosidade'
    : professional
      ? 'Periculosidade reconhecida por posicionamento técnico próprio'
      : positive
        ? 'Periculosidade caracterizada nas condições examinadas'
        : negative
          ? 'Periculosidade não caracterizada nas condições examinadas'
          : 'Conclusão de periculosidade pendente de avaliação';
  const basisParagraphs = editorialBasis(d, row);
  const additionalBasis = d.conditions?.basis;
  if (typeof additionalBasis === 'string' && additionalBasis.trim() && !basisParagraphs.some((line) => line.includes(additionalBasis))) basisParagraphs.push(additionalBasis);
  let body = String(d.activityConclusion || (!positive ? d.conclusion : '') || 'Os elementos disponíveis não permitem emitir conclusão técnica sobre a periculosidade.');
  if (!customized) body = body.trim();
  const professionalBasis = row.activities?.periculosidadeInterpretation?.professionalBasis;
  if (professional && !customized && typeof professionalBasis === 'string' && professionalBasis.trim()) body = professionalBasis;
  if (!customized && !professional) {
    body = generatedProse(body)
      .replace(/  +/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  const paragraphs: string[] = [];
  const activity = periculosidadeActivityPresentation(String(d.realActivity || '').trim());
  if (activity && !customized && !body.includes(activity)) paragraphs.push(activity);
  if (body) paragraphs.push(body);
  if (!customized && !professional) {
    const unresolved: string[] = [];
    for (const text of d.pending || []) {
      const value = pendingNarrative(text);
      if (value?.startsWith('Permanece sem definição técnica suficiente: ')) unresolved.push(value.slice('Permanece sem definição técnica suficiente: '.length).replace(/\.$/, ''));
      else if (value && !paragraphs.some((p) => p.includes(value))) paragraphs.push(value);
    }
    if (unresolved.length) paragraphs.push('A conclusão depende da caracterização dos seguintes elementos: ' + [...new Set(unresolved)].join('; ') + '.');
  }
  const outcome = customized
    ? 'A conclusão técnica acima restringe-se às condições e à fundamentação deste parecer.'
    : professional
      ? 'O reconhecimento da periculosidade expressa o posicionamento técnico fundamentado nesta avaliação e não implica concessão automática de adicional.'
      : positive
        ? 'Conclui-se pela caracterização da periculosidade nas condições examinadas, conforme a hipótese normativa e os fundamentos expostos nesta avaliação.'
        : negative
          ? 'Conclui-se pela não caracterização da periculosidade nas condições examinadas, pelas hipóteses e critérios fundamentados nesta avaliação.'
          : 'Os elementos disponíveis ainda não permitem firmar conclusão definitiva sobre a periculosidade. Permanecem as limitações técnicas expostas na fundamentação.';
  const outcomeIntroduction = outcome + ' A conclusão abrange os seguintes cargos:';
  const covered = periculosidadeCoveredJobs(jobs, row);
  const references = d.professionalReferences;
  const complementarySources: PericulosidadeSource[] = (references?.references || []).map((source: any) => ({ label: source.title + (source.scope ? ' — ' + source.scope : ''), url: source.url }));
  if (references?.note?.url) complementarySources.push({ label: references.note.label || 'Síntese técnica e referências complementares', url: references.note.url });
  return {
    status: d.status,
    headline,
    paragraphs: [...new Set(paragraphs)],
    outcomeIntroduction,
    finalIntroduction: covered.length ? outcomeIntroduction : PERICULOSIDADE_NO_JOBS,
    jobs: covered,
    basisParagraphs: basisParagraphs.filter((line) => !paragraphs.some((paragraph) => paragraph.includes(line))),
    sources: periculosidadeLegalSources(d.category),
    complementaryParagraphs: complementarySources.length
      ? ['Referências de apoio ao debate e a mecanismos específicos. Não comprovam os fatos desta avaliação, não equivalem a norma ou consenso sobre adicional e não afastam exclusões normativas.']
      : [],
    complementarySources,
  };
}
