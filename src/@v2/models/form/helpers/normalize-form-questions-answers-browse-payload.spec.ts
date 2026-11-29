import assert from 'node:assert/strict';
import { normalizeFormQuestionsAnswersBrowsePayload } from './normalize-form-questions-answers-browse-payload';
import { FormQuestionsAnswersBrowseModel } from '../models/form-questions-answers/form-questions-answers-browse.model';
const privacyContext={identityProtected:true,campaignPopulation:5,populationByGroupId:{commercial:2,logistics:3}};
const model=new FormQuestionsAnswersBrowseModel(normalizeFormQuestionsAnswersBrowsePayload({results:[],privacyContext}));
assert.deepEqual(model.privacyContext,privacyContext);
assert.equal(normalizeFormQuestionsAnswersBrowsePayload({results:[]}).privacyContext,undefined);
console.log('Privacy context survives API normalization and model construction');
