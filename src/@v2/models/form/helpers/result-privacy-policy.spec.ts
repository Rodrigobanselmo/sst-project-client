import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resultPrivacyDecision } from './result-privacy-policy';
test('protected risk uses population while questions keep distinct-answer safeguards',()=>{
 for(const employees of [2,8]) assert.equal(resultPrivacyDecision({kind:'risk',identityProtected:true,employees,respondents:1,riskMinimum:3}).protected,false);
 for(const employees of [0,1,undefined,NaN]) assert.equal(resultPrivacyDecision({kind:'risk',identityProtected:true,employees,respondents:1}).protected,true);
 assert.equal(resultPrivacyDecision({kind:'risk',identityProtected:true,employees:2,respondents:0}).protected,true);
 assert.equal(resultPrivacyDecision({kind:'risk',identityProtected:false,employees:2,respondents:1,riskMinimum:3}).protected,true);
 assert.equal(resultPrivacyDecision({kind:'question',identityProtected:true,employees:2,respondents:1}).protected,true);
 assert.equal(resultPrivacyDecision({kind:'question',identityProtected:true,employees:2,respondents:2,unanimous:true}).protected,true);
});
