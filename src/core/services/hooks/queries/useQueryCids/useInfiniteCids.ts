import { useInfiniteQuery } from 'react-query';
import { QueryEnum } from 'core/enums/query.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { queryCids } from './useQueryCids';
import { getNextCidOffset, mergeCidPages } from './cid-pagination';

export function useInfiniteCids(search: string) {
  const { user } = useGetCompanyId();
  const companyId = user?.companyId;
  const query = useInfiniteQuery(
    [QueryEnum.CID, 'infinite', { search, companyId }],
    ({ pageParam = 0 }) =>
      queryCids({ skip: pageParam, take: 50 }, { search, companyId }),
    {
      enabled: Boolean(companyId),
      staleTime: 1000 * 60 * 60,
      getNextPageParam: (lastPage, pages) => getNextCidOffset(lastPage, pages),
    },
  );
  return {
    ...query,
    cids: mergeCidPages(query.data?.pages ?? []),
    count: query.data?.pages[0]?.count,
  };
}
