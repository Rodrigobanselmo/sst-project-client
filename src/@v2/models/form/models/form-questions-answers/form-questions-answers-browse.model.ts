import type { ResultPrivacyContext } from '@v2/models/form/helpers/result-privacy-policy';
import { FormParticipantStructureBrowseModel } from './form-participant-structure-browse.model';
import { FormQuestionGroupWithAnswersBrowseModel } from './form-question-group-with-answers-browse.model';

export type IFormQuestionsAnswersBrowseModel = {
  privacyContext?: ResultPrivacyContext;
  allowPartialResults?: boolean;
  results: FormQuestionGroupWithAnswersBrowseModel[];
  participantStructures?: FormParticipantStructureBrowseModel[];
};

export class FormQuestionsAnswersBrowseModel {
  privacyContext?: ResultPrivacyContext;
  allowPartialResults: boolean;
  results: FormQuestionGroupWithAnswersBrowseModel[];
  participantStructures: FormParticipantStructureBrowseModel[];

  constructor(params: IFormQuestionsAnswersBrowseModel) {
    this.privacyContext = params.privacyContext;
    this.allowPartialResults = params.allowPartialResults === true;
    this.results = params.results
      .map((result) => new FormQuestionGroupWithAnswersBrowseModel(result))
      .sort((a, b) => a.order - b.order);
    this.participantStructures = (params.participantStructures ?? []).map(
      (structure) => new FormParticipantStructureBrowseModel(structure),
    );
  }
}
