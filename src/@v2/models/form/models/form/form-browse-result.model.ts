import { dateUtils } from '@v2/utils/date-utils';
import { FormTypeEnum } from '../../enums/form-type.enum';

export type IFormBrowseResultModel = {
  id: string;
  name: string;
  description: string | undefined;
  companyId: string;
  type: FormTypeEnum;
  category?: string;
  anonymous: boolean;
  system: boolean;
  shareableLink: boolean;
  updatedAt: Date;
  createdAt: Date;
};

export class FormBrowseResultModel {
  id: string;
  name: string;
  description: string | undefined;
  companyId: string;
  type: FormTypeEnum;
  category?: string;
  system: boolean;
  shareableLink: boolean;
  anonymous: boolean;
  updatedAt: Date;
  createdAt: Date;

  constructor(params: IFormBrowseResultModel) {
    this.id = params.id;
    this.companyId = params.companyId;
    this.name = params.name;
    this.type = params.type;
    this.category = params.category;
    this.anonymous = params.anonymous;
    this.system = params.system;
    this.shareableLink = params.shareableLink;
    this.description = params.description;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
  }

  get formattedCreatedAt() {
    return dateUtils(this.createdAt).format('DD/MM/YYYY');
  }

  get formattedUpdatedAt() {
    return dateUtils(this.updatedAt).format('DD/MM/YYYY');
  }
}
