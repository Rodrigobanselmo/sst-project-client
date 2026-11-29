import { resultPrivacyDecision, isQuestionComplementProtected, type ResultPrivacyContext } from '@v2/models/form/helpers/result-privacy-policy';
import type { FormAnswerBrowseModel } from '@v2/models/form/models/form-questions-answers/form-answer-browse.model';

export const PARTIAL_RESULTS_MINIMUM = 3;

export function filterIndicatorAnswers(
  answers: FormAnswerBrowseModel[],
  participantIds?: Set<string> | null,
  validOptionIds?: Set<string>,
  privacy?: { kind: 'question' | 'indicator'; context: ResultPrivacyContext; groupId?: string; },
): FormAnswerBrowseModel[] {
  const selected = participantIds
    ? answers.filter((answer) => participantIds.has(answer.participantsAnswersId))
    : answers;
  if (!validOptionIds) return selected;

  const respondents = (items: FormAnswerBrowseModel[]) =>
    new Set(
      items
        .filter((answer) =>
          answer.selectedOptionsIds.some((id) => validOptionIds.has(id)),
        )
        .map((answer) => answer.participantsAnswersId),
    ).size;

  const count = respondents(selected);
  if (privacy) {
    const ids = new Set(selected.filter(a => a.selectedOptionsIds.some(id => validOptionIds.has(id))).map(a => a.participantsAnswersId));
    const validAnswers = selected.filter(a => ids.has(a.participantsAnswersId));
    const unanimous = [...validOptionIds].some(id => ids.size > 0 && [...ids].every(pid => validAnswers.some(a => a.participantsAnswersId === pid && a.selectedOptionsIds.includes(id))));
    const outsideCount = participantIds ? respondents(answers) - count : 0;
    const decision = resultPrivacyDecision({kind: privacy.kind, respondents: count,
      employees: privacy.groupId && privacy.groupId !== 'all' ? privacy.context.populationByGroupId[privacy.groupId] : privacy.context.campaignPopulation,
      identityProtected: privacy.context.identityProtected, unanimous,
      complementary: isQuestionComplementProtected({answers, selectedIds: participantIds, validOptionIds, identityProtected: privacy.context.identityProtected})});
    return decision.protected ? [] : validAnswers;
  }

  const outside = participantIds ? respondents(answers) - count : 0;
  return count >= PARTIAL_RESULTS_MINIMUM &&
    (outside === 0 || outside >= PARTIAL_RESULTS_MINIMUM)
    ? selected.filter((answer) =>
        answer.selectedOptionsIds.some((id) => validOptionIds.has(id)),
      )
    : [];
}

/** Explain suppression without confusing protected answers with an empty result. */
export function indicatorAnswerPrivacyMessage(
  answers: FormAnswerBrowseModel[],
  participantIds: Set<string> | null | undefined,
  validOptionIds: Set<string>,
): string | undefined {
  const valid = answers.filter((answer) =>
    answer.selectedOptionsIds.some((id) => validOptionIds.has(id)),
  );
  const selected = participantIds
    ? valid.filter((answer) => participantIds.has(answer.participantsAnswersId))
    : valid;
  const count = new Set(selected.map((answer) => answer.participantsAnswersId)).size;
  if (count === 0 || filterIndicatorAnswers(answers, participantIds, validOptionIds).length > 0) return undefined;
  return count < PARTIAL_RESULTS_MINIMUM
    ? 'Para preservar o anonimato, resultados com menos de 3 respondentes não são exibidos.'
    : 'Resultado protegido por anonimato: sua comparação com o total permitiria deduzir as respostas de um grupo com menos de 3 respondentes.';
}

export function questionPrivacyMessage(answers: FormAnswerBrowseModel[], ids: Set<string> | null | undefined, options: Set<string>, context: ResultPrivacyContext, groupId?: string): string | undefined {
  const valid = answers.filter(a => a.selectedOptionsIds.some(id => options.has(id)));
  const selected = ids ? valid.filter(a => ids.has(a.participantsAnswersId)) : valid;
  const respondents = new Set(selected.map(a => a.participantsAnswersId));
  const outside = new Set(valid.map(a => a.participantsAnswersId)).size - respondents.size;
  return resultPrivacyDecision({kind: 'question', respondents: respondents.size,
    employees: groupId && groupId !== 'all' ? context.populationByGroupId[groupId] : context.campaignPopulation,
    identityProtected: context.identityProtected,
    unanimous: [...options].some(id => respondents.size > 0 && [...respondents].every(pid => selected.some(a => a.participantsAnswersId === pid && a.selectedOptionsIds.includes(id)))),
    complementary: isQuestionComplementProtected({answers, selectedIds: ids, validOptionIds: options, identityProtected: context.identityProtected})}).message;
}
