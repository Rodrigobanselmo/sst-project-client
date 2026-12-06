import { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import CloseRounded from '@mui/icons-material/CloseRounded';
import { api } from 'core/services/apiClient';
import { executionEvidenceControlsSx } from './execution-evidence.styles';
export type VerificationDefinition = {
  title: string;
  instructions: string;
  points: { text: string; section: string; hint: string; options: string[] }[];
};
const newPoint = () => ({
  text: '',
  section: 'Verificações',
  hint: '',
  options: ['Sim', 'Parcialmente', 'Não', 'Não verificado'],
});
export function VerificationBuilderDialog({
  companyId,
  scope,
  verificationTarget,
  initial,
  sourceFormId,
  onClose,
  onCreated,
}: {
  companyId: string;
  verificationTarget: { kind: 'CHANNEL' | 'FORM'; id: string; name: string };
  scope: { workspaceId: string; riskDataId: string; recommendationId: string };
  initial?: VerificationDefinition;
  sourceFormId?: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [definition, setDefinition] = useState<VerificationDefinition>(
      initial ?? { title: '', instructions: '', points: [newPoint()] },
    ),
    [objective, setObjective] = useState('IMPLEMENTATION'),
    [saveAsModel, setSaveAsModel] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const operation = useRef(crypto.randomUUID());
  const patch = (
    i: number,
    p: Partial<VerificationDefinition['points'][number]>,
  ) =>
    setDefinition((d) => ({
      ...d,
      points: d.points.map((v, index) => (index === i ? { ...v, ...p } : v)),
    }));
  const valid =
    !!definition.title.trim() &&
    definition.points.length > 0 &&
    definition.points.every(
      (p) =>
        p.text.trim() &&
        p.options.length >= 2 &&
        p.options.length <= 10 &&
        p.options.every((o) => o.trim()) &&
        new Set(p.options.map((o) => o.trim())).size === p.options.length,
    );
  const save = async () => {
    setBusy(true);
    setError('');
    try {
      await api.post(
        `/v2/companies/${companyId}/action-plans/forms/create-verification`,
        {
          ...scope,
          verificationTargetKind: verificationTarget.kind,
          verificationTargetId: verificationTarget.id,
          ...definition,
          operationId: operation.current,
          objective,
          saveAsModel,
          ...(sourceFormId ? { sourceFormId } : {}),
        },
      );
      onCreated();
    } catch {
      setError(
        'Não foi possível criar. Confira os campos e se você é o coordenador deste plano ou usuário master, com acesso a Formulários. Nenhuma resposta foi preenchida automaticamente.',
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      maxWidth="md"
      fullWidth
      aria-labelledby="verification-builder-title"
      PaperProps={{
        sx: {
          borderRadius: '32px',
          maxHeight: 'calc(100% - 24px)',
          m: { xs: '12px', sm: '24px' },
          width: 'calc(100% - 24px)',
          ...executionEvidenceControlsSx,
        },
      }}
    >
      <DialogTitle
        component="div"
        sx={{
          px: { xs: '20px', sm: '28px' },
          py: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '12px',
        }}
      >
        <Box>
          <Typography
            component="h2"
            id="verification-builder-title"
            sx={{ fontSize: '23px', fontWeight: 700 }}
          >
            Criar verificação interna
          </Typography>
          <Typography variant="body2" sx={{ mt: '8px' }}>
            Etapa: {verificationTarget.name}. Defina o que o coordenador deverá
            observar e registrar nesta etapa.
          </Typography>
        </Box>
        <IconButton
          disabled={busy}
          onClick={onClose}
          aria-label="Fechar criação da verificação"
        >
          <CloseRounded />
        </IconButton>
      </DialogTitle>
      <DialogContent
        sx={{ px: { xs: '20px', sm: '28px' }, pt: '16px !important' }}
      >
        {error && (
          <Alert severity="error" sx={{ borderRadius: '20px', mb: '20px' }}>
            {error}
          </Alert>
        )}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <TextField
            label="Título da verificação"
            value={definition.title}
            onChange={(e) =>
              setDefinition((d) => ({ ...d, title: e.target.value }))
            }
            inputProps={{ maxLength: 200 }}
            fullWidth
            required
            disabled={busy}
          />
          <TextField
            select
            label="Objetivo"
            value={objective}
            onChange={(e) => setObjective(e.target.value)}
            fullWidth
            disabled={busy}
          >
            <MenuItem value="IMPLEMENTATION">Verificar a implantação</MenuItem>
            <MenuItem value="EFFECTIVENESS">
              Verificar critérios de eficácia
            </MenuItem>
            <MenuItem value="OTHER">Outro acompanhamento</MenuItem>
          </TextField>
          <TextField
            multiline
            minRows={2}
            label="Orientações para o preenchimento"
            value={definition.instructions}
            onChange={(e) =>
              setDefinition((d) => ({ ...d, instructions: e.target.value }))
            }
            inputProps={{ maxLength: 2000 }}
            fullWidth
            disabled={busy}
          />
          <Typography variant="body2">
            Escolher eficácia não aprova a medida automaticamente. Defina pontos
            que possam ser verificados com evidências e resultados.
          </Typography>
          <Typography component="h3" sx={{ fontSize: '17px', fontWeight: 700 }}>
            Pontos de verificação
          </Typography>
          {definition.points.map((p, i) => (
            <Box
              key={i}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '24px',
                p: { xs: '16px', sm: '20px' },
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <Typography sx={{ fontWeight: 700 }}>Ponto {i + 1}</Typography>
                <Box sx={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <Button
                    disabled={busy || i === 0}
                    onClick={() =>
                      setDefinition((d) => {
                        const points = [...d.points];
                        [points[i - 1], points[i]] = [points[i], points[i - 1]];
                        return { ...d, points };
                      })
                    }
                    aria-label={`Mover ponto ${i + 1} para cima`}
                  >
                    Subir
                  </Button>
                  <Button
                    disabled={busy || definition.points.length === 1}
                    onClick={() =>
                      setDefinition((d) => ({
                        ...d,
                        points: d.points.filter((_, index) => index !== i),
                      }))
                    }
                    aria-label={`Remover ponto ${i + 1}`}
                  >
                    Remover
                  </Button>
                </Box>
              </Box>
              <TextField
                label="Seção"
                value={p.section}
                onChange={(e) => patch(i, { section: e.target.value })}
                inputProps={{ maxLength: 100 }}
                disabled={busy}
                fullWidth
              />
              <TextField
                multiline
                minRows={2}
                label="Pergunta ou ponto a observar"
                value={p.text}
                onChange={(e) => patch(i, { text: e.target.value })}
                inputProps={{ maxLength: 500 }}
                disabled={busy}
                required
                fullWidth
              />
              <TextField
                multiline
                minRows={2}
                label="Orientação sobre evidências (opcional)"
                value={p.hint}
                onChange={(e) => patch(i, { hint: e.target.value })}
                inputProps={{ maxLength: 1500 }}
                disabled={busy}
                fullWidth
              />
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                Alternativas de resposta
              </Typography>
              {p.options.map((o, j) => (
                <Box
                  key={j}
                  sx={{ display: 'flex', gap: '8px', alignItems: 'center' }}
                >
                  <TextField
                    label={`Alternativa ${j + 1}`}
                    value={o}
                    onChange={(e) =>
                      patch(i, {
                        options: p.options.map((v, index) =>
                          index === j ? e.target.value : v,
                        ),
                      })
                    }
                    inputProps={{ maxLength: 150 }}
                    required
                    disabled={busy}
                    fullWidth
                  />
                  <IconButton
                    disabled={busy || p.options.length <= 2}
                    aria-label={`Remover alternativa ${j + 1} do ponto ${i + 1}`}
                    onClick={() =>
                      patch(i, {
                        options: p.options.filter((_, index) => index !== j),
                      })
                    }
                  >
                    <CloseRounded fontSize="small" />
                  </IconButton>
                </Box>
              ))}
              <Button
                disabled={busy || p.options.length >= 10}
                onClick={() => patch(i, { options: [...p.options, ''] })}
                sx={{ alignSelf: 'flex-start' }}
              >
                Adicionar alternativa
              </Button>
              <Typography variant="caption">
                O preenchimento terá um campo opcional de observação e
                referência de evidência para este ponto.
              </Typography>
            </Box>
          ))}
          <Button
            disabled={busy || definition.points.length >= 30}
            onClick={() =>
              setDefinition((d) => ({
                ...d,
                points: [...d.points, newPoint()],
              }))
            }
            sx={{ alignSelf: 'flex-start' }}
          >
            Adicionar ponto de verificação
          </Button>
          <FormControlLabel
            control={
              <Checkbox
                checked={saveAsModel}
                onChange={(e) => setSaveAsModel(e.target.checked)}
                disabled={busy}
              />
            }
            label="Guardar também como modelo reutilizável na biblioteca"
          />
        </Box>
      </DialogContent>
      <DialogActions
        sx={{
          p: '20px',
          borderTop: '1px solid',
          borderColor: 'divider',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <Typography variant="caption" sx={{ flex: '1 1 230px' }}>
          Cria e vincula a verificação a esta etapa. Não envia convites nem
          altera a avaliação de eficácia.
        </Typography>
        <Button disabled={busy} onClick={onClose}>
          Cancelar
        </Button>
        <Button
          disabled={busy || !valid}
          onClick={() => void save()}
          sx={{ fontWeight: 700 }}
        >
          {busy ? 'Criando…' : 'Criar e vincular verificação'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
