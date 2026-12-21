import { resultPrivacyDecision } from '@v2/models/form/helpers/result-privacy-policy';
import assert from 'node:assert/strict';
import { FormQuestionsAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-questions-answers-browse.model';
import { FormQuestionGroupWithAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-question-group-with-answers-browse.model';
import { FormQuestionWithAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-question-with-answers-browse.model';
import { FormQuestionTypeEnum } from '@v2/models/form/enums/form-question-type.enum';
import { HierarchyTypeEnum } from '@v2/models/security/enums/hierarchy-type.enum';
import { buildOrganizationalGroups } from './organizationalGrouping';
import {
  resolveFormResultAudience,
  scopeFormResultAnswers,
} from './formResultAudience';
import { buildRiskAnalysisViewContext } from './buildRiskAnalysisViewContext';
import { buildRiskNarrativeDiagnosticScope } from './buildRiskNarrativeDiagnosticScope';

const structures = ['a', 'b', 'c'].map((id, index) => ({
  participantsAnswersId: id,
  companyId: null,
  companyName: null,
  workspaceId: index < 2 ? 'w1' : 'w2',
  workspaceName: index < 2 ? 'Unidade A' : 'Unidade B',
  hierarchies: [
    {
      id: index < 2 ? 's1' : 's2',
      name: 'Operação',
      type: HierarchyTypeEnum.SECTOR,
    },
  ],
}));
const source = new FormQuestionsAnswersBrowseModel({
  privacyContext: {
    identityProtected: true,
    campaignPopulation: 3,
    populationByGroupId: { all: 3 },
  },
  allowPartialResults: false,
  participantStructures: structures,
  results: [
    new FormQuestionGroupWithAnswersBrowseModel({
      id: 'g',
      name: 'Identificação',
      order: 1,
      identifier: true,
      questions: [
        new FormQuestionWithAnswersBrowseModel({
          id: 'q',
          order: 1,
          required: true,
          details: { id: 'd', text: 'Turno', type: FormQuestionTypeEnum.RADIO },
          options: [
            { id: 'day', text: 'Dia', order: 1 },
            { id: 'night', text: 'Noite', order: 2 },
          ],
          answers: ['a', 'b', 'c'].map((id) => ({
            id,
            participantsAnswersId: id,
            selectedOptionsIds: [id === 'b' ? 'night' : 'day'],
          })),
        }),
      ],
    }),
  ],
});
const groups = buildOrganizationalGroups(structures);
const unitA = groups.find((group) => group.title === 'Unidade A')!;
const unitB = groups.find((group) => group.title === 'Unidade B')!;
assert.equal(resolveFormResultAudience(groups, [], null), null);
assert.deepEqual(
  [...resolveFormResultAudience(groups, [unitA.id, unitB.id], null)!].sort(),
  ['a', 'b', 'c'],
);
const audience = resolveFormResultAudience(
  groups,
  [unitA.id],
  new Set(['b', 'c']),
)!;
assert.deepEqual([...audience], ['b']);
assert.equal(resolveFormResultAudience(groups, ['missing'], null)!.size, 0);
const scoped = scopeFormResultAnswers(source, audience)!;
assert.equal(scoped.results[0].questions[0].answers.length, 1);
assert.equal(source.results[0].questions[0].answers.length, 3);
assert.equal(
  scoped.privacyContext?.identityProtected,
  source.privacyContext?.identityProtected,
);
assert.deepEqual(scoped.privacyContext?.populationByGroupId, {});
assert.deepEqual(source.privacyContext?.populationByGroupId, { all: 3 });
assert.equal(scoped.allowPartialResults, source.allowPartialResults);
assert.equal(
  resultPrivacyDecision({
    kind: 'indicator',
    respondents: 1,
    identityProtected: scoped.privacyContext!.identityProtected,
    employees:
      scoped.privacyContext!.populationByGroupId['__selected_population'],
  }).protected,
  true,
);
assert.equal(
  scopeFormResultAnswers(source, new Set())!.results[0].questions[0].answers
    .length,
  0,
);
const entityMap = {
  s1: { id: 's1', name: 'Operação', type: HierarchyTypeEnum.SECTOR },
  s2: { id: 's2', name: 'Operação', type: HierarchyTypeEnum.SECTOR },
};
const params = {
  formQuestionsAnswers: source,
  entityMap,
  selectedGroupingQuestionId: null,
  visibleParticipantGroups: [],
};
assert.equal(buildRiskAnalysisViewContext(params).allowedEntityIds, null);
assert.deepEqual(
  [
    ...buildRiskAnalysisViewContext({
      ...params,
      audienceSubmissionIds: [...audience],
    }).allowedEntityIds!,
  ],
  ['s1'],
);
assert.equal(
  buildRiskAnalysisViewContext({ ...params, audienceSubmissionIds: [] })
    .allowedEntityIds!.size,
  0,
);
const scope = buildRiskNarrativeDiagnosticScope({
  audienceSubmissionIds: [...audience],
  selectedGroupingQuestionId: null,
  visibleParticipantGroups: [],
  allowedEntityIds: new Set(['s1']),
});
assert.deepEqual(scope.allowedHierarchyIds, ['s1']);
assert.notEqual(scope.groupingQuestionId, null);
console.log(
  'PASS: público estrutural OR, respostas AND, vazio fechado, origem imutável e contexto de privacidade preservados.',
);

const extraEntityMap = {
  ...entityMap,
  s3: { id: 's3', name: 'Outro setor', type: HierarchyTypeEnum.SECTOR },
};
const structuralScope = {
  ...params,
  entityMap: extraEntityMap,
  selectedGroupingQuestionId: '__participant_workspace',
  visibleParticipantGroups: [unitA],
  hierarchyIdToWorkspaceName: new Map([
    ['s1', 'Unidade A'],
    ['s3', 'Unidade A'],
    ['s2', 'Unidade B'],
  ]),
};
assert.deepEqual(
  [
    ...buildRiskAnalysisViewContext({
      ...structuralScope,
      audienceSubmissionIds: [...audience],
    }).allowedEntityIds!,
  ],
  ['s1'],
);
assert.equal(
  buildRiskAnalysisViewContext({
    ...structuralScope,
    audienceSubmissionIds: [],
  }).allowedEntityIds!.size,
  0,
);
console.log('PASS: organizar a exibição nunca amplia o público selecionado.');
