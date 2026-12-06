import { useQueryClient } from '@tanstack/react-query';
import { QueryKeyActionPlanEnum } from '@v2/constants/enums/action-plan-query-key.enum';
import { ExecutionDisclosure } from './ExecutionDisclosure';
import { executionEvidenceControlsSx } from './execution-evidence.styles';
import { ActionPlanFormsResource } from './ActionPlanFormsResource';
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
} from '@mui/material';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import { api } from 'core/services/apiClient';
import { ActionPlanReadModel } from '@v2/models/security/models/action-plan/action-plan-read.model';
import { getCommunicationChannelsPath } from 'core/constants/company-primary-navigation.constants';

type ChannelLink = {
  id: string;
  accessible: boolean;
  channelId?: string;
  name?: string;
  active?: boolean;
  linkedAt?: string;
  counts?: { received: number; inProgress: number; closed: number };
};
type ChannelOption = { id: string; name: string; active: boolean };
// Extend this catalog as additional resource integrations become available.
const systemResources = [
  {
    id: 'communication-channels',
    label: 'Canais de comunicação',
    description:
      'Vincule um canal existente para acompanhar queixas, sugestões e outras comunicações.',
  },
  {
    id: 'forms',
    label: 'Formulários',
    description:
      'Vincule um formulário aplicado que ajude a executar a recomendação.',
  },
] as const;
export function ActionPlanSystemResourcesSection({
  companyId,
  actionPlan,
  onChange,
}: {
  companyId: string;
  actionPlan: ActionPlanReadModel;
  onChange?: () => void;
}) {
  const queryClient = useQueryClient();
  const { workspaceId, riskDataId, recommendationId } = actionPlan.uuid;
  const [links, setLinks] = useState<ChannelLink[]>([]);
  const [options, setOptions] = useState<ChannelOption[]>([]);
  const [selected, setSelected] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [formsRevision, setFormsRevision] = useState(0);
  const [resource, setResource] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const revision = useRef(0);
  const url = `/v2/companies/${companyId}/action-plans/channels`;
  const load = useCallback(async () => {
    const request = ++revision.current;
    try {
      const response = await api.get<{ links: ChannelLink[] }>(url, {
        params: { workspaceId, riskDataId, recommendationId },
      });
      if (request !== revision.current) return;
      setLinks(response.data.links);
      setError('');
      // Listing candidates requires the channel module permission; the linked summary still works independently.
      const candidates = await api
        .get<{
          channels: ChannelOption[];
        }>(`/v2/companies/${companyId}/communication-channels`)
        .catch(() => null);
      if (request === revision.current)
        setOptions(candidates?.data.channels ?? []);
    } catch {
      if (request === revision.current)
        setError('Não foi possível carregar os canais vinculados.');
    }
  }, [companyId, url, workspaceId, riskDataId, recommendationId]);
  const cancel = useCallback(() => {
    revision.current++;
  }, []);
  useEffect(() => {
    setPickerOpen(false);
    setResource(null);
    setLinks([]);
    setOptions([]);
    setSelected('');
    void load();
    return cancel;
  }, [load, cancel]);
  const change = async (channelId: string, remove = false) => {
    setBusy(true);
    setError('');
    try {
      const scope = { workspaceId, riskDataId, recommendationId, channelId };
      if (remove) await api.delete(url, { params: scope });
      else await api.post(url, scope);
      await queryClient.invalidateQueries({
        queryKey: [QueryKeyActionPlanEnum.ACTION_PLAN, companyId],
      });
      await queryClient.invalidateQueries({
        queryKey: [QueryKeyActionPlanEnum.ACTION_PLAN_COMMENT, companyId],
      });
      onChange?.();
      setSelected('');
      if (!remove) setPickerOpen(false);
      await load();
    } catch {
      setError(
        'Não foi possível alterar o vínculo. Verifique seu acesso ao plano e ao canal.',
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <ExecutionDisclosure title="Etapas de execução" fontSize={18}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          py: '8px',
          ...executionEvidenceControlsSx,
        }}
      >
        <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            disabled={busy}
            onClick={() => {
              setResource(null);
              setSelected('');
              setError('');
              setPickerOpen(true);
            }}
          >
            Vincular recursos do sistema
          </Button>
          <Button
            disabled={busy}
            onClick={() => {
              void load();
              setFormsRevision((r) => r + 1);
              onChange?.();
            }}
          >
            Atualizar acompanhamento
          </Button>
        </Box>
        <Typography variant="body2">
          Cada recurso vinculado representa uma etapa para executar esta
          recomendação. Dentro de cada etapa, crie verificações internas para
          acompanhar sua implantação e seus resultados.
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}
        {links.map((link) => (
          <ExecutionDisclosure
            key={link.id}
            title={link.accessible ? `Canal · ${link.name}` : 'Canal vinculado'}
            fontSize={16}
          >
            {link.accessible ? (
              <>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  Etapa de execução · Canais de comunicação
                </Typography>
                <Typography variant="body2">
                  Canal {link.active ? 'ativo' : 'pausado'} · Vinculado em{' '}
                  {new Date(link.linkedAt!).toLocaleDateString('pt-BR')}
                </Typography>
                <Typography variant="body2" sx={{ mt: '8px' }}>
                  Os números refletem o canal inteiro e não comprovam, por si
                  só, a eficácia desta medida. Relatos, identidades e anexos
                  permanecem na caixa restrita e não são enviados à IA por este
                  vínculo.
                </Typography>
                <Box component="ul" sx={{ my: '8px', pl: '20px' }}>
                  <li>Recebidas: {link.counts?.received}</li>
                  <li>Em tratamento: {link.counts?.inProgress}</li>
                  <li>Encerradas: {link.counts?.closed}</li>
                </Box>
                <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Button
                    component="a"
                    href={`${getCommunicationChannelsPath(companyId)}?channel=${link.channelId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                  >
                    Abrir e acompanhar canal
                  </Button>
                  <Button
                    disabled={busy}
                    onClick={() => void change(link.channelId!, true)}
                  >
                    Desvincular desta medida
                  </Button>
                </Box>
                <ActionPlanFormsResource
                  companyId={companyId}
                  scope={actionPlan.uuid}
                  verificationTarget={{
                    kind: 'CHANNEL',
                    id: link.id,
                    name: link.name!,
                  }}
                  refresh={formsRevision}
                  onLinked={onChange}
                />
              </>
            ) : (
              <Typography variant="body2">
                Há um canal vinculado. Você precisa estar entre os responsáveis
                designados para consultar seu nome, situação e comunicações.
              </Typography>
            )}
          </ExecutionDisclosure>
        ))}
        <ActionPlanFormsResource
          companyId={companyId}
          scope={actionPlan.uuid}
          refresh={formsRevision}
          onLinked={onChange}
        />

        <Dialog
          open={pickerOpen}
          onClose={() => {
            if (!busy) setPickerOpen(false);
          }}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: '28px',
              ...executionEvidenceControlsSx,
              '& .MuiTypography-root': { color: 'text.primary' },
            },
          }}
        >
          <DialogTitle>Vincular recursos do sistema</DialogTitle>
          <DialogContent
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              pt: '12px !important',
            }}
          >
            {error && <Alert severity="error">{error}</Alert>}
            {!resource ? (
              <>
                <Typography variant="body2">
                  Escolha um recurso para vincular a esta aplicação da medida.
                </Typography>
                {systemResources.map((item) => (
                  <Button
                    key={item.id}
                    variant="outlined"
                    onClick={() => setResource(item.id)}
                    sx={{
                      textAlign: 'left',
                      justifyContent: 'flex-start',
                      p: '16px',
                      borderRadius: '12px',
                      gap: '12px',
                      textTransform: 'none',
                    }}
                  >
                    {item.id === 'forms' ? (
                      <AssignmentOutlined />
                    ) : (
                      <ForumOutlined />
                    )}
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>
                        {item.label}
                      </Typography>
                      <Typography variant="body2">
                        {item.description}
                      </Typography>
                    </Box>
                  </Button>
                ))}
              </>
            ) : resource === 'forms' ? (
              <ActionPlanFormsResource
                picker
                companyId={companyId}
                scope={actionPlan.uuid}
                onLinked={() => {
                  setPickerOpen(false);
                  setFormsRevision((r) => r + 1);
                  onChange?.();
                }}
              />
            ) : (
              <>
                <Typography sx={{ fontWeight: 700 }}>
                  Canais de comunicação
                </Typography>
                <Typography variant="body2">
                  Selecione um canal da empresa ao qual você já tenha acesso. O
                  vínculo não concede acesso a novos responsáveis.
                </Typography>
                <TextField
                  select
                  size="small"
                  label="Canal existente"
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                  disabled={busy}
                  fullWidth
                >
                  {options
                    .filter((c) => !links.some((l) => l.channelId === c.id))
                    .map((c) => (
                      <MenuItem key={c.id} value={c.id}>
                        {c.name}
                        {!c.active ? ' (pausado)' : ''}
                      </MenuItem>
                    ))}
                </TextField>
                {!options.some(
                  (c) => !links.some((l) => l.channelId === c.id),
                ) && (
                  <Typography variant="body2">
                    Nenhum outro canal disponível para vincular. Os canais
                    disponíveis podem já estar vinculados ou você pode precisar
                    criar um canal e ter acesso a ele.
                  </Typography>
                )}
                <Button
                  component="a"
                  href={getCommunicationChannelsPath(companyId)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Gerenciar ou criar canais
                </Button>
                <Button disabled={busy} onClick={() => void load()}>
                  Atualizar canais disponíveis
                </Button>
              </>
            )}
          </DialogContent>
          <DialogActions sx={{ p: '16px', gap: '8px', flexWrap: 'wrap' }}>
            {resource && (
              <Button
                disabled={busy}
                onClick={() => {
                  setResource(null);
                  setSelected('');
                }}
              >
                Voltar aos recursos
              </Button>
            )}
            <Button disabled={busy} onClick={() => setPickerOpen(false)}>
              Fechar
            </Button>
            {resource === 'communication-channels' && (
              <Button
                variant="outlined"
                disabled={busy || !selected}
                onClick={() => void change(selected)}
              >
                Vincular recurso
              </Button>
            )}
          </DialogActions>
        </Dialog>
        <Typography variant="body2">
          Desvincular mantém o recurso e seu histórico no módulo de origem.
          Vincular uma etapa inicia automaticamente medidas pendentes e registra
          o evento no histórico. Responsáveis e avaliação de eficácia são
          preservados.
        </Typography>
      </Box>
    </ExecutionDisclosure>
  );
}
