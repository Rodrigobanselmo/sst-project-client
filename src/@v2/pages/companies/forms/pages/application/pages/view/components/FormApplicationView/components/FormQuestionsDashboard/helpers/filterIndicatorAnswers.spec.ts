import assert from 'node:assert/strict';
import { filterIndicatorAnswers } from './filterIndicatorAnswers';
import type { FormAnswerBrowseModel } from '@v2/models/form/models/form-questions-answers/form-answer-browse.model';
const answer = (id: string, option = 'valid') => ({ participantsAnswersId: id, selectedOptionsIds: [option] }) as FormAnswerBrowseModel;
const valid = new Set(['valid']);
const answers = [answer('a'), answer('b'), answer('c'), answer('d'), answer('e'), answer('f')];
assert.equal(filterIndicatorAnswers(answers, new Set(['a', 'b']), valid).length, 0);
assert.equal(filterIndicatorAnswers(answers, new Set(['a', 'b', 'c']), valid).length, 3);
assert.equal(filterIndicatorAnswers([answer('a'), answer('a'), answer('b')], null, valid).length, 0);
assert.equal(filterIndicatorAnswers([answer('a'), answer('b'), answer('c', 'invalid')], null, valid).length, 0);
assert.equal(filterIndicatorAnswers([...answers, answer('invalid', 'unknown')], null, valid).length, 6);
assert.equal(filterIndicatorAnswers(answers, new Set(['a', 'b', 'c', 'd']), valid).length, 0);
console.log('Chart/indicator privacy regression checks passed');

import { buildFormChartsPdfDataset } from './buildFormChartsPdfDataset';
import { buildIndicatorsPdfDataset } from './buildIndicatorsPdfDataset';
import { FormQuestionTypeEnum } from '@v2/models/form/enums/form-question-type.enum';
import type { FormQuestionsAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-questions-answers-browse.model';
for (const count of [2, 3]) {
  const ids = answers.slice(0, count);
  const model = { results: [
    { id: 'identifier', name: 'Identificação', identifier: true, order: 0, questions: [{
      id: 'sector', details: { id: 'sector-details', text: 'Setor', type: FormQuestionTypeEnum.RADIO },
      options: [{ id: 'valid', text: 'Comercial', order: 0 }], answers: ids,
    }] },
    { id: 'general', name: 'Exigências', identifier: false, order: 1, questions: [{
      id: 'question', details: { id: 'details', text: 'Atenção', type: FormQuestionTypeEnum.RADIO },
      options: [{ id: 'valid', text: 'Sempre', value: 1, order: 0 }], answers: ids,
    }] },
  ], participantStructures: [] } as unknown as FormQuestionsAnswersBrowseModel;
  const params = { formQuestionsAnswers: model, selectedGroupingQuestionId: null,
    isShareableLink: true, partialResults: false, showOnlyGroupIndicators: false };
  const charts = buildFormChartsPdfDataset(params);
  const chart = charts.formGroups[0].questions[0].byParticipantGroup[0];
  assert.equal(chart.totalAnswers, count === 2 ? 0 : 3);
  const indicators = buildIndicatorsPdfDataset(params);
  assert.equal(indicators.formGroups[0].indicators[0].hasValidAnswers, count >= 3);
}
console.log('Completed campaign PDF regressions passed');
