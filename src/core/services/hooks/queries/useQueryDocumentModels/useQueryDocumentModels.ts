import { useQuery } from 'react-query';

import { DocumentModelClassificationEnum } from 'project/enum/document-model-classification.enum';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { StatusEnum } from 'project/enum/status.enum';
import queryString from 'query-string';

import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';
import { IPagination } from 'core/interfaces/IPagination';
import { IPaginationResult } from 'core/interfaces/IReactQuery';
import { api } from 'core/services/apiClient';

import { QueryEnum } from '../../../../enums/query.enums';

export interface IQueryDocumentModels {
  workspaceId?: string;
  id?: number[];
  companyId?: string;
  search?: string;
  type?: DocumentTypeEnum;
  showInactive?: boolean;
  /** Exact status filter (ACTIVE | INACTIVE). Pair with showInactive for inactive system models. */
  status?: StatusEnum;
  all?: boolean;
  /** Ask the API for every eligible model. A page size must not truncate the selector. */
  complete?: boolean;
  classifications?: DocumentModelClassificationEnum[];
}

export const queryDocumentModels = async (
  { skip, take }: IPagination,
  companyId: string,
  query: IQueryDocumentModels,
) => {
  const queries = queryString.stringify(query);

  if ('search' in query && query.search === null) return { data: [], count: 0 };
  if (!companyId) return { data: [], count: 0 };

  const response = await api.get<IPaginationResult<IDocumentModel[]>>(
    `${ApiRoutesEnum.DOCUMENT_MODEL}?take=${take}&skip=${skip}&${queries}`.replace(
      ':companyId',
      companyId,
    ),
  );

  return response.data;
};

export function useQueryDocumentModels(
  page = 1,
  query = {} as IQueryDocumentModels,
  take = 20,
  companyID?: string,
  options?: { enabled?: boolean; staleTime?: number },
) {
  const { companyId } = useGetCompanyId();
  const pagination: IPagination = {
    skip: (page - 1) * (take || 20),
    take: take || 20,
  };

  const _companyId = companyID || companyId;

  const { data, ...result } = useQuery(
    [QueryEnum.DOCUMENT_MODEL, _companyId, page, { ...query }, query.complete ? 'complete' : 'page'],
    () => queryDocumentModels(pagination, _companyId || '', { ...query }),
    {
      enabled: options?.enabled !== false && Boolean(_companyId),
      staleTime: options?.staleTime ?? 1000 * 60 * 60,
    },
  );

  const response = {
    data: data?.data || ([] as IDocumentModel[]),
    count: data?.count || 0,
  };

  return { ...result, data: response.data, count: response.count };
}
