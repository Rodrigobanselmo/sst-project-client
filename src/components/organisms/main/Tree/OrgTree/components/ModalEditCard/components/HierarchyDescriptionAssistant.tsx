import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { DescriptionTextActions } from '@v2/components/molecules/DescriptionTextActions/DescriptionTextActions';
import { SModalButtons } from 'components/molecules/SModal';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useAudioRecorder } from '@v2/features/ai-chat/hooks/use-audio-recorder';
import { useSnackbar } from 'notistack';
import MicNoneIcon from '@mui/icons-material/MicNone';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import {
  OrganizationalDescriptionInput,
  suggestHierarchyDescription,
} from '@v2/services/enterprise/hierarchy/suggest-description/suggest-description.service';

export const HIERARCHY_DESCRIPTION_RH_NOTICE =
  'Importante: esta descrição foi elaborada com auxílio de inteligência artificial. Solicite ao RH ou ao responsável da empresa a validação das informações antes de utilizá-las em documentos oficiais.';

type Props = {
  inline?: boolean;
  companyId: string;
  unavailableMessage?: string;
  input?: OrganizationalDescriptionInput;
  description: string;
  onApply: (description: string) => void;
};

export function HierarchyDescriptionAssistant({
  inline = false,
  companyId,
  unavailableMessage = 'Informe o nome e salve os vínculos superiores para usar a IA.',
  input,
  description,
  onApply,
}: Props) {
  const recorder = useAudioRecorder();
  const { enqueueSnackbar } = useSnackbar();
  const [guidance, setGuidance] = useState('');
  const audioBusy = recorder.state !== 'idle';
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [suggestion, setSuggestion] = useState('');
  const [error, setError] = useState('');
  const [replacementFor, setReplacementFor] = useState<string | null>(null);
  const sequence = useRef(0);
  const signature = JSON.stringify([companyId, input]);
  useEffect(() => {
    recorder.cancelRecording();
    setGuidance('');
    setOpen(false);
    setBusy(false);
    setSuggestion('');
    setError('');
    setReplacementFor(null);
    sequence.current++;
    return () => {
      sequence.current++;
    };
  }, [signature]);
  const close = () => {
    sequence.current++;
    recorder.cancelRecording();
    setGuidance('');
    setOpen(false);
    setBusy(false);
    setSuggestion('');
    setError('');
    setReplacementFor(null);
  };
  const generate = async () => {
    if (!input || !companyId || busy || audioBusy || guidance.length > 2000)
      return;
    const request = ++sequence.current;
    setOpen(true);
    setBusy(true);
    setSuggestion('');
    setError('');
    setReplacementFor(null);
    try {
      const result = await suggestHierarchyDescription(companyId, {
        ...input,
        ...(guidance.trim() ? { additionalGuidance: guidance.trim() } : {}),
      });
      if (request !== sequence.current) return;
      if (!result.description?.trim()) throw Error('empty');
      setSuggestion(result.description);
    } catch (e: unknown) {
      if (request !== sequence.current) return;
      const status = (e as { response?: { status?: number } })?.response
        ?.status;
      setError(
        status === 403
          ? 'Você não tem autorização para editar este elemento.'
          : status === 400 || status === 404
            ? 'Salve o elemento e confira o estabelecimento e os vínculos antes de gerar a descrição.'
            : 'Não foi possível gerar a descrição. O texto atual foi preservado.',
      );
    } finally {
      if (request === sequence.current) setBusy(false);
    }
  };
  const transcribe = async () => {
    const current = sequence.current;
    const text = await recorder.stopRecording();
    if (current !== sequence.current || !text?.trim()) return;
    setGuidance((previous) =>
      [previous.trim(), text.trim()].filter(Boolean).join(' '),
    );
  };
  const apply = () => {
    if (!suggestion || busy) return;
    if (description.trim() && replacementFor !== description) {
      setReplacementFor(description);
      return;
    }
    onApply(suggestion);
    enqueueSnackbar(HIERARCHY_DESCRIPTION_RH_NOTICE, {
      variant: 'info',
      autoHideDuration: 15000,
    });
    close();
  };
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: inline ? 'flex-start' : 'flex-end',
        mb: inline ? 0 : 2,
        gap: 1,
        flexWrap: 'wrap',
      }}
    >
      {!input && (
        <Box component="span" sx={{ fontSize: 12, color: 'text.secondary' }}>
          {unavailableMessage}
        </Box>
      )}
      <SActionButton
        size="small"
        appearance="brand-icon"
        startIcon={<AutoAwesomeOutlinedIcon />}
        disabled={!companyId || !input || busy}
        onClick={() => setOpen(true)}
      >
        Gerar descrição com IA
      </SActionButton>
      <Dialog
        open={open}
        onClose={close}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: { borderRadius: '24px', backgroundImage: 'none' },
        }}
        sx={(theme) =>
          theme.palette.mode === 'dark'
            ? {
                '& .MuiInputBase-root': { borderRadius: '20px' },
                '& .MuiDialogTitle-root': { color: theme.palette.text.primary },
                '& .MuiFormHelperText-root:not(.Mui-error)': {
                  color: theme.palette.text.secondary,
                },
                '& .MuiFormHelperText-root.Mui-error': {
                  color: theme.palette.error.light,
                },
                '& .MuiAlert-message': { color: theme.palette.text.primary },
              }
            : null
        }
      >
        <DialogTitle>Sugestão de descrição</DialogTitle>
        <DialogContent>
          <TextField
            label="Orientações para a descrição"
            placeholder="Ex.: esse soldador trabalha principalmente com solda estanho em componentes eletrônicos."
            value={guidance}
            onChange={(event) => setGuidance(event.target.value)}
            inputProps={{ maxLength: 2000 }}
            disabled={busy || audioBusy}
            multiline
            minRows={2}
            fullWidth
            margin="normal"
            error={guidance.length > 2000}
            helperText={
              guidance.length > 2000
                ? 'Reduza as orientações para até 2000 caracteres antes de gerar.'
                : 'Opcional. Referência para a proposta; não é uma entrevista formal.'
            }
          />
          {recorder.error && <Alert severity="error">{recorder.error}</Alert>}
          {recorder.state === 'idle' && (
            <SActionButton
              size="small"
              appearance="glass"
              startIcon={<MicNoneIcon />}
              disabled={busy}
              onClick={() => void recorder.startRecording()}
            >
              Gravar orientação por voz
            </SActionButton>
          )}
          {recorder.state === 'recording' && (
            <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              <SActionButton
                size="small"
                appearance="brand-light"
                onClick={() => void transcribe()}
              >
                Parar e transcrever
              </SActionButton>
              <SActionButton
                size="small"
                appearance="glass"
                onClick={recorder.cancelRecording}
              >
                Cancelar gravação
              </SActionButton>
            </Box>
          )}
          {recorder.state === 'transcribing' && (
            <Alert severity="info" role="status">
              Transcrevendo orientação…
            </Alert>
          )}

          {busy && (
            <Alert severity="info" role="status">
              Gerando proposta de descrição…
            </Alert>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          {!!suggestion && (
            <>
              <Alert severity="info" sx={{ mb: 2 }}>
                Revise a proposta. Aplicar preenche apenas Descrição; o
                salvamento continua sendo feito no formulário.
              </Alert>
              <TextField
                label="Descrição sugerida"
                value={suggestion}
                multiline
                fullWidth
                minRows={4}
                InputProps={{ readOnly: true }}
              />
              <DescriptionTextActions
                text={suggestion}
                label="descrição sugerida"
                contextKey={signature}
                active={open}
              />
            </>
          )}
          {replacementFor !== null && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Já existe uma descrição. Confirme a substituição. A descrição de
              entrevista será preservada.
            </Alert>
          )}
        </DialogContent>
        <SModalButtons
          sx={{ px: 6, pb: 6 }}
          buttons={[
            { text: 'Cancelar', onClick: close, appearance: 'brand-light' },
            {
              text: error
                ? 'Tentar novamente'
                : suggestion
                  ? 'Gerar nova proposta'
                  : 'Gerar proposta',
              onClick: () => void generate(),
              disabled:
                busy ||
                audioBusy ||
                guidance.length > 2000 ||
                !input ||
                !companyId,
              appearance: suggestion ? 'glass' : 'brand-heavy',
            },
            {
              text:
                replacementFor !== null
                  ? 'Confirmar substituição'
                  : 'Aplicar descrição',
              onClick: apply,
              disabled: busy || audioBusy || !suggestion,
              appearance: suggestion ? 'brand-heavy' : 'glass',
            },
          ]}
        />
      </Dialog>
    </Box>
  );
}
