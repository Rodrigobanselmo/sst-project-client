import { annex13DeclarationReviewed } from './annex13-declaration';
import { scenarioActivityChoice } from './biological-optional-references';
import { nr15ChemicalReview } from './risk-insalubrity';
import { sameActivityChoice } from 'components/organisms/modals/ModalAddActivity/components/ActivityForm/activity-presentation';

/** Presents persisted catalogue/selection facts; never infers exposure, neutralization or a professional conclusion. */
export function annex13ConclusionPresentation(risk: any, row: any) {
  const review = nr15ChemicalReview(risk);
  const zeroExposure = review?.status === 'ZERO_EXPOSURE';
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
      'A identidade ou o grau do agente mudou após a revisão do catálogo. Confira os critérios antes de concluir.',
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
        'Há referência sem correspondência atual ou com grau divergente no catálogo. Revise a seleção antes de concluir.',
      );
  }
  if (!realActivity)
    reasons.push(
      'A atividade real ainda não foi informada. Descreva o trabalho executado na etapa Atividade real.',
    );
  if (!selected.length)
    reasons.push(
      'Nenhuma atividade de insalubridade foi adicionada à seleção. Conclua a etapa Enquadramento.',
    );
  if (!review)
    reasons.push(
      'Os critérios deste agente precisam ser conferidos no cadastro antes de concluir a avaliação.',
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
      !['REVIEW_REQUIRED', 'IDENTITY_REVIEW'].includes(review.status)
    )
      reasons.push(
        zeroExposure
          ? 'Falta comprovar a hermetização do processo ou operação e a proteção efetiva do trabalhador, de modo a impedir qualquer exposição ou contato por qualquer via. A descrição do circuito fechado, por si só, não comprova essas condições. Este regime não exige percentual de insalubridade.'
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
      'Há referência selecionada sem grau percentual confirmado. Confira a operação e os critérios do agente; não foi presumido um percentual.',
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
  const pending = reasons.length > 0;
  return {
    pending,
    headline: pending
      ? 'Conclusão de insalubridade pendente de revisão.'
      : (declarationReviewed
          ? 'Avaliação concluída pela caracterização técnica declarada'
          : 'Enquadramento de referência selecionado') +
        (degreeLabels.length === 1 ? ` — grau ${degreeLabels[0]}.` : '.'),
    realActivity,
    references,
    reasons: [...new Set(reasons)],
    declarationReviewed,
    declaration: value?.annex13Declaration,
    condition: declarationReviewed
      ? 'A identificação do agente neste cenário foi definida pela caracterização técnica declarada e revisada. O cadastro coletivo do agente permanece preservado.'
      : review?.condition || '',
    note: 'A referência selecionada não comprova, por si só, a exposição ou a eficácia dos controles. A conclusão técnica depende das condições e evidências avaliadas para esta atividade.',
  };
}
