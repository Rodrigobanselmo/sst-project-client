import { QueryClient, QueryObserver } from 'react-query';

it('distinguishes a cached pending proof from the fresh confirmed proof when reopening', async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, cacheTime: 0 } },
  });
  const key = ['annex12-neutralization', 'company', 'assessment', 'workspace'];
  client.setQueryData(key, {
    status: 'PENDING',
    proof: { reviewDate: '', validUntil: '' },
  });
  let resolve!: (value: any) => void;
  const response = new Promise((done) => {
    resolve = done;
  });
  const observer = new QueryObserver(client, {
    queryKey: key,
    queryFn: () => response,
    staleTime: 0,
  });
  expect(observer.getCurrentResult().isFetchedAfterMount).toBe(false);
  const stop = observer.subscribe(() => undefined);
  expect(observer.getCurrentResult().isFetching).toBe(true);
  resolve({
    status: 'DECLARED',
    proof: { reviewDate: '2026-12-29', validUntil: '2027-12-29' },
  });
  await response;
  await new Promise((done) => setTimeout(done, 0));
  const current = observer.getCurrentResult();
  expect(current.isFetchedAfterMount).toBe(true);
  expect(current.isFetching).toBe(false);
  expect(current.data).toEqual({
    status: 'DECLARED',
    proof: { reviewDate: '2026-12-29', validUntil: '2027-12-29' },
  });
  stop();
  client.clear();
});
