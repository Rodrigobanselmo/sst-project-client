import React, { useState } from 'react';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import { CircularProgress } from '@mui/material';
import { useQuery } from 'react-query';
import { useSnackbar } from 'notistack';
import SIconButton from 'components/atoms/SIconButton';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { PermissionEnum } from 'project/enum/permission.enum';
import { api } from 'core/services/apiClient';
import { queryClient } from 'core/services/queryClient';
import { QueryEnum } from 'core/enums/query.enums';

/** Only missing catalogue pairs need an action. Resolution may register an
 * existing exact pair, but never creates an item or changes operational links. */
export function CatalogueCounterpartAction({
  id,
  role,
  readOnly,
}: {
  id: string;
  role: 'control' | 'recommendation';
  readOnly?: boolean;
}) {
  const { companyId } = useGetCompanyId();
  const { isAuthSuccess } = useAuthShow();
  const canCreate = isAuthSuccess({
    permissions: [PermissionEnum.REC_MED],
    cruds: 'c',
  });
  const { enqueueSnackbar } = useSnackbar();
  const [busy, setBusy] = useState(false);
  const input = { companyId, id, role };
  const result = useQuery(
    ['catalogue-counterpart', companyId, id, role],
    async () =>
      (
        await api.post<{ missing: boolean; counterpartId: string | null }>(
          '/catalogue-counterpart/resolve',
          input,
        )
      ).data,
    {
      enabled: !!companyId && !!id && canCreate && !readOnly,
      staleTime: 30000,
      retry: 1,
    },
  );
  if (readOnly || !canCreate || !result.data?.missing) return null;
  const opposite = role === 'control' ? 'recomendação' : 'medida de controle';
  const create = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await api.post('/catalogue-counterpart/ensure', {
        ...input,
        confirmed: true,
      });
      await Promise.all([
        queryClient.invalidateQueries(['catalogue-counterpart']),
        queryClient.invalidateQueries([QueryEnum.REC_MED]),
      ]);
      enqueueSnackbar(
        'Correspondência garantida no catálogo. Implantação e Plano de Ação preservados.',
        { variant: 'success' },
      );
    } catch (error) {
      const message = (error as { response?: { data?: { message?: unknown } } })
        .response?.data?.message;
      enqueueSnackbar(
        typeof message === 'string'
          ? message
          : 'Não foi possível garantir a correspondência no catálogo.',
        { variant: 'error' },
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <SIconButton
      aria-label={`Criar e vincular ${opposite} equivalente no catálogo`}
      tooltip={`Ainda não há ${opposite} equivalente no catálogo disponível. Ao clicar, o sistema verifica novamente e cria somente se necessário, com a mesma descrição, classificação e escopo. Implantação e Plano de Ação não são alterados.`}
      disabled={busy}
      onClick={(event) => {
        event.stopPropagation();
        void create();
      }}
      sx={{ p: 0, color: 'schema.red' }}
    >
      {busy ? (
        <CircularProgress size={13} color="inherit" />
      ) : (
        <LinkOutlinedIcon sx={{ fontSize: 14 }} />
      )}
    </SIconButton>
  );
}
