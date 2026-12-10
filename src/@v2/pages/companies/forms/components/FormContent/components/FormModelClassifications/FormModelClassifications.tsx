import LabelOutlinedIcon from '@mui/icons-material/LabelOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { api } from 'core/services/apiClient';
export const formatLabels: Record<string, string> = {
  QUESTIONNAIRE: 'Questionário tradicional',
  CHECKLIST: 'Checklist',
};
export const purposeLabels: Record<string, string> = {
  GENERAL: 'Formulário simples',
  PSYCHOSOCIAL: 'Avaliação de riscos psicossociais',
  ORGANIZATIONAL_CLIMATE: 'Clima organizacional',
  CONTROL_MEASURE: 'Implantação e acompanhamento de medidas de controle',
};
type Model = {
  id: string;
  name: string;
  format: string;
  purpose: string;
  tags: string[];
  canEdit: boolean;
};
export function FormModelClassifications({
  companyId,
  onTags,
  onLabels,
  onSaved,
}: {
  onLabels: (labels: Record<string, string>) => void;
  onSaved: () => void;
  companyId: string;
  onTags: (tags: string[]) => void;
}) {
  const [models, setModels] = useState<Model[]>([]),
    [open, setOpen] = useState(false),
    [id, setId] = useState(''),
    [format, setFormat] = useState('QUESTIONNAIRE'),
    [purpose, setPurpose] = useState('GENERAL'),
    [tags, setTags] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      const r = await api.get<{ models: Model[] }>(
        `/v2/companies/${companyId}/forms/classifications`,
      );
      setModels(r.data.models);
      onTags([...new Set(r.data.models.flatMap((m) => m.tags))].sort());
      onLabels(
        Object.fromEntries(
          r.data.models.map((m) => [
            m.id,
            `${formatLabels[m.format] ?? m.format} · ${purposeLabels[m.purpose] ?? m.purpose}${m.tags.length ? ' · ' + m.tags.join(', ') : ''}`,
          ]),
        ),
      );
      setError('');
    } catch {
      setError('Não foi possível carregar as categorias dos modelos.');
    }
  }, [companyId, onLabels, onTags]);
  useEffect(() => {
    void load();
  }, [load]);
  const choose = (id: string) => {
    setId(id);
    const m = models.find((m) => m.id === id);
    setFormat(m?.format ?? 'QUESTIONNAIRE');
    setPurpose(m?.purpose ?? 'GENERAL');
    setTags(m?.tags.join(', ') ?? '');
  };
  const save = async () => {
    setBusy(true);
    try {
      await api.patch(
        `/v2/companies/${companyId}/forms/classifications/${id}`,
        {
          format,
          purpose,
          tags: [
            ...new Set(
              tags
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean),
            ),
          ],
        },
      );
      await load();
      setOpen(false);
      onSaved();
    } catch {
      setError(
        'Não foi possível salvar a classificação. Verifique sua permissão e as etiquetas.',
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <Box
      sx={{
        ...hierarchyEditorFieldsSx,
        '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        '& .MuiTypography-root': { color: 'text.primary' },
      }}
    >
      <Box sx={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <SActionButton
          data-action-button
          appearance="command"
          startIcon={<LabelOutlinedIcon />}
          sx={{ height: '30px', minHeight: '30px' }}
          onClick={() => {
            choose('');
            setOpen(true);
          }}
        >
          Classificar modelos
        </SActionButton>
      </Box>
      {error && (
        <Alert severity="error">
          {error}
          <Button onClick={() => void load()}>Tentar novamente</Button>
        </Alert>
      )}
      <Dialog
        open={open}
        onClose={() => {
          if (!busy) setOpen(false);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            ...hierarchyEditorFieldsSx,
            borderRadius: '28px',
            '& .MuiButton-root': {
              borderRadius: '999px',
              textTransform: 'none',
            },
            '& .MuiTypography-root': { color: 'text.primary' },
          },
        }}
      >
        <DialogTitle>Classificar modelo de formulário</DialogTitle>
        <DialogContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            pt: '16px !important',
          }}
        >
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            select
            label="Modelo"
            value={id}
            onChange={(e) => choose(e.target.value)}
          >
            {models
              .filter((m) => m.canEdit)
              .map((m) => (
                <MenuItem key={m.id} value={m.id}>
                  {m.name}
                </MenuItem>
              ))}
          </TextField>
          <TextField
            select
            label="Formato do instrumento"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
          >
            {Object.entries(formatLabels).map(([id, label]) => (
              <MenuItem key={id} value={id}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Finalidade do modelo"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
          >
            {Object.entries(purposeLabels).map(([id, label]) => (
              <MenuItem key={id} value={id}>
                {label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Assuntos separados por vírgula"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            helperText="Até 20 etiquetas, com 60 caracteres cada."
          />
          <Typography variant="body2">
            A classificação organiza a biblioteca. Ela não modifica perguntas,
            respostas, aplicações nem o cálculo técnico dos instrumentos
            psicossociais.
          </Typography>
        </DialogContent>
        <SModalButtons sx={{ p: '16px' }} mt={0}>
          <SActionButton disabled={busy} onClick={() => setOpen(false)}>
            Fechar
          </SActionButton>
          <SActionButton
            appearance="brand-heavy"
            disabled={busy || !id}
            onClick={() => void save()}
          >
            Salvar classificação
          </SActionButton>
        </SModalButtons>
      </Dialog>
    </Box>
  );
}
