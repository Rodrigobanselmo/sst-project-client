import type { FormIndicatorHierarchy } from '@v2/models/form/form-indicator-hierarchy';
import type { FormQuestionGroupReadModel } from '@v2/models/form/models/shared/form-question-group-read.model';
import type { FormQuestionsAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-questions-answers-browse.model';

/** Bridge IDs only after a complete, unambiguous match of the displayed structure. */
export function remapConsolidatedHierarchy(
  hierarchy: FormIndicatorHierarchy | undefined,
  reference: FormQuestionGroupReadModel[],
  results: FormQuestionsAnswersBrowseModel['results'],
): FormIndicatorHierarchy | undefined {
  if (!hierarchy) return undefined;
  const groups = new Map<string, string>();
  const questions = new Map<string, string>();
  const used = new Set<string>();
  const signature = (
    question:
      | FormQuestionGroupReadModel['questions'][number]
      | FormQuestionsAnswersBrowseModel['results'][number]['questions'][number],
  ) =>
    JSON.stringify({
      required: question.required,
      order: question.order,
      text: question.details.text,
      type: question.details.type,
      options: [...question.options]
        .sort((a, b) => a.order - b.order)
        .map(({ text, value, order }) => ({
          text,
          value: value ?? null,
          order,
        })),
    });
  for (const group of results.filter((item) => !item.identifier)) {
    const candidates = reference.filter(
      (item) => item.name === group.name && item.order === group.order,
    );
    if (candidates.length !== 1) return undefined;
    const source = candidates[0];
    if (
      groups.has(source.id) ||
      source.questions.length !== group.questions.length
    )
      return undefined;
    groups.set(source.id, group.id);
    for (const question of group.questions) {
      const matches = source.questions.filter(
        (item) => signature(item) === signature(question),
      );
      if (matches.length !== 1 || used.has(matches[0].id)) return undefined;
      used.add(matches[0].id);
      questions.set(matches[0].id, question.id);
    }
  }
  const blocks = [] as FormIndicatorHierarchy['blocks'];
  for (const block of hierarchy.blocks) {
    const groupId = groups.get(block.groupId);
    // Dimension-mode blocks can be logical scale IDs; section IDs are checked below.
    if (
      !groupId &&
      hierarchy.mode !== 'dimensions' &&
      !block.dimensions.some((dimension) => dimension.sectionId)
    )
      return undefined;
    const dimensions =
      [] as FormIndicatorHierarchy['blocks'][number]['dimensions'];
    for (const dimension of block.dimensions) {
      const sectionId = dimension.sectionId
        ? groups.get(dimension.sectionId)
        : undefined;
      if (dimension.sectionId && !sectionId) return undefined;
      const questionIds = dimension.questionIds?.map((id) => questions.get(id));
      if (questionIds?.some((id) => !id)) return undefined;
      dimensions.push({
        ...dimension,
        id:
          hierarchy.mode === 'dimensions'
            ? (groups.get(dimension.id) ?? dimension.id)
            : dimension.id,
        sectionId,
        questionIds: questionIds as string[] | undefined,
      });
    }
    blocks.push({ ...block, groupId: groupId ?? block.groupId, dimensions });
  }
  return { ...hierarchy, blocks };
}
