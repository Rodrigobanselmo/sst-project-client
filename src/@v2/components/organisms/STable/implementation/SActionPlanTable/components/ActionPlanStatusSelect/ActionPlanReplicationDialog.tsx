import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';
import { api } from 'core/services/apiClient';
import { ActionPlanBrowseResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-result.model';
import { ActionPlanStatusEnum } from '@v2/models/security/enums/action-plan-status.enum';
import { ActionPlanStatusTypeTranslate } from '@v2/models/security/translations/action-plan-status-type.translaton';
import { QueryKeyActionPlanEnum } from '@v2/constants/enums/action-plan-query-key.enum';
import { useApiResponseHandler } from '@v2/hooks/api/useApiResponseHandler';

type Preview = {
  version: string;
  sourceId: number;
  status: ActionPlanStatusEnum;
  comments: { id: string; text: string | null; date: string; author: string }[];
  targets: { id: number; status: ActionPlanStatusEnum }[];
};

export function ActionPlanReplicationDialog({
  companyId,
  source,
  applications,
  onClose,
}: {
  companyId: string;
  source: ActionPlanBrowseResultModel;
  applications: ActionPlanBrowseResultModel[];
  onClose: () => void;
}) {
  const client = useQueryClient();
  const { onSuccessMessage } = useApiResponseHandler();
  const url = `/v2/companies/${encodeURIComponent(companyId)}/action-plans/replicate-status`;
  const identifier = (row: ActionPlanBrowseResultModel) => ({
    workspaceId: row.uuid.workspaceId,
    riskDataId: row.uuid.riskDataId,
    recommendationId: row.uuid.recommendationId,
  });
  const body = {
    source: identifier(source),
    targets: applications.filter((row) => row.id !== source.id).map(identifier),
  };
  const preview = useQuery({
    queryKey: ['action-plan-replication-preview', companyId, body],
    queryFn: async () => (await api.post<Preview>(`${url}/preview`, body)).data,
    staleTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const mutation = useMutation({
    mutationFn: async () => {
      if (!preview.data) throw new Error('Revise os dados antes de confirmar.');
      await api.post(url, { ...body, expectedVersion: preview.data.version });
    },
    onSuccess: () => {
      client.invalidateQueries({
        queryKey: [QueryKeyActionPlanEnum.ACTION_PLAN, companyId],
      });
      client.invalidateQueries({
        queryKey: [QueryKeyActionPlanEnum.ACTION_PLAN_COMMENT, companyId],
      });
      onSuccessMessage('Status e comentários aplicados aos demais do grupo.');
      onClose();
    },
  });
  const data = preview.data;
  return (
    <Dialog
      open
      onClose={mutation.isPending ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      onClick={(event) => event.stopPropagation()}
    >
      <DialogTitle sx={{ color: 'text.primary' }}>
        Aplicar aos demais do grupo
      </DialogTitle>
      <DialogContent
        sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
      >
        {preview.isPending && <CircularProgress size={24} />}
        {(preview.isError || mutation.isError) && (
          <Alert severity="error">
            Não foi possível concluir. Os dados podem ter mudado ou o acesso não
            está autorizado. Feche e abra a revisão novamente.
          </Alert>
        )}
        {data && (
          <>
            <Typography color="text.primary" fontSize={14}>
              Origem: <strong>item {data.sourceId}</strong> —{' '}
              {source.recommendation.name}
            </Typography>
            <Alert severity="info">
              O status{' '}
              <strong>{ActionPlanStatusTypeTranslate[data.status]}</strong> será
              aplicado às outras {data.targets.length} aplicações listadas
              abaixo. Os {data.comments.length} comentários da origem serão
              acrescentados com identificação da cópia. O histórico dos destinos
              será preservado.
            </Alert>
            <Typography fontSize={13} color="text.secondary">
              A cópia será registrada por você na data da confirmação, com
              referência à autoria e data dos comentários originais. Aprovações,
              fotos, anexos, responsável, prazo e avaliação de eficácia não são
              copiados.
            </Typography>
            <Box sx={{ maxHeight: '160px', overflowY: 'auto' }}>
              {data.targets.map((target) => (
                <Typography color="text.primary" key={target.id} fontSize={13}>
                  Item {target.id}:{' '}
                  {ActionPlanStatusTypeTranslate[target.status]} →{' '}
                  {ActionPlanStatusTypeTranslate[data.status]}
                </Typography>
              ))}
            </Box>
            <Typography color="text.primary" fontWeight={600} fontSize={14}>
              Comentários da origem
            </Typography>
            <Box sx={{ maxHeight: '180px', overflowY: 'auto' }}>
              {data.comments.length ? (
                data.comments.map((comment) => (
                  <Box key={comment.id} sx={{ mb: '12px' }}>
                    <Typography fontSize={12} color="text.secondary">
                      {comment.author} ·{' '}
                      {new Date(comment.date).toLocaleString('pt-BR')}
                    </Typography>
                    <Typography
                      color="text.primary"
                      fontSize={13}
                      sx={{ whiteSpace: 'pre-wrap' }}
                    >
                      {comment.text || '(sem texto)'}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography color="text.primary" fontSize={13}>
                  Nenhum comentário na origem.
                </Typography>
              )}
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: '24px', pb: '16px', gap: '8px' }}>
        <Button disabled={mutation.isPending} onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          disabled={
            !data ||
            preview.isFetching ||
            preview.isError ||
            mutation.isPending ||
            mutation.isError
          }
          onClick={() => mutation.mutate()}
        >
          {mutation.isPending
            ? 'Aplicando…'
            : `Aplicar às ${data?.targets.length ?? 0} aplicações`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
