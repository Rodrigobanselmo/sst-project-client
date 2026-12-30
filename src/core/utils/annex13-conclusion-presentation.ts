import { coalPermanenceAssessment, coalPermanenceBasis } from './coal-permanence';
import { zeroExposureEvidenceValidated } from './zero-exposure-hold';
import { annex13ScenarioParts, annex13ControlsNarrative } from './annex13-scenario-narrative';
import { resolveDisplayedOccupationalRisk } from './helpers/matriz';
import { annex13ExposureNarrative } from './annex13-exposure-narrative';
import { annex13DeclarationReviewed } from './annex13-declaration';
import { scenarioActivityChoice } from './biological-optional-references';
import { nr15ChemicalReview } from './risk-insalubrity';
import { sameActivityChoice } from 'components/organisms/modals/ModalAddActivity/components/ActivityForm/activity-presentation';

/** Keep the adopted activity verbatim and cite the selected normative operation without classifying substances. */
function annex13Narrative(
  realActivity: string,
  references: any[],
  degree: string | undefined,
  pending: boolean,
  exposureNarrative: string,
  controlsNarrative: string,
  notCharacterized = false,
  conclusionOverride?: string,
) {
  const activities = [
    ...new Set<string>(
      references
        .map((a) => a.subActivity || a.description || '')
        .filter(Boolean),
    ),
  ];
  const scenario = realActivity
    ? `O cenário avaliado: ${realActivity}${/[.!?]$/.test(realActivity) ? '' : '.'} `
    : '';
  if (!activities.length)
    return {
      explanation: `${scenario}A conclusão depende da definição da atividade normativa correspondente ao cenário avaliado.`,
      quotationRanges: [] as { offset: number; length: number }[],
    };
  const prefix = pending
    ? `${scenario}A avaliação considera ${activities.length === 1 ? 'a hipótese de atividade em exame' : 'as hipóteses de atividades em exame'} no Anexo 13 da NR-15: `
    : `${scenario}Corresponde ${activities.length === 1 ? 'à atividade prevista' : 'às atividades previstas'} no Anexo 13 da NR-15: `;
  let cursor = prefix.length;
  const quotationRanges = activities.map((text) => {
    const range = { offset: cursor, length: text.length + 2 };
    cursor += range.length + 2;
    return range;
  });
  const quotes = activities.map((text) => `“${text}”`).join('; ');
  const citation = `${quotes}${/[.!?]”$/.test(quotes) ? '' : '.'}`;
  const ending = !pending && conclusionOverride ? conclusionOverride : pending
    ? 'A conclusão depende do esclarecimento das condições indicadas abaixo.'
    : notCharacterized
    ? 'A frequência caracterizada não atende ao requisito de permanência pelo critério aplicado, não se caracterizando a insalubridade por essa hipótese.'
    : `A correspondência entre a operação examinada e ${activities.length === 1 ? 'essa hipótese normativa' : 'essas hipóteses normativas'}, consideradas ${controlsNarrative ? 'as condições de exposição e as medidas de controle avaliadas' : 'as condições de exposição caracterizadas'}, fundamenta o enquadramento${degree ? ` em grau ${degree}` : ''}.`;
  return { explanation: `${prefix}${citation} ${exposureNarrative}${controlsNarrative ? ` ${controlsNarrative}` : ''} ${ending}`, quotationRanges };
}

/** Presents persisted catalogue/selection facts; never infers exposure, neutralization or a professional conclusion. */
export function annex13ConclusionPresentation(risk: any, row: any) {
  const review = nr15ChemicalReview(risk);
  const zeroExposure = review?.status === 'ZERO_EXPOSURE';
  const evidenceValidated = zeroExposureEvidenceValidated(risk,row);
  const value = row?.activities;
  const realActivity =
    typeof value?.realActivity === 'string' ? value.realActivity.trim() : '';
  const declarationReviewed = annex13DeclarationReviewed(risk, value);
  const selected = (value?.activities || []).filter(
    (a: any) => a.activityType === 'INSALUBRIDADE',
  );
  const catalogueChoices = (risk.activities || []).flatMap((a: any) =>
    a.subActivities?.length
      ? a.subActivities.map((sub: any) =>
          scenarioActivityChoice(a, sub.description),
        )
      : [scenarioActivityChoice(a)],
  );
  const references = selected.map((selection: any) => {
    const catalogue = catalogueChoices.find((a: any) =>
      sameActivityChoice(a, selection),
    );
    return {
      ...catalogue,
      ...selection,
      grauInsalubridade:
        selection.grauInsalubridade || catalogue?.grauInsalubridade,
    };
  });
  const reasons: string[] = [];
  if (
    review &&
    ((review.identity.cas || '').trim() !== (risk.cas || '').trim() ||
      review.referenceDegree !== (risk.grauInsalubridade || null))
  )
    reasons.push(
      'Há divergência na identidade ou no grau de referência do agente, que exige revisão técnica antes da conclusão.',
    );
  for (const selection of selected) {
    const catalogue = catalogueChoices.find((a: any) =>
      sameActivityChoice(a, selection),
    );
    if (
      !catalogue ||
      (catalogue.grauInsalubridade &&
        selection.grauInsalubridade &&
        catalogue.grauInsalubridade !== selection.grauInsalubridade)
    )
      reasons.push(
        'Há divergência entre a hipótese normativa em exame e a referência técnica vigente, impedindo a confirmação do enquadramento.',
      );
  }
  if (!realActivity)
    reasons.push(
      'A descrição do trabalho executado é insuficiente para caracterizar a atividade examinada.',
    );
  if (!selected.length)
    reasons.push(
      'Não foi estabelecida a correspondência entre a atividade examinada e uma hipótese normativa de insalubridade.',
    );
  if (!review)
    reasons.push(
      'Os critérios técnicos e normativos aplicáveis ao agente precisam ser confirmados antes da conclusão.',
    );
  else if (
    [
      'REVIEW_REQUIRED',
      'IDENTITY_REVIEW',
      'NO_SPECIFIC_ENTRY',
      'ZERO_EXPOSURE',
      'LISTED_NO_DEGREE',
    ].includes(review.status)
  ) {
    if (
      !declarationReviewed ||
      (!['REVIEW_REQUIRED', 'IDENTITY_REVIEW'].includes(review.status) && !(zeroExposure && evidenceValidated))
    )
      reasons.push(
        zeroExposure
          ? 'Permanecem pendentes as evidências de integridade das vedações, estanqueidade do processo e proteção contra contato por qualquer via.'
          : review.condition,
      );
  }
  if (
    !zeroExposure &&
    references.some(
      (a: any) => !['MIN', 'MED', 'MAX'].includes(a.grauInsalubridade),
    )
  ) {
    reasons.push(
      'O grau de insalubridade aplicável à hipótese normativa em exame ainda não foi confirmado; a definição depende da análise da operação e dos critérios do agente.',
    );
  }
  const degrees = [
    ...new Set(
      references
        .map((a: any) => a.grauInsalubridade)
        .filter((g: string) => ['MIN', 'MED', 'MAX'].includes(g)),
    ),
  ];
  const degreeLabels = degrees.map(
    (degree) =>
      ({ MIN: 'mínimo (10%)', MED: 'médio (20%)', MAX: 'máximo (40%)' })[
        degree as string
      ],
  );
  const classification = resolveDisplayedOccupationalRisk({ ...row, severity: risk.severity ?? row?.evaluatedSeverity })?.label;
  const coal = coalPermanenceAssessment(value, row?.exposure, risk);
  // The technical limitation already belongs to the narrative; do not repeat
  // the operational validation message in the professional conclusion.
  const coalLimitationInNarrative = coal?.state === 'PENDING' && coal.narrative !== coal.message;
  if (coal?.state === 'PENDING' && !coalLimitationInNarrative) reasons.push(coal.message);
  const notCharacterized = coal?.state === 'NOT_CHARACTERIZED';
  const exposureNarrative = annex13ExposureNarrative(row?.exposure, classification, coal?.narrative);
  const scenarioParts = annex13ScenarioParts(realActivity);
  const controlsNarrative = annex13ControlsNarrative(row, scenarioParts.controls);
  const pending = reasons.length > 0 || coalLimitationInNarrative;
  if (zeroExposure && evidenceValidated) {
    const evidence = value.annex13Declaration.zeroExposureEvidence;
    const date = (iso: string) => iso.slice(0,10).split('-').reverse().join('/');
    const names: Record<string,string> = {VEDACAO:'Integridade das vedações',ESTANQUEIDADE:'Estanqueidade',PROTECAO:'Proteção contra contato por qualquer via'};
    reasons.push(`Comprovação técnica validada em ${date(value.zeroExposureReviewAudit.validatedAt)}, com revalidação até ${date(evidence.validUntil)}.`);
    for (const item of evidence.records) reasons.push(`${names[item.kind]} — ${item.reference}, verificação em ${date(item.observedOn)}: ${item.findings}`);
    if (value.annex13Declaration.statement.trim()) reasons.push(value.annex13Declaration.statement.trim());
  }
  // Keep adopted limitations beside the pending reasons, never inside the task.
  if (pending && declarationReviewed && value.annex13Declaration.statement.trim())
    reasons.push(value.annex13Declaration.statement.trim());
  const narrative = annex13Narrative(
    scenarioParts.activity,
    references,
    degreeLabels.length === 1 ? degreeLabels[0] : undefined,
    pending,
    exposureNarrative,
    controlsNarrative,
    notCharacterized,
    coal && 'conclusion' in coal ? coal.conclusion : undefined,
  );
  if (coalLimitationInNarrative)
    narrative.explanation = narrative.explanation.replace(/ A conclusão depende do esclarecimento das condições indicadas abaixo\.$/, '');
  return {
    pending,
    coalBasis: coal ? coalPermanenceBasis(value) : null,
    characterized: !pending && !zeroExposure && !notCharacterized && degreeLabels.length === 1,
    zeroExposure,
    headline: zeroExposure
      ? evidenceValidated && !pending ? 'Regime de nenhuma exposição — atendimento demonstrado.' : 'Regime de nenhuma exposição — atendimento não demonstrado.'
      : pending
      ? 'Conclusão de insalubridade pendente de revisão profissional.'
      : notCharacterized
        ? value.annex13Declaration?.coalPermanence?.mode === 'PROFESSIONAL' ? 'Não caracterizada a insalubridade pelo posicionamento técnico fundamentado.' : 'Não caracterizada a insalubridade por não atendimento ao requisito de permanência.'
      : degreeLabels.length === 1
        ? `Caracterizada a insalubridade em grau ${degreeLabels[0]}.`
        : 'Conclusão de insalubridade pendente de revisão profissional — grau a definir.',
    explanation: zeroExposure
      ? `${realActivity ? `${realActivity}${/[.!?]$/.test(realActivity) ? '' : '.'} ` : ''}O Anexo 13 da NR-15 exige a hermetização do processo ou operação pelos melhores métodos praticáveis de engenharia e a proteção adequada do trabalhador, impedindo exposição ou contato com o carcinogênico por qualquer via. Este item não estabelece grau ou percentual de insalubridade. ${evidenceValidated && !pending ? 'As evidências técnicas examinadas demonstram o atendimento a essas exigências nas condições avaliadas. A comprovação deve ser revalidada em caso de alterações no cenário ou ao término da validade indicada na fundamentação.' : 'Os elementos disponíveis não demonstram o atendimento a essas exigências. A atividade deve permanecer interrompida até sua comprovação. A insuficiência de evidências não comprova, por si só, ausência de hermetização; quando esta não existe, a norma caracteriza situação de risco grave e iminente.'}`
      : narrative.explanation,
    quotationRanges: zeroExposure ? [] : narrative.quotationRanges,
    realActivity,
    references,
    reasons: [...new Set(reasons)],
    declarationReviewed,
    declaration: value?.annex13Declaration,
    condition: declarationReviewed
      ? 'A identidade do agente nas condições examinadas está fundamentada na caracterização técnica específica desta avaliação.'
      : review?.condition || '',
    note: 'A correspondência com a hipótese normativa não comprova, por si só, a exposição ou a eficácia dos controles. A conclusão técnica depende das condições e evidências avaliadas para esta atividade.',
  };
}
