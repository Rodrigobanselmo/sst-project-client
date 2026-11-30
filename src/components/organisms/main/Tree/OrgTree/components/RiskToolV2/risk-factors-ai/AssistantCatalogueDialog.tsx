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
export type AssistantCatalogueChoice = {
  original: string;
  canUpdateCatalogue?: boolean;
  review: AssistantCatalogueReview;
  choose: (id: string | null) => void;
};
export function AssistantCatalogueDialog({
  choice,
}: {
  choice: AssistantCatalogueChoice;
}) {
  const [showNew, setShowNew] = useState(!choice.review.existingOptions.length);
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
        <Typography color="text.secondary" variant="caption">
          Sugestão original
        </Typography>
        <Typography
          color="text.main"
          sx={{
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            mt: 2,
            mb: 8,
          }}
        >
          {choice.original}
        </Typography>
        <Typography color="text.main" fontWeight={600}>
          Cadastros existentes
        </Typography>
        <Typography
          color="text.secondary"
          variant="body2"
          sx={{ mt: 3, mb: 5 }}
        >
          Confira o significado completo e as diferenças antes de reutilizar um
          ID.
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
              onClick={() => choice.choose(option.id)}
            >
              Usar este cadastro
            </Button>
            {choice.canUpdateCatalogue && option.label.trim() !== choice.original.trim() && (
              <Button variant="outlined" sx={{ mt: 5, ml: 3 }}
                onClick={() => choice.choose(`update:${option.id}`)}>
                Atualizar com a sugestão da IA e usar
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
            <Typography
              color="text.main"
              sx={{ my: 4, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
            >
              {choice.review.suggestion}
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
              O par fica disponível no catálogo com IDs distintos. Somente o
              papel escolhido será adicionado à empresa. Uma recomendação não
              registra seu controle como implantado.
            </Alert>
            <Button
              variant="contained"
              sx={{ mt: 6 }}
              onClick={() => choice.choose('new')}
            >
              Conferir novo cadastro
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
