import {
  resolveModelScope,
  SYSTEM_OS_COMPANY_ID,
} from 'core/constants/company-models-navigation.constants';
import { useEffect, useState } from 'react';

import { initialCompanySelectState } from 'components/organisms/modals/ModalSelectCompany';
import { useRouter } from 'next/router';

import { ModalEnum } from 'core/enums/modal.enums';
import { RoutesEnum } from 'core/enums/routes.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useModal } from 'core/hooks/useModal';
import { ICompany } from 'core/interfaces/api/ICompany';
import {
  queryOS,
  querySystemOS,
} from 'core/services/hooks/queries/useQueryOs/useQueryOs';
import { buildOsSavePayload, pickOsContent, OsContent } from '../os-model';
import { useSnackbar } from 'notistack';
import { useMutUpsertOs } from 'core/services/hooks/mutations/manager/os/useMutUpsertOs/useMutUpsertOs';
import { useQueryOs } from 'core/services/hooks/queries/useQueryOs/useQueryOs';

export const osList = [
  {
    label: 'MEDIDAS DE CONTROLE EXISTENTE E EPIS DE USO OBRIGATÓRIO',
    field: 'med',
  },
  {
    label: 'RECOMENDAÇÕES',
    field: 'rec',
  },
  {
    label:
      'OBRIGAÇÕES DO FUNCIONÁRIO/SANÇÕES ADOTADAS AO NÃO CUMPRIMENTO DAS NORMAS E PROCEDIMENTOS DE SEGURANÇA',
    field: 'obligations',
  },
  {
    label: 'PROIBIÇÕES',
    field: 'prohibitions',
  },
  {
    label: 'PROCEDIMENTOS EM CASO DE ACIDENTE DO TRABALHO',
    field: 'procedures',
  },
  {
    label: 'ATRIBUIÇÕES DO MEMBRO DA CIPA',
    field: 'cipa',
  },
  {
    label: 'DECLARAÇÃO DO TRABALHADOR EXECUTANTE DAS OPERAÇÕES',
    field: 'declaration',
  },
];

export const romansNumbers = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
];

export const onDownloadOS = async (id: number, companyId?: string) => {
  if (companyId) {
    const path = RoutesEnum.PDF_OS.replace(':employeeId', String(id)).replace(
      ':companyId',
      companyId,
    );

    window.open(path, '_blank');
  }
};

export const useOSForm = () => {
  const router = useRouter();
  const { companyId: routeCompanyId } = useGetCompanyId();
  const companyId =
    resolveModelScope(router.query.modelScope) === 'system'
      ? SYSTEM_OS_COMPANY_ID
      : routeCompanyId;
  const { data: os, isLoading, isError } = useQueryOs({ companyId });
  const [data, setData] = useState<OsContent>({});
  const [importing, setImporting] = useState(false);
  const [importedFrom, setImportedFrom] = useState('');
  const { enqueueSnackbar } = useSnackbar();
  const { onStackOpenModal } = useModal();

  useEffect(() => {
    setData(pickOsContent(os));
    setImportedFrom('');
  }, [os]);

  const updateMutation = useMutUpsertOs();
  const onSave = async () => {
    if (!companyId || isLoading || isError) return;
    try {
      await updateMutation.mutateAsync(
        buildOsSavePayload(data, companyId, os) as any,
      );
    } catch {
      /* Mutation reports the error without discarding the draft. */
    }
  };

  const onImportSystemModel = async () => {
    if (!companyId) return;
    setImporting(true);
    try {
      const source = await querySystemOS(companyId);
      setData(pickOsContent(source.content));
      setImportedFrom(source.sourceName);
      enqueueSnackbar(
        'Padrão carregado para revisão. Clique em Salvar para aplicar.',
        { variant: 'info' },
      );
    } catch {
      enqueueSnackbar(
        'Não foi possível carregar o padrão de OS da SimpleSST.',
        { variant: 'error' },
      );
    } finally {
      setImporting(false);
    }
  };

  const onCopy = () => {
    onStackOpenModal(ModalEnum.COMPANY_SELECT, {
      onSelect: async (companySelected: ICompany) => {
        setImporting(true);
        try {
          const source = await queryOS({ companyId: companySelected.id });
          if (!source || !Object.values(pickOsContent(source)).some(Boolean)) {
            enqueueSnackbar(
              'A empresa selecionada não possui conteúdo de OS.',
              { variant: 'info' },
            );
            return;
          }
          setData(pickOsContent(source));
          setImportedFrom(
            companySelected.name ||
              companySelected.fantasy ||
              'empresa selecionada',
          );
          enqueueSnackbar(
            'Conteúdo carregado para revisão. Clique em Salvar para aplicar.',
            { variant: 'info' },
          );
        } catch {
          enqueueSnackbar(
            'Não foi possível carregar o modelo da empresa selecionada.',
            { variant: 'error' },
          );
        } finally {
          setImporting(false);
        }
      },
    } as Partial<typeof initialCompanySelectState>);
  };

  return {
    loading: updateMutation.isLoading || isLoading || importing,
    isError,
    importedFrom,
    onSave,
    data,
    setData,
    onCopy,
    onImportSystemModel,
    onDownloadOS,
    companyId,
  };
};

export type IUseOsReturn = ReturnType<typeof useOSForm>;
