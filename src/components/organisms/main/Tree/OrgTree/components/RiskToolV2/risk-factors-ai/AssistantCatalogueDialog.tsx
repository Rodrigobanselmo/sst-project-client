import React, { useState } from 'react';
import { alpha, Theme } from '@mui/material/styles';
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
  promotion?: boolean;
  review: AssistantCatalogueReview;
  choose: (decision: AssistantCatalogueDecision | null) => void;
};
const glassButtonSx = {
  color: 'text.main',
  border: '1px solid',
  borderColor: 'divider',
  background: (theme: Theme) =>
    `linear-gradient(135deg, ${alpha(theme.palette.common.white, theme.palette.mode === 'dark' ? 0.1 : 0.8)}, ${alpha(theme.palette.common.white, 0.03)})`,
  backdropFilter: 'blur(12px)',
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.16), 0 2px 8px rgba(0,0,0,0.06)',
  px: 6,
  py: 4,
  lineHeight: 1.4,
  '&:hover': { bgcolor: 'action.hover', borderColor: 'text.secondary' },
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
        {choice.promotion
          ? 'Mover para a base do sistema'
          : 'Conferir sugestão no catálogo'}
      </DialogTitle>
      <DialogContent dividers sx={{ p: 10, borderColor: 'divider' }}>
        <TextField
          label={
            choice.promotion
              ? 'Texto revisado do cadastro'
              : 'Texto para criar ou atualizar o cadastro'
          }
          value={text}
          onChange={(event) => setText(event.target.value)}
          multiline
          minRows={3}
          fullWidth
          error={!validText}
          helperText={
            !validText
              ? 'Informe entre 1 e 3.000 caracteres.'
              : choice.promotion
                ? 'Ao mover, o próprio cadastro receberá o texto revisado. Ao atualizar um existente, o texto revisado será aplicado ao cadastro global escolhido. “Usar sem atualizar” mantém o texto desse cadastro global.'
                : 'O texto acima será usado ao criar um novo cadastro ou atualizar um existente. “Usar sem atualizar” mantém o texto já salvo no catálogo.'
          }
          FormHelperTextProps={{
            sx: {
              color: 'text.secondary',
              '&.Mui-error': { color: 'error.main' },
            },
          }}
          sx={{
            mb: 8,
            '& .MuiOutlinedInput-root, & .MuiOutlinedInput-notchedOutline': {
              borderRadius: '16px !important',
            },
          }}
        />
        {choice.promotion && (
          <Alert severity="info" sx={{ mb: 6, borderRadius: '12px' }}>
            Ao mover, este mesmo cadastro passa da base da empresa para a base
            do sistema, mantendo o mesmo ID e os vínculos atuais. A empresa
            continua utilizando o item, que passa a ficar disponível aos demais
            usuários. Ao escolher um cadastro global existente, o registro local
            é mantido como referência histórica associada a ele. O plano de ação
            e os valores de risco são preservados.
          </Alert>
        )}
        {control && !choice.promotion && (
          <Alert severity="warning" sx={{ mb: 6, borderRadius: '12px' }}>
            Ao usar ou criar este controle, você confirma que ele está
            implantado neste estabelecimento. Se ainda precisa ser implantado,
            registre como recomendação.
          </Alert>
        )}
        <Typography color="text.main" fontWeight={600}>
          Cadastros existentes
        </Typography>
        {choice.review.existingOptions.length > 0 ? (
          <Typography
            color="text.secondary"
            variant="body2"
            sx={{ mt: 3, mb: 5 }}
          >
            Compare as descrições e as diferenças antes de usar um cadastro
            existente.
          </Typography>
        ) : (
          <Typography
            variant="body2"
            sx={{
              mt: 3,
              mb: 5,
              fontWeight: 600,
              color: (theme) =>
                theme.palette.mode === 'dark' ? '#FADD39' : '#1565C0',
            }}
          >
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
              fontWeight={600}
              sx={{ my: 4, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
            >
              {option.label}
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {option.reason}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 4, mt: 5 }}>
              <Button
                variant="outlined"
                sx={glassButtonSx}
                onClick={() => choose(option.id)}
              >
                Usar sem atualizar
              </Button>
              {choice.canUpdateCatalogue &&
                option.label.trim() !== text.trim() && (
                  <Button
                    variant="outlined"
                    sx={{
                      ...glassButtonSx,
                      borderColor: 'primary.border',
                      '&:hover': {
                        bgcolor: 'action.hover',
                        borderColor: 'primary.border',
                      },
                    }}
                    disabled={!validText}
                    onClick={() => choose(`update:${option.id}`)}
                  >
                    Atualizar texto e usar
                  </Button>
                )}
            </Box>
          </Box>
        ))}
        {!showNew && (
          <Button
            variant="outlined"
            sx={{ ...glassButtonSx, mt: 6 }}
            onClick={() => setShowNew(true)}
          >
            {choice.promotion
              ? 'Mover este cadastro para a base do sistema'
              : 'Criar novo cadastro com o texto revisado'}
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
              {choice.promotion
                ? 'Movimentação do cadastro atual'
                : 'Proposta de novo cadastro'}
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
              {choice.promotion
                ? `Este mesmo cadastro de ${noun === 'controle' ? 'medida de controle' : noun} será movido da base da empresa para a base do sistema, com o texto revisado, mantendo seu ID e os vínculos atuais. Não será criada uma cópia independente deste item.`
                : `Será criada uma nova ${noun === 'controle' ? 'medida de controle' : noun} no catálogo com o texto revisado e vinculada a este fator de risco.`}
              {choice.kind === 'recommendation' &&
                ' Isso não registra o controle como implantado.'}
            </Alert>
            <Button
              variant="contained"
              sx={{ mt: 6 }}
              disabled={!validText}
              onClick={() => choose('new')}
            >
              {choice.promotion
                ? 'Mover para a base do sistema'
                : control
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
