import { wizardCurrentStepSx } from '../wizard-current-step';
import { Stepper, Step, StepButton, StepLabel, Typography } from '@mui/material';

/** Shared navigation for optional AI assistance, independent of the suggested content. */
export function AiSuggestionSteps({prefix, step, generated, decided, loading, onSelect}: {
  prefix: string;
  step: number;
  generated: boolean;
  decided: boolean;
  loading?: boolean;
  onSelect: (step: number) => void;
}) {
  return (
    <Stepper nonLinear activeStep={step} alternativeLabel aria-label={`Subetapas do apoio da IA ${prefix}`}>
      <Step completed={generated}>
        <StepButton sx={wizardCurrentStepSx} aria-current={step === 0 ? 'step' : undefined} disabled={loading} onClick={() => onSelect(0)}>
          <StepLabel sx={{'& .MuiStepLabel-label': {color: 'text.primary'}}}>{prefix}.1 Gerar sugestão</StepLabel>
        </StepButton>
      </Step>
      <Step completed={generated && decided}>
        <StepButton sx={wizardCurrentStepSx} aria-current={step === 1 ? 'step' : undefined} disabled={!generated || loading} onClick={() => onSelect(1)} optional={
          <Typography variant="caption" color="text.secondary">
            {!generated ? 'Aguardando sugestão' : decided ? 'Decisão concluída' : 'Decisão pendente'}
          </Typography>
        }>
          <StepLabel sx={{'& .MuiStepLabel-label': {color: 'text.primary'}}}>{prefix}.2 Revisar e decidir</StepLabel>
        </StepButton>
      </Step>
    </Stepper>
  );
}
