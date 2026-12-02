import { FormParticipantsBrowseResultModel } from '@v2/models/form/models/form-participants/form-participants-browse-result.model';
import { HierarchyTypeEnum } from '@v2/models/security/enums/hierarchy-type.enum';
import { FormParticipantsOrderByEnum } from '@v2/services/forms/form-participants/browse-form-participants/service/browse-form-participants.types';
import { IOrderByParams } from '@v2/types/order-by-params.type';
import { ReactNode } from 'react';
import { FormParticipantsColumnsEnum } from './enums/form-participants-columns.enum';
import { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';

export type FormParticipantsResponseFilterValue =
  | 'all'
  | 'responded'
  | 'not_responded';

export interface IFormParticipantsFilterProps {
  search?: string;
  hierarchies?: {
    id: string;
    name: string;
    type?: HierarchyTypeEnum;
  }[];
  workspaces?: {
    id: string;
    name: string;
  }[];
  responseFilter?: FormParticipantsResponseFilterValue | null;
  page?: number;
  limit?: number;
  orderBy?: IOrderByParams<FormParticipantsOrderByEnum>[];
}

export interface IFormParticipantsTableTableProps {
  unidentifiedResponses?: boolean;
  data?: FormParticipantsBrowseResultModel[];
  hiddenColumns: Record<FormParticipantsColumnsEnum, boolean>;
  filterColumns: Partial<Record<FormParticipantsColumnsEnum, ReactNode>>;
  setHiddenColumns: (
    hiddenColumns: Partial<Record<FormParticipantsColumnsEnum, boolean>>,
  ) => void;
  isLoading?: boolean;
  filters: IFormParticipantsFilterProps;
  setFilters: (values: IFormParticipantsFilterProps) => void;
  setPage: (page: number) => void;
  setOrderBy: (order: IOrderByParams<FormParticipantsOrderByEnum>) => void;
  canViewAnswers?: (row: FormParticipantsBrowseResultModel) => boolean;
  onViewAnswers?: (row: FormParticipantsBrowseResultModel) => void;
  onSelectRow: (row: FormParticipantsBrowseResultModel) => void;
  formApplication?: FormApplicationReadModel;
  pagination?: {
    total: number;
    limit: number;
    page: number;
  };
  /** Opções de linhas por página; se ausente, não exibe o seletor. */
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
}
