import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  TextField,
} from '@mui/material';
export type AssistantCatalogueReview = {
  status: 'REVISED' | 'UNCHANGED' | 'NEEDS_CONTEXT';
  suggestion: string | null;
  note: string;
  existingOptions: {
    id: string;
    label: string;
    reason: string;
    system: boolean;
    role: string;
    classification: string;
  }[];
};
export type AssistantCatalogueDecision = { id: string; text: string };
export type AssistantCatalogueChoice = {
  kind: 'source' | 'recommendation' | 'control';
  original: string;
  canUpdateCatalogue?: boolean;
  review: AssistantCatalogueReview;
  choose: (decision: AssistantCatalogueDecision | null) => void;
};
export function AssistantCatalogueDialog({
  choice,
}: {
  choice: AssistantCatalogueChoice;
}) {
  const [showNew, setShowNew] = useState(!choice.review.existingOptions.length);
  const [text, setText] = useState(choice.review.suggestion || choice.original);
  const validText = text.trim().length > 0 && text.trim().length <= 3000;
  const control = choice.kind === 'control';
  const noun =
    choice.kind === 'source'
      ? 'fonte geradora'
      : control
        ? 'controle'
        : 'recomendação';
  const choose = (id: string) => choice.choose({ id, text: text.trim() });
  return (
    <Dialog
      open
      fullWidth
      maxWidth="sm"
      onClose={() => choice.choose(null)}
      PaperProps={{
        sx: {
          borderRadius: '24px',
          m: '12px',
          width: 'calc(100% - 24px)',
          maxHeight: 'calc(100dvh - 24px)',
          color: 'text.main',
          bgcolor: 'background.paper',
          '& button': { borderRadius: '999px', textTransform: 'none' },
        },
      }}
      aria-labelledby="assistant-catalogue-title"
    >
      <DialogTitle
        id="assistant-catalogue-title"
        sx={{
          p: 10,
          color: 'text.main',
          fontWeight: 600,
          fontSize: { xs: 20, sm: 24 },
        }}
      >
        Conferir sugestão no catálogo
      </DialogTitle>
      <DialogContent dividers sx={{ p: 10, borderColor: 'divider' }}>
        {choice.original.trim() !== (choice.review.suggestion || '').trim() && (
          <Box sx={{ mb: 6 }}>
            <Typography color="text.secondary" variant="caption">
              Sugestão original da IA
            </Typography>
            <Typography
              color="text.main"
              sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
            >
              {choice.original}
            </Typography>
          </Box>
        )}
        <TextField
          label="Texto para criar ou atualizar o cadastro"
          value={text}
          onChange={(event) => setText(event.target.value)}
          multiline
          minRows={3}
          fullWidth
          error={!validText}
          helperText={
            !validText
              ? 'Informe entre 1 e 3.000 caracteres.'
              : 'Você pode ajustar o texto. Usar um cadastro existente mantém a descrição dele.'
          }
          sx={{
            mb: 8,
            '& .MuiOutlinedInput-root, & .MuiOutlinedInput-notchedOutline': {
              borderRadius: '16px !important',
            },
          }}
        />
        {control && (
          <Alert severity="warning" sx={{ mb: 6, borderRadius: '12px' }}>
            Ao usar ou criar este controle, você confirma que ele está
            implantado neste estabelecimento. Se ainda precisa ser implantado,
            registre como recomendação.
          </Alert>
        )}
        <Typography color="text.main" fontWeight={600}>
          Cadastros existentes
        </Typography>
        <Typography
          color="text.secondary"
          variant="body2"
          sx={{ mt: 3, mb: 5 }}
        >
          Compare as descrições e as diferenças antes de usar um cadastro
          existente.
        </Typography>
        {!choice.review.existingOptions.length && (
          <Typography color="text.secondary" variant="body2">
            Nenhum cadastro suficientemente compatível foi encontrado.
          </Typography>
        )}
        {choice.review.existingOptions.map((option) => (
          <Box
            key={option.id}
            sx={{
              mt: 5,
              p: 7,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '16px',
              bgcolor: 'action.hover',
            }}
          >
            <Typography color="text.secondary" variant="caption">
              {option.system ? 'Catálogo global' : 'Cadastro da empresa'} ·{' '}
              {option.classification}
            </Typography>
            <Typography
              color="text.main"
              sx={{ my: 4, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
            >
              {option.label}
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {option.reason}
            </Typography>
            <Button
              variant="outlined"
              sx={{ mt: 5, color: 'text.main', borderColor: 'divider' }}
              onClick={() => choose(option.id)}
            >
              {control ? 'Usar e confirmar que existe' : 'Usar este cadastro'}
            </Button>
            {choice.canUpdateCatalogue &&
              option.label.trim() !== text.trim() && (
                <Button
                  variant="outlined"
                  sx={{ mt: 5, ml: 3 }}
                  disabled={!validText}
                  onClick={() => choose(`update:${option.id}`)}
                >
                  Atualizar com o texto revisado e usar
                </Button>
              )}
          </Box>
        ))}
        {!showNew && (
          <Button
            variant="text"
            sx={{ mt: 6, color: 'text.main' }}
            onClick={() => setShowNew(true)}
          >
            Nenhuma opção atende ao cenário
          </Button>
        )}
        {showNew && (
          <Box
            sx={{
              mt: 8,
              p: 7,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '16px',
            }}
          >
            <Typography color="text.main" fontWeight={600}>
              Proposta de novo cadastro
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {choice.review.note}
            </Typography>
            <Alert
              icon={false}
              severity="info"
              sx={{
                mt: 5,
                borderRadius: '12px',
                bgcolor: 'action.hover',
                color: 'text.main',
              }}
            >
              Será criada uma nova{' '}
              {noun === 'controle' ? 'medida de controle' : noun} no catálogo
              com o texto revisado e vinculada a este fator de risco.
              {choice.kind === 'recommendation' &&
                ' Isso não registra o controle como implantado.'}
            </Alert>
            <Button
              variant="contained"
              sx={{ mt: 6 }}
              disabled={!validText}
              onClick={() => choose('new')}
            >
              {control
                ? 'Criar controle e confirmar que existe'
                : choice.kind === 'source'
                  ? 'Criar fonte e vincular'
                  : 'Criar recomendação e vincular'}
            </Button>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 8 }}>
        <Button sx={{ color: 'text.main' }} onClick={() => choice.choose(null)}>
          Cancelar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
