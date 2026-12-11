import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useSnackbar } from 'notistack';
import { api } from 'core/services/apiClient';
import type { NavigationLayout } from './navigation-layout';

const endpoint = '/users/me/navigation-preferences';
export function useNavigationLayout(userId?: number) {
  const client = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const key = ['navigation-layout', userId];
  const query = useQuery<NavigationLayout>(
    key,
    async () => (await api.get<NavigationLayout>(endpoint)).data,
    {
      enabled: userId != null,
      retry: false,
      staleTime: 30000,
    },
  );
  const mutation = useMutation(
    key,
    async (next: NavigationLayout) =>
      (await api.patch<NavigationLayout>(endpoint, next)).data,
    {
      onSuccess: (data) => {
        client.setQueryData(key, data);
      },
      onError: () => {
        enqueueSnackbar(
          'Não foi possível salvar a organização. A ordem do perfil será recarregada; tente novamente.',
          { variant: 'error' },
        );
        void client.invalidateQueries(key);
      },
    },
  );
  return {
    layout: query.data,
    ready:
      query.isSuccess &&
      !query.isFetching &&
      !query.isError &&
      !mutation.isLoading,
    saving: mutation.isLoading,
    loading: query.isFetching,
    error: query.isError,
    retry: () => query.refetch(),
    save: (next: NavigationLayout) => {
      // Shared query state prevents simultaneous writes from separate menu instances.
      if (
        !query.data ||
        client.isMutating({ mutationKey: key }) ||
        mutation.isLoading
      )
        return;
      mutation.mutate(next);
    },
  };
}
