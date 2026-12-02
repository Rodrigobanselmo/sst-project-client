import React, { useEffect, useRef, useState } from 'react';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { CircularProgress } from '@mui/material';
import { useQuery } from 'react-query';
import { useSnackbar } from 'notistack';
import SIconButton from 'components/atoms/SIconButton';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { api } from 'core/services/apiClient';
import { queryClient } from 'core/services/queryClient';
import { QueryEnum } from 'core/enums/query.enums';
import { useConfirmationModal } from '@v2/components/organisms/SModal/hooks/useConfirmationModal';
import {
  AssistantCatalogueDecision,
  AssistantCatalogueDialog,
  AssistantCatalogueReview,
} from '../risk-factors-ai/AssistantCatalogueDialog';

type Kind = 'source' | 'control' | 'recommendation';
type Review = Omit<AssistantCatalogueReview, 'existingOptions'> & {
  version: string;
  original: string;
  existingOptions: (AssistantCatalogueReview['existingOptions'][number] & {
    version: string;
  })[];
};
export type CatalogueOriginItem = {
  id: string;
  system?: boolean;
  companyId?: string;
};
const noun = {
  source: 'Fonte geradora',
  control: 'Medida de controle',
  recommendation: 'Recomendação',
};

/** Master-only editorial action. It never calls a risk-data mutation. */
export function CatalogueOriginAction({
  item,
  kind,
  readOnly,
}: {
  item: CatalogueOriginItem;
  kind: Kind;
  readOnly?: boolean;
}) {
  const { isMasterAdmin } = useAuthShow();
  const { companyId } = useGetCompanyId();
  const { enqueueSnackbar } = useSnackbar();
  const { showConfirmation } = useConfirmationModal();
  const [review, setReview] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);
  const working = useRef(false);
  const context = `${companyId}:${kind}:${item.id}:${isMasterAdmin}`;
  const active = useRef(context);
  useEffect(() => {
    active.current = context;
    setReview(null);
    setBusy(false);
    working.current = false;
    return () => {
      active.current = '';
    };
  }, [context]);
  const input = { companyId, kind, id: item.id };
  const queryKey = ['catalogue-origin', companyId, kind, item.id, item.system];
  const origin = useQuery(
    queryKey,
    async () =>
      (
        await api.post<{ system: boolean }>(
          '/catalogue-promotion/origin',
          input,
        )
      ).data,
    {
      enabled: isMasterAdmin && !!companyId && item.system !== true,
      staleTime: 60000,
      retry: false,
    },
  );
  if (!isMasterAdmin) return null;
  const system = item.system === true ? true : origin.data?.system;
  const title =
    system === undefined
      ? `${noun[kind]}: origem ainda não confirmada`
      : `${noun[kind]} cadastrada na base ${system ? 'do sistema' : 'da empresa'}${!system && !readOnly ? '. Revisar e mover para a base do sistema' : ''}`;
  const fail = (error: unknown) => {
    const value = error as {
      response?: { data?: { message?: string | string[] } };
    };
    const message = value.response?.data?.message;
    enqueueSnackbar(
      typeof message === 'string'
        ? message
        : Array.isArray(message)
          ? message.join('. ')
          : 'Não foi possível concluir a revisão do catálogo. Tente novamente.',
      { variant: 'error' },
    );
  };
  const loadReview = async () => {
    if (working.current || readOnly || system !== false || !companyId) return;
    working.current = true;
    setBusy(true);
    try {
      const { data } = await api.post<Review>(
        '/catalogue-promotion/review',
        input,
        { timeout: 70000 },
      );
      if (active.current !== context) return;
      if (data.status === 'NEEDS_CONTEXT') {
        enqueueSnackbar(data.note, { variant: 'warning' });
        return;
      }
      if (
        !data.version ||
        !data.suggestion ||
        !Array.isArray(data.existingOptions) ||
        data.existingOptions.some((o) => o.system !== true || !o.version)
      )
        throw new Error('Revisão inválida');
      setReview(data);
    } catch (error) {
      if (active.current === context) fail(error);
    } finally {
      if (active.current === context) {
        working.current = false;
        setBusy(false);
      }
    }
  };
  const decide = async (decision: AssistantCatalogueDecision | null) => {
    if (working.current) return;
    if (!decision) {
      setReview(null);
      return;
    }
    if (!review || !companyId || readOnly) return;
    const action =
      decision.id === 'new'
        ? 'new'
        : decision.id.startsWith('update:')
          ? 'update'
          : 'use';
    const targetId =
      action === 'new' ? undefined : decision.id.replace(/^update:/, '');
    const target = review.existingOptions.find((o) => o.id === targetId);
    if (action !== 'new' && !target) return;
    working.current = true;
    setBusy(true);
    try {
      const confirmed = await showConfirmation({
        title:
          action === 'new'
            ? 'Mover para a base do sistema?'
            : 'Associar ao cadastro do sistema?',
        message: `${action === 'new' ? 'O próprio cadastro será movido da base da empresa para a base do sistema, mantendo seu ID e os vínculos atuais. O texto revisado será aplicado a esse mesmo registro. Não será criada uma cópia independente deste item. ' : 'O registro local será mantido como referência histórica associada ao cadastro global selecionado. '}${action === 'update' ? 'O texto do cadastro global será atualizado para todos os usuários que o utilizam. ' : ''}${action === 'use' ? 'Será utilizado o cadastro do sistema selecionado, sem alterar seu texto. ' : ''}Os vínculos e o histórico operacional serão preservados. Probabilidade, severidade e risco residual não serão recalculados.`,
        confirmText:
          action === 'new'
            ? 'Mover para a base do sistema'
            : 'Associar ao cadastro do sistema',
        cancelText: 'Cancelar',
        variant: 'warning',
      });
      if (!confirmed || active.current !== context) return;
      await api.post('/catalogue-promotion/confirm', {
        ...input,
        version: review.version,
        action,
        text: action === 'use' ? target!.label : decision.text,
        targetId,
        targetVersion: target?.version,
        confirmed: true,
      });
      if (active.current !== context) return;
      setReview(null);
      await Promise.all([
        queryClient.invalidateQueries(['catalogue-origin']),
        queryClient.invalidateQueries([QueryEnum.GENERATE_SOURCE]),
        queryClient.invalidateQueries([QueryEnum.REC_MED]),
        queryClient.invalidateQueries([QueryEnum.RISK_DATA]),
      ]);
      enqueueSnackbar(
        action === 'new'
          ? 'Cadastro movido para a base do sistema.'
          : 'Cadastro associado ao catálogo do sistema.',
        {
          variant: 'success',
        },
      );
    } catch (error) {
      if (active.current === context) fail(error);
    } finally {
      if (active.current === context) {
        working.current = false;
        setBusy(false);
      }
    }
  };
  return (
    <>
      <SIconButton
        aria-label={title}
        tooltip={busy ? 'Conferindo o catálogo do sistema…' : title}
        aria-busy={busy}
        onClick={(event) => {
          event.stopPropagation();
          if (system === undefined) void origin.refetch();
          else void loadReview();
        }}
        sx={{
          color: 'text.main',
          cursor: system || readOnly ? 'default' : 'pointer',
        }}
      >
        {busy || origin.isLoading ? (
          <CircularProgress size={13} color="inherit" />
        ) : system === true ? (
          <PublicOutlinedIcon sx={{ fontSize: 16 }} />
        ) : system === false ? (
          <BusinessOutlinedIcon sx={{ fontSize: 16 }} />
        ) : (
          <HelpOutlineIcon sx={{ fontSize: 16 }} />
        )}
      </SIconButton>
      {review && (
        <AssistantCatalogueDialog
          choice={{
            kind,
            original: review.original,
            review,
            canUpdateCatalogue: true,
            promotion: true,
            choose: (decision) => {
              void decide(decision);
            },
          }}
        />
      )}
    </>
  );
}
