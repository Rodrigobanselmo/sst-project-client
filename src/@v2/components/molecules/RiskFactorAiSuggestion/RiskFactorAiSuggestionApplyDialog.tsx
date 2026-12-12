import { roundedModalSurfaceSx } from 'components/molecules/SModal/rounded-modal.styles';
import { SModalButtons } from 'components/molecules/SModal';
import { FC, useState } from 'react';

import {
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
  Typography,
} from '@mui/material';

export type RiskFactorAiSuggestionApplyMode = 'fill-empty' | 'replace-all';

type RiskFactorAiSuggestionApplyDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: (mode: RiskFactorAiSuggestionApplyMode) => void;
};

export const RiskFactorAiSuggestionApplyDialog: FC<
  RiskFactorAiSuggestionApplyDialogProps
> = ({ open, onClose, onConfirm }) => {
  const [mode, setMode] =
    useState<RiskFactorAiSuggestionApplyMode>('fill-empty');

  return (
    <Dialog
      PaperProps={{ sx: roundedModalSurfaceSx }}
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ px: 8, pt: 8, pb: 4, color: 'text.primary' }}>
        Aplicar sugestão da IA
      </DialogTitle>
      <DialogContent sx={{ px: 8 }}>
        <Typography variant="body2" color="text.secondary">
          Já existem valores em Risco, Sintomas, Região atingida, Vias de
          absorção / entrada no organismo ou Severidade. A sugestão permanece no
          formulário até o salvamento manual. O subtipo sugerido preenche apenas
          um campo vazio e preserva sua seleção atual.
        </Typography>
        <RadioGroup
          value={mode}
          onChange={(event) =>
            setMode(event.target.value as RiskFactorAiSuggestionApplyMode)
          }
          sx={{
            mt: 6,
            '& .MuiFormControlLabel-label': { color: 'text.primary' },
          }}
        >
          <FormControlLabel
            value="fill-empty"
            control={<Radio />}
            label={
              <Typography color="text.primary">
                Preencher somente campos vazios
              </Typography>
            }
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ pl: 14, mb: 6 }}
          >
            Preserva integralmente o que já está preenchido, inclusive a
            severidade. Não concatena textos e não altera os demais campos do
            formulário.
          </Typography>
          <FormControlLabel
            value="replace-all"
            control={<Radio />}
            label={
              <Typography color="text.primary">
                Atualizar todos os campos
              </Typography>
            }
          />
          <Typography variant="caption" color="text.secondary" sx={{ pl: 14 }}>
            Substitui risco, sintomas, região atingida, vias de absorção e
            severidade pela sugestão. Esta opção exige confirmação.
          </Typography>
        </RadioGroup>
      </DialogContent>
      <SModalButtons
        onClose={onClose}
        sx={{ px: 8, pb: 8, pt: 6, flexWrap: 'wrap' }}
        buttons={[
          { text: 'Cancelar', onClick: onClose },
          {
            text:
              mode === 'replace-all'
                ? 'Confirmar atualização'
                : 'Preencher campos vazios',
            onClick: () => onConfirm(mode),
            appearance: 'brand-heavy',
          },
        ]}
      />
    </Dialog>
  );
};
