import { examRiskRuleDialogSx } from '../exam-risk-rule-presentation.styles';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { FC, useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material';
import { EXAM_RISK_RULE_APPLY_CONFIRM_TEXT } from '@v2/services/medicine/exam-risk-rule/service/exam-risk-rule-maintenance.service';

type Props = {
  open: boolean;
  isApplying: boolean;
  summary: {
    create: number;
    update: number;
  };
  onClose: () => void;
  onConfirm: () => void;
};

const SummaryRow: FC<{ label: string; value: number }> = ({ label, value }) => (
  <Box display="flex" justifyContent="space-between">
    <Typography variant="body2" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body2" fontWeight={600}>
      {value}
    </Typography>
  </Box>
);

export const ExamRiskRuleApplyConfirmDialog: FC<Props> = ({
  open,
  isApplying,
  summary,
  onClose,
  onConfirm,
}) => {
  const [text, setText] = useState('');

  useEffect(() => {
    if (!open) setText('');
  }, [open]);

  const isMatch = text.trim() === EXAM_RISK_RULE_APPLY_CONFIRM_TEXT;

  return (
    <Dialog
      sx={examRiskRuleDialogSx}
      open={open}
      onClose={isApplying ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Aplicar curadoria Risco × Exame</DialogTitle>
      <DialogContent dividers>
        <Box display="flex" flexDirection="column" gap={2}>
          <Box display="flex" flexDirection="column" gap={0.5}>
            <SummaryRow label="Linhas a criar" value={summary.create} />
            <SummaryRow label="Linhas a atualizar" value={summary.update} />
          </Box>

          <Alert severity="info">
            A aplicação grava somente na biblioteca global MASTER
            (PcmsoExamRiskRule e PcmsoExamRiskRuleExam). Nada é aplicado em
            empresas. ExamToRisk, exames de empresas, PCMSO, Tabela 27 oficial,
            eSocial/XML, S-2220/S-2240, Exam, RiskFactors e RiskSubType não são
            alterados.
          </Alert>

          <Box>
            <Typography variant="body2" gutterBottom>
              Para confirmar, digite{' '}
              <strong>{EXAM_RISK_RULE_APPLY_CONFIRM_TEXT}</strong>:
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={EXAM_RISK_RULE_APPLY_CONFIRM_TEXT}
              disabled={isApplying}
              autoComplete="off"
            />
          </Box>
        </Box>
      </DialogContent>
      <SModalButtons
        mt={0}
        p={6}
        sx={{ px: 3, py: 1.5 }}
        buttons={[
          { text: 'Cancelar', onClick: onClose, disabled: isApplying },
          {
            text: isApplying ? 'Aplicando...' : 'Confirmar aplicação',
            color: 'warning',
            onClick: onConfirm,
            disabled: !isMatch || isApplying,
          },
        ]}
      />
    </Dialog>
  );
};
