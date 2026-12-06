import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { executionEvidenceControlsSx } from './execution-evidence.styles';

export type ChecklistQuestion = {
  id: string;
  text: string;
  type: string;
  required: boolean;
  section?: string;
  options: { id: string; text: string }[];
};
export const checklistControlsSx = executionEvidenceControlsSx;

export function ChecklistReviewDialog({
  open,
  name,
  instructions,
  questions,
  draft,
  busy,
  error,
  onChange,
  onClose,
  onSave,
}: {
  open: boolean;
  name: string;
  instructions: string;
  questions: ChecklistQuestion[];
  draft: Record<string, string>;
  busy: boolean;
  error: string;
  onChange: (id: string, value: string) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const checks = questions.filter((q) => q.type === 'RADIO');
  const completed = checks.filter((q) => !!draft[q.id]).length;
  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
      maxWidth="md"
      fullWidth
      aria-labelledby="coordinator-checklist-title"
      PaperProps={{
        sx: {
          borderRadius: '32px',
          m: { xs: '12px', sm: '24px' },
          width: { xs: 'calc(100% - 24px)', sm: 'calc(100% - 48px)' },
          maxHeight: 'calc(100% - 24px)',
          backgroundImage: 'none',
          ...checklistControlsSx,
        },
      }}
    >
      <DialogTitle
        component="div"
        sx={{ p: { xs: '20px', sm: '28px' }, pb: '16px !important' }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <Typography
              variant="overline"
              sx={{ color: 'text.secondary !important' }}
            >
              Execução e evidências
            </Typography>
            <Typography
              id="coordinator-checklist-title"
              component="h2"
              sx={{
                fontSize: { xs: '21px', sm: '25px' },
                fontWeight: 700,
                lineHeight: 1.3,
              }}
            >
              Verificação interna do coordenador
            </Typography>
            <Typography
              variant="body2"
              sx={{ mt: '8px', color: 'text.secondary !important' }}
            >
              {name}
            </Typography>
          </Box>
          <IconButton
            aria-label="Fechar checklist"
            onClick={onClose}
            disabled={busy}
            sx={{ borderRadius: '50%' }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px', mt: '16px' }}>
          <Chip size="small" label="Preenchimento pelo coordenador" />
          <Chip
            size="small"
            variant="outlined"
            label={`${completed} de ${checks.length} verificações preenchidas`}
          />
        </Box>
      </DialogTitle>
      <DialogContent sx={{ px: { xs: '20px', sm: '28px' }, pb: '24px' }}>
        <Typography variant="body2" sx={{ mb: '20px', lineHeight: 1.6 }}>
          Registre o que você conferiu e as referências das evidências. Este
          checklist não é enviado aos trabalhadores. O registro de respostas não
          aprova a eficácia automaticamente.
        </Typography>
        {instructions && (
          <Typography
            variant="body2"
            sx={{ mb: '20px', whiteSpace: 'pre-wrap' }}
          >
            {instructions}
          </Typography>
        )}
        {error && (
          <Alert severity="error" sx={{ borderRadius: '20px', mb: '16px' }}>
            {error}
          </Alert>
        )}
        {checks.map((q, index) => {
          const position = questions.findIndex((x) => x.id === q.id);
          const notes = questions.slice(
            position + 1,
            questions.findIndex((x, i) => i > position && x.type === 'RADIO') <
              0
              ? undefined
              : questions.findIndex(
                  (x, i) => i > position && x.type === 'RADIO',
                ),
          );
          return (
            <Box key={q.id}>
              {(index === 0 || q.section !== checks[index - 1]?.section) && (
                <Typography
                  component="h3"
                  sx={{
                    fontWeight: 700,
                    fontSize: '16px',
                    mt: index ? '28px' : 0,
                    mb: '12px',
                  }}
                >
                  {q.section || 'Verificações'}
                </Typography>
              )}
              <Box
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '24px',
                  p: { xs: '16px', sm: '20px' },
                  mb: '12px',
                }}
              >
                <Typography
                  component="h4"
                  sx={{
                    fontSize: '15px',
                    fontWeight: 700,
                    lineHeight: 1.5,
                    mb: '20px',
                  }}
                >
                  {index + 1}. {q.text}
                </Typography>
                <TextField
                  select
                  label="Resultado da verificação"
                  value={draft[q.id] ?? ''}
                  onChange={(e) => onChange(q.id, e.target.value)}
                  fullWidth
                  required={q.required}
                  disabled={busy}
                  SelectProps={{
                    MenuProps: {
                      PaperProps: {
                        sx: {
                          borderRadius: '20px',
                          mt: '4px',
                          '& .MuiMenuItem-root': {
                            whiteSpace: 'normal',
                            borderRadius: '12px',
                            mx: '6px',
                            my: '2px',
                          },
                        },
                      },
                    },
                  }}
                >
                  {q.options.map((o) => (
                    <MenuItem key={o.id} value={o.id}>
                      {o.text}
                    </MenuItem>
                  ))}
                </TextField>
                {notes.map((note) => (
                  <Box key={note.id} sx={{ mt: '20px' }}>
                    <Typography
                      variant="body2"
                      sx={{
                        mb: '16px',
                        color: 'text.secondary !important',
                        lineHeight: 1.5,
                      }}
                    >
                      {note.text.replace(
                        /^Observação e referência de evidência — item \d+\.\s*/,
                        '',
                      )}
                    </Typography>
                    <TextField
                      multiline
                      minRows={2}
                      label="Observação / evidência (opcional)"
                      fullWidth
                      disabled={busy}
                      value={draft[note.id] ?? ''}
                      onChange={(e) => onChange(note.id, e.target.value)}
                      inputProps={{ maxLength: 2000 }}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          );
        })}
      </DialogContent>
      <DialogActions
        sx={{
          borderTop: '1px solid',
          borderColor: 'divider',
          px: { xs: '20px', sm: '28px' },
          py: '16px',
          gap: '8px',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
        }}
      >
        <Typography
          variant="caption"
          sx={{ flex: '1 1 200px', color: 'text.secondary !important' }}
        >
          Cada salvamento acrescenta uma revisão e preserva o histórico.
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <Button disabled={busy} onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={
              busy ||
              !checks.length ||
              questions.some((q) => q.required && !draft[q.id])
            }
            onClick={onSave}
          >
            {busy ? 'Salvando…' : 'Salvar revisão'}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
