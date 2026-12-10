import { useQuery } from 'react-query';

import queryString from 'query-string';

import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { HomoTypeEnum } from 'core/enums/homo-type.enum';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { IGho } from 'core/interfaces/api/IGho';
import { IPagination } from 'core/interfaces/IPagination';
import { IPaginationResult } from 'core/interfaces/IReactQuery';
import { api } from 'core/services/apiClient';

import { QueryEnum } from '../../../../enums/query.enums';

export interface IQueryGhos {
  search?: string | null;
  companyId?: string;
  workspaceId?: string;
  name?: string;
  type?: HomoTypeEnum[];
}

export const queryRisks = async (
  { skip, take }: IPagination,
  query: IQueryGhos,
) => {
  if ('search' in query && query.search === null) return { data: [], count: 0 };

  const companyId = query.companyId;
  const queries = queryString.stringify(query);

  const response = await api.get<IPaginationResult<IGho[]>>(
    `${ApiRoutesEnum.GHO}/${companyId}?take=${take}&skip=${skip}&${queries}`,
  );

  return response.data;
};

export function useQueryGhos(page = 1, query = {} as IQueryGhos, take = 20) {
  const { companyId: _companyId } = useGetCompanyId();
  const pagination: IPagination = {
    skip: (page - 1) * (take || 20),
    take: take || 20,
  };

  const companyId = _companyId;

  const { data, ...result } = useQuery(
    [QueryEnum.GHO, page, { ...pagination, ...query, companyId }],
    () => queryRisks(pagination, { ...query, companyId }),
    {
      enabled: Boolean(companyId),
      // A etapa automática é calculada na leitura. Cada página tem a própria chave;
      // uma hora de cache deixava a página já visitada com a classificação anterior.
      staleTime: 0,
      refetchOnMount: 'always',
    },
  );

  const response = {
    data: data?.data || ([] as IGho[]),
    count: data?.count || 0,
  };

  return { ...result, companyId, data: response.data, count: response.count };
}
