import { isBenzeneRisk } from 'core/utils/benzene-assessment';
import { isAnnex13ActivityRisk } from '../annex13-wizard-flow';
import { useEffect, useRef, useState } from 'react';
import { Box, Stack, TextField, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { realActivitySuggestion } from 'core/utils/real-activity-suggestion';

export function RealActivitySuggestion({
  risk,
  row,
  exposure,
  currentText,
  onAdopt,
  onGenerate,
}: {
  risk: any;
  row: any;
  exposure?: string | null;
  currentText: string;
  onAdopt: (text: string) => void;
  onGenerate: (signal: AbortSignal) => Promise<{ paragraph: string }>;
}) {
  const proposal = realActivitySuggestion(risk, row, exposure);
  const [source, setSource] = useState('');
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(false);
  const [ignored, setIgnored] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  const signature = JSON.stringify([proposal.text, currentText]);
  const current = useRef({ facts: signature, text: currentText });
  current.current = { facts: signature, text: currentText };
  const stale = !!draft && source !== signature;
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    request.current?.abort();
    setLoading(false);
    setError('');
  }, [proposal.text, currentText]);
  const generate = async () => {
    if (loading) return;
    const controller = new AbortController();
    request.current?.abort();
    request.current = controller;
    const input = { ...current.current };
    setLoading(true);
    setError('');
    try {
      const result = await onGenerate(controller.signal);
      if (
        controller.signal.aborted ||
        current.current.facts !== input.facts ||
        current.current.text !== input.text
      )
        return;
      if (
        typeof result.paragraph !== 'string' ||
        !result.paragraph.trim() ||
        result.paragraph.length > 4000 ||
        /[\r\n<>]/.test(result.paragraph)
      )
        throw Error('invalid');
      setSource(input.facts);
      setDraft(result.paragraph);
      setEditing(false);
      setMessage(
        'Revise o parágrafo antes de adotá-lo. O texto atual foi mantido.',
      );
    } catch (error: any) {
      if (!controller.signal.aborted)
        setError(
          typeof error?.response?.data?.message === 'string'
            ? error.response.data.message
            : 'Não foi possível gerar a sugestão. O texto atual foi preservado.',
        );
    } finally {
      if (request.current === controller) setLoading(false);
    }
  };
  const valid = !!draft.trim() && draft.length <= 8000 && !stale && !loading;
  const adopt = () => {
    if (!valid) return;
    setSource(JSON.stringify([proposal.text, draft]));
    onAdopt(draft);
    setMessage(
      'Sugestão adotada. Você pode ajustar o campo Atividade real antes de salvar.',
    );
  };
  const canDescribeCurrent = (isAnnex13ActivityRisk(risk) || isBenzeneRisk(risk)) && !!currentText.trim();
  if (!proposal.text && !canDescribeCurrent)
    return (
      <Typography variant="body2" color="text.secondary">
        {proposal.missing}
      </Typography>
    );
  return (
    <Box
      component="section"
      aria-label="Sugestão de atividade real"
      sx={{
        p: 8,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '20px',
        minWidth: 0,
      }}
    >
      <Stack spacing={6}>
        <Typography color="text.primary" fontWeight={400}>
          Sugestão de atividade real com IA
        </Typography>
        {ignored ? (
          <>
            <Typography variant="body2" color="text.primary">
              Sugestão ignorada. O texto da atividade real foi mantido.
            </Typography>
            <SActionButton
              onClick={() => {
                setIgnored(false);
                setMessage('');
              }}
            >
              Mostrar sugestão
            </SActionButton>
          </>
        ) : (
          <>
            <Typography variant="body2" color="text.secondary">
              Descreva o trabalho de forma direta: tarefa, objeto e forma de execução.
              No Anexo 13, frequência, controles e classificação de risco são tratados
              nos campos próprios e na fundamentação. Revise os fatos antes de usar
              a sugestão; salve a avaliação para gravar a alteração.
            </Typography>
            {!!source && (
              <Stack
                component="section"
                aria-label="Atividade sugerida pela IA"
                spacing={4}
                sx={{
                  p: 8,
                  border: '1px solid',
                  borderColor: 'primary.main',
                  borderLeftWidth: '4px',
                  borderRadius: '16px',
                }}
              >
                <Typography
                  component="h3"
                  sx={(theme) => ({
                    color:
                      theme.palette.mode === 'dark'
                        ? 'primary.main'
                        : 'text.primary',
                    fontWeight: 700,
                    fontSize: '1rem',
                    m: 0,
                  })}
                >
                  Atividade sugerida pela IA:
                </Typography>
                {editing ? (
                  <TextField
                    fullWidth
                    multiline
                    minRows={4}
                    maxRows={10}
                    label="Editar sugestão de atividade real"
                    value={draft}
                    onChange={(event) => {
                      setDraft(event.target.value);
                      setMessage('');
                    }}
                    error={draft.length > 8000}
                    helperText={
                      draft.length > 8000
                        ? 'Reduza o texto para até 8.000 caracteres antes de adotar.'
                        : 'Esta edição ainda não altera o campo Atividade real.'
                    }
                    inputProps={{ maxLength: 8000 }}
                    size="small"
                  />
                ) : (
                  <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                  >
                    {draft}
                  </Typography>
                )}
              </Stack>
            )}
            {stale && (
              <Typography variant="body2" color="text.primary">
                Os dados cadastrados mudaram. Atualize a sugestão antes de
                adotá-la.
              </Typography>
            )}
            <Stack direction="row" gap={4} flexWrap="wrap">
              <SActionButton loading={loading} onClick={generate}>
                {loading
                  ? 'Gerando sugestão…'
                  : draft
                    ? 'Gerar nova sugestão com IA'
                    : 'Gerar sugestão com IA'}
              </SActionButton>
              <SActionButton
                disabled={!valid || draft === currentText}
                onClick={adopt}
              >
                Usar sugestão
              </SActionButton>
              <SActionButton
                disabled={!source || loading}
                onClick={() => setEditing((value) => !value)}
              >
                {editing ? 'Ver prévia da sugestão' : 'Editar sugestão'}
              </SActionButton>
              <SActionButton
                disabled={!source || loading}
                onClick={() => {
                  request.current?.abort();
                  setLoading(false);
                  setIgnored(true);
                  setMessage('');
                }}
              >
                Ignorar sugestão
              </SActionButton>
            </Stack>
            {error && (
              <Typography variant="body2" color="error" role="alert">
                {error}
              </Typography>
            )}
            {message && (
              <Typography variant="body2" color="text.primary" role="status">
                {message}
              </Typography>
            )}
          </>
        )}
      </Stack>
    </Box>
  );
}
