import assert from 'node:assert/strict';
import { filterIndicatorAnswers, indicatorAnswerPrivacyMessage } from './filterIndicatorAnswers';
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

const five = answers.slice(0, 5);
assert.match(indicatorAnswerPrivacyMessage(five, new Set(['a', 'b']), valid) ?? '', /menos de 3 respondentes/);
assert.match(indicatorAnswerPrivacyMessage(five, new Set(['c', 'd', 'e']), valid) ?? '', /comparação com o total/);
assert.equal(indicatorAnswerPrivacyMessage(answers, new Set(['a', 'b', 'c']), valid), undefined);
assert.equal(indicatorAnswerPrivacyMessage([], null, valid), undefined);
assert.equal(indicatorAnswerPrivacyMessage([answer('a', 'invalid')], null, valid), undefined);

import { questionPrivacyMessage } from './filterIndicatorAnswers';
const protectedContext = {identityProtected:true,campaignPopulation:3,populationByGroupId:{sector:3}};
assert.equal(filterIndicatorAnswers(answers.slice(0,3),null,valid,{kind:'question',context:protectedContext}).length,0);
assert.match(questionPrivacyMessage(answers.slice(0,3),null,valid,protectedContext) ?? '',/unanimidade/);
assert.equal(filterIndicatorAnswers(answers.slice(0,3),null,valid,{kind:'indicator',context:protectedContext}).length,3);
assert.equal(filterIndicatorAnswers(answers.slice(0,1),null,valid,{kind:'indicator',context:protectedContext}).length,1);
assert.equal(filterIndicatorAnswers(answers.slice(0,1),null,valid,{kind:'indicator',context:{...protectedContext,campaignPopulation:1}}).length,0);
console.log('Strict question and flexible aggregate regression checks passed');

const mixedAnonymousAnswers=[['a','x'],['b','y'],['c','x'],['d','y'],['e','y']].map(([id,option])=>({participantsAnswersId:id,selectedOptionsIds:[option]} as FormAnswerBrowseModel));
const mixedContext={identityProtected:true,campaignPopulation:5,populationByGroupId:{commercial:2,logistics:3}};
for (const [groupId,ids,count] of [['commercial',['a','b'],2],['logistics',['c','d','e'],3]] as const) {
  const selected=new Set<string>(ids);
  assert.equal(filterIndicatorAnswers(mixedAnonymousAnswers,selected,new Set(['x','y']),{kind:'question',context:mixedContext,groupId}).length,count);
  assert.equal(questionPrivacyMessage(mixedAnonymousAnswers,selected,new Set(['x','y']),mixedContext,groupId),undefined);
}
console.log('Anonymous mixed groups with two and three respondents are visible');
