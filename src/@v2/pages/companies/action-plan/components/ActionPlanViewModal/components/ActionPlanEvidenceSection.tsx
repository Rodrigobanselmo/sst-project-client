import { executionEvidenceControlsSx } from './execution-evidence.styles';
import { ActionPlanSystemResourcesSection } from './ActionPlanSystemResourcesSection';
import { Alert, Box, Button, Link, Typography } from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from 'core/services/apiClient';
import { ActionPlanReadModel } from '@v2/models/security/models/action-plan/action-plan-read.model';
import { ActionPlanRecommendationsPhotos } from '../../ActionPlanRecommendationsPhotos/ActionPlanRecommendationsPhotos';
import { ActionPlanCharacterizationPhotos } from '../../ActionPlanCharacterizationPhotos/ActionPlanCharacterizationPhotos';

type Evidence = {
  comments: { id: string; text: string | null; created_at: string }[];
  documents: { id: string; name: string; url: string }[];
};
export function ActionPlanEvidenceSection({
  actionPlan,
  companyId,
  onChange,
}: {
  actionPlan: ActionPlanReadModel;
  companyId: string;
  onChange: () => void;
}) {
  const [data, setData] = useState<Evidence | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const version = useRef(0);
  const { workspaceId, riskDataId, recommendationId } = actionPlan.uuid;
  const url = `/v2/companies/${companyId}/action-plans/evidence`;
  const load = useCallback(async () => {
    const request = ++version.current;
    try {
      const result = await api.get<Evidence>(url, {
        params: { workspaceId, riskDataId, recommendationId },
      });
      if (request === version.current) {
        setData(result.data);
        setError('');
      }
    } catch {
      if (request === version.current)
        setError('Não foi possível carregar as evidências. Tente atualizar.');
    }
  }, [url, workspaceId, riskDataId, recommendationId]);
  const cancelLoad = useCallback(() => {
    version.current++;
  }, []);
  useEffect(() => {
    setData(null);
    void load();
    return cancelLoad;
  }, [load, cancelLoad]);
  const upload = async (file?: File) => {
    if (!file || busy) return;
    if (
      file.size > 5 * 1024 * 1024 ||
      !['application/pdf', 'image/png', 'image/jpeg'].includes(file.type)
    ) {
      setError('Selecione PDF, JPEG ou PNG de até 5 MB.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const body = new FormData();
      body.append('file', file);
      Object.entries({ workspaceId, riskDataId, recommendationId }).forEach(
        ([key, value]) => body.append(key, value),
      );
      await api.post(url, body);
      onChange();
      await load();
    } catch {
      setError(
        'Não foi possível anexar a evidência. Confira o arquivo e tente novamente.',
      );
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };
  const remove = async (id: string) => {
    setBusy(true);
    try {
      await api.delete(`${url}/${id}`, {
        params: { workspaceId, riskDataId, recommendationId },
      });
      onChange();
      await load();
    } catch {
      setError('Não foi possível remover o anexo.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        ...executionEvidenceControlsSx,
      }}
    >
      <ActionPlanSystemResourcesSection
        onChange={() => {
          onChange();
          void load();
        }}
        companyId={companyId}
        actionPlan={actionPlan}
      />
      <Alert severity="info">
        Reúna resultados observados e documentos que permitam comparar a
        execução com os critérios planejados. Anexar um arquivo não comprova,
        por si só, a eficácia. PDFs sem texto legível serão apontados como
        pendência.
      </Alert>
      <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <input
          ref={input}
          type="file"
          accept="application/pdf,image/jpeg,image/png"
          hidden
          aria-label="Anexar evidência"
          onChange={(event) => void upload(event.target.files?.[0])}
        />
        <Button
          variant="outlined"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? 'Processando…' : 'Anexar PDF ou imagem'}
        </Button>
        <Button disabled={busy} onClick={() => void load()}>
          Atualizar evidências
        </Button>
      </Box>
      <Typography sx={{ fontSize: 12 }}>
        Até 5 MB por arquivo. Anexos privados, vinculados a esta medida. A
        análise aceita até 20 arquivos e 20 MB no total.
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
        Documentos e imagens anexados ({data?.documents.length ?? 0})
      </Typography>
      {data?.documents.map((file) => (
        <Box
          key={file.id}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '12px',
            p: '10px 12px',
          }}
        >
          <Link
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ overflowWrap: 'anywhere' }}
          >
            {file.name}
          </Link>
          <Button
            disabled={busy}
            onClick={() => void remove(file.id)}
            aria-label={`Remover ${file.name}`}
          >
            Remover
          </Button>
        </Box>
      ))}
      {data && !data.documents.length && (
        <Typography sx={{ fontSize: 13 }}>Nenhum documento anexado.</Typography>
      )}
      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
        Comentários da medida
      </Typography>
      {data?.comments
        .filter((comment) => comment.text?.trim())
        .map((comment) => (
          <Box
            key={comment.id}
            sx={{ p: '12px', bgcolor: 'action.hover', borderRadius: '12px' }}
          >
            <Typography sx={{ fontSize: 11 }}>
              {new Date(comment.created_at).toLocaleString('pt-BR')}
            </Typography>
            <Typography
              sx={{
                fontSize: 13,
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
              }}
            >
              {comment.text}
            </Typography>
          </Box>
        ))}
      {data && !data.comments.some((comment) => comment.text?.trim()) && (
        <Typography sx={{ fontSize: 13 }}>
          Nenhum comentário com relato registrado.
        </Typography>
      )}
      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
        Fotos da implementação
      </Typography>
      <ActionPlanRecommendationsPhotos actionPlan={actionPlan} />
      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
        Fotos da caracterização do risco
      </Typography>
      <Typography sx={{ fontSize: 12 }}>
        As fotos visíveis entram como contexto da situação do risco. Elas não
        comprovam, isoladamente, o resultado posterior da medida.
      </Typography>
      <ActionPlanCharacterizationPhotos actionPlan={actionPlan} />
    </Box>
  );
}
