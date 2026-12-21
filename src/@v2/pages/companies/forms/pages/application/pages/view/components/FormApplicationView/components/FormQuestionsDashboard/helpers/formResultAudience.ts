import { FormQuestionWithAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-question-with-answers-browse.model';
import { FormQuestionGroupWithAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-question-group-with-answers-browse.model';
import { FormQuestionsAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-questions-answers-browse.model';
import type { OrganizationalGroup } from './organizationalGrouping';

/** OR between structural nodes, AND with identification answers; null means unrestricted. */
export function resolveFormResultAudience(
  groups: OrganizationalGroup[],
  selectedIds: string[],
  answerIds: Set<string> | null,
): Set<string> | null {
  if (!selectedIds.length) return answerIds;
  const selected = new Set(selectedIds);
  const structuralIds = new Set(
    groups
      .filter((group) => selected.has(group.id))
      .flatMap((group) => [...group.participantIds]),
  );
  return answerIds === null
    ? structuralIds
    : new Set([...structuralIds].filter((id) => answerIds.has(id)));
}

/** Keep server privacy context and only reduce the authorized answer universe. */
export function scopeFormResultAnswers(
  source: FormQuestionsAnswersBrowseModel | null | undefined,
  ids: Set<string> | null,
) {
  if (!source || ids === null) return source;
  return new FormQuestionsAnswersBrowseModel({
    ...source,
    // A filtered population is not the original group's employee universe.
    // Unknown denominators remain protected by the existing privacy policy.
    privacyContext: source.privacyContext
      ? { ...source.privacyContext, populationByGroupId: {} }
      : undefined,
    results: source.results.map(
      (group) =>
        new FormQuestionGroupWithAnswersBrowseModel({
          ...group,
          questions: group.questions.map(
            (question) =>
              new FormQuestionWithAnswersBrowseModel({
                ...question,
                options: [...question.options],
                answers: question.answers.filter((answer) =>
                  ids.has(answer.participantsAnswersId),
                ),
              }),
          ),
        }),
    ),
    participantStructures: source.participantStructures.filter((structure) =>
      ids.has(structure.participantsAnswersId),
    ),
  });
}
