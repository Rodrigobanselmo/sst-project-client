import type { FormIndicatorHierarchy } from '@v2/models/form/form-indicator-hierarchy';
import { dateUtils } from '@v2/utils/date-utils';
import { FormQuestionGroupReadModel } from '../shared/form-question-group-read.model';
import { FormApplicationStatusEnum } from '../../enums/form-status.enum';
import { getPathname } from '@v2/hooks/useAppRouter';
import { PageRoutes } from '@v2/constants/pages/routes';
import { FormApplicationScopeTypeEnum } from '../../enums/form-application-scope-type.enum';
import { FormTypeEnum } from '../../enums/form-type.enum';
import { resolveClientFormReminderLimit } from '../../helpers/resolve-form-reminder-limit';

export type IFormApplicationReadModel = {
  id: string;
  name: string;
  companyId: string;
  description: string | undefined;
  participationGoal?: number;
  estimatedParticipants?: number;
  createdAt: Date;
  status: FormApplicationStatusEnum;
  updatedAt: Date;
  startedAt: Date | null;
  endedAt: Date | null;
  form: {
    id: string;
    name: string;
    type: FormTypeEnum;
    indicatorHierarchy?: FormIndicatorHierarchy;
  };
  isShareableLink: boolean;
  isCycle?: boolean;
  isAnonymous: boolean;
  scopeType: FormApplicationScopeTypeEnum;
  companyGroupId: number | null;
  participants: {
    hierarchies: { id: string; name: string }[];
    workspaces: { id: string; name: string }[];
    companies: { id: string; name: string }[];
  };
  totalParticipants: number;
  totalAnswers: number;
  respondedParticipantsCount?: number;
  averageTimeSpent: number | null;
  bannerIntroText?: string | null;
  bannerWhyText?: string | null;
  bannerContactText?: string | null;
  reminderCount?: number;
  additionalReminderLimit?: number;
  reminderLimit?: number;
  questionIdentifierGroup: FormQuestionGroupReadModel;
};

export class FormApplicationReadModel {
  id: string;
  companyId: string;
  name: string;
  description: string | undefined;
  participationGoal?: number;
  estimatedParticipants?: number;
  createdAt: Date;
  status: FormApplicationStatusEnum;
  updatedAt: Date;
  startedAt: Date | null;
  endedAt: Date | null;
  form: {
    id: string;
    name: string;
    type: FormTypeEnum;
    indicatorHierarchy?: FormIndicatorHierarchy;
  };
  isShareableLink: boolean;
  isCycle?: boolean;
  isAnonymous: boolean;
  totalParticipants: number;
  totalAnswers: number;
  respondedParticipantsCount: number;
  averageTimeSpent: number | null;
  bannerIntroText: string | null;
  bannerWhyText: string | null;
  bannerContactText: string | null;
  reminderCount: number;
  additionalReminderLimit: number;
  reminderLimit: number;
  scopeType: FormApplicationScopeTypeEnum;
  companyGroupId: number | null;
  participants: {
    hierarchies: { id: string; name: string }[];
    workspaces: { id: string; name: string }[];
    companies: { id: string; name: string }[];
  };
  questionIdentifierGroup: FormQuestionGroupReadModel;

  constructor(params: IFormApplicationReadModel) {
    this.isCycle = params.isCycle;
    this.id = params.id;
    this.companyId = params.companyId;
    this.name = params.name;
    this.description = params.description;
    this.participationGoal = params.participationGoal;
    this.estimatedParticipants = params.estimatedParticipants;
    this.createdAt = params.createdAt;
    this.status = params.status;
    this.updatedAt = params.updatedAt;
    this.startedAt = params.startedAt;
    this.endedAt = params.endedAt;
    this.form = params.form;
    this.participants = {
      hierarchies: params.participants.hierarchies ?? [],
      workspaces: params.participants.workspaces ?? [],
      companies: params.participants.companies ?? [],
    };
    this.scopeType =
      params.scopeType ?? FormApplicationScopeTypeEnum.COMPANY_WORKSPACES;
    this.companyGroupId = params.companyGroupId ?? null;
    this.isShareableLink = params.isShareableLink;
    this.isAnonymous = params.isAnonymous;
    this.totalParticipants = params.totalParticipants;
    this.totalAnswers = params.totalAnswers;
    this.respondedParticipantsCount =
      params.respondedParticipantsCount ?? params.totalAnswers;
    this.averageTimeSpent = params.averageTimeSpent;
    this.bannerIntroText = params.bannerIntroText ?? null;
    this.bannerWhyText = params.bannerWhyText ?? null;
    this.bannerContactText = params.bannerContactText ?? null;
    this.reminderCount = params.reminderCount ?? 0;
    this.additionalReminderLimit = params.additionalReminderLimit ?? 0;
    this.reminderLimit = resolveClientFormReminderLimit({
      reminderLimit: params.reminderLimit,
      additionalReminderLimit: params.additionalReminderLimit,
    });
    this.questionIdentifierGroup = new FormQuestionGroupReadModel(
      params.questionIdentifierGroup,
    );
  }

  get formatCreatedAt() {
    return dateUtils(this.createdAt).format('DD/MM/YYYY');
  }

  get formatUpdatedAt() {
    return dateUtils(this.updatedAt).format('DD/MM/YYYY');
  }

  get formatStartedAt() {
    return this.startedAt
      ? dateUtils(this.startedAt).format('DD/MM/YYYY')
      : null;
  }

  get formatEndedAt() {
    return this.endedAt ? dateUtils(this.endedAt).format('DD/MM/YYYY') : null;
  }

  get isTesting() {
    return this.status === FormApplicationStatusEnum.TESTING;
  }

  publicUrl(params: { isLoggedIn?: boolean } = {}) {
    // If not shareable and not testing, user must login first
    if (!this.isShareableLink && !this.isTesting) {
      return getPathname(
        params.isLoggedIn
          ? PageRoutes.FORMS.PUBLIC_FORM_ANSWER.NORMAL
          : PageRoutes.FORMS.PUBLIC_FORM_ANSWER.LOGIN,
        {
          pathParams: { id: this.id },
        },
      );
    }

    return getPathname(
      this.isTesting
        ? PageRoutes.FORMS.PUBLIC_FORM_ANSWER.TESTING
        : PageRoutes.FORMS.PUBLIC_FORM_ANSWER.NORMAL,
      {
        pathParams: { id: this.id },
      },
    );
  }
}
