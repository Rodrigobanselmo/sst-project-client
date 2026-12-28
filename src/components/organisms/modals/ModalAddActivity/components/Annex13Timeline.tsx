import { useEffect, useRef } from 'react';
import { wizardCurrentStepSx } from './wizard-current-step';
import {
  Box,
  Stack,
  Step,
  StepButton,
  StepLabel,
  Stepper,
  Typography,
} from '@mui/material';
import { Annex13Substep } from './annex13-substeps';
import { BENZENE_WIZARD_STEPS } from './benzene-wizard-flow';
const status = {
  complete: 'Concluída',
  pending: 'Pendente',
  info: 'Consulta',
  optional: 'Opcional',
};
export function Annex13Timeline({
  step,
  accessible,
  sections,
  disabled,
  onSelect,
  label = 'Etapas da avaliação do Anexo 13',
  steps = BENZENE_WIZARD_STEPS,
}: {
  label?: string;
  steps?: readonly { label: string }[];
  step: number;
  accessible: number;
  sections: Annex13Substep[][];
  disabled?: boolean;
  onSelect: (step: number) => void;
}) {
  const nav = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reveal = () => {
      const node = nav.current;
      const active = node?.querySelector<HTMLElement>('[aria-current="step"]');
      if (!node || !active) return;
      const container = node.getBoundingClientRect(),
        item = active.getBoundingClientRect();
      node.scrollTo({
        left:
          node.scrollLeft +
          item.left -
          container.left -
          (node.clientWidth - item.width) / 2,
      });
    };
    reveal();
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(reveal);
    if (nav.current) observer?.observe(nav.current);
    return () => observer?.disconnect();
  }, [step]);
  return (
    <Box
      component="nav"
      ref={nav}
      aria-label={label}
      sx={{ overflowX: 'auto', py: 4, flexShrink: 0 }}
    >
      <Stepper
        nonLinear
        alternativeLabel
        activeStep={step}
        sx={{ minWidth: 560 }}
      >
        {steps.map((item, index) => {
          const pending = sections[index].filter(
            (s) => s.state === 'pending',
          ).length;
          const complete =
            sections[index].some((s) => s.state === 'complete') && !pending;
          return (
            <Step
              key={item.label}
              completed={complete}
              disabled={disabled || index > accessible}
            >
              <StepButton
                sx={wizardCurrentStepSx}
                aria-label={`Etapa ${index + 1}: ${item.label}`}
                aria-current={index === step ? 'step' : undefined}
                onClick={() => onSelect(index)}
                optional={
                  <Typography variant="caption" color="text.secondary">
                    {pending
                      ? `${pending} ${pending === 1 ? 'pendência' : 'pendências'}`
                      : complete
                        ? 'Concluída'
                        : 'Consulta'}
                  </Typography>
                }
              >
                <StepLabel
                  sx={{
                    '& .MuiStepLabel-label': {
                      fontSize: '0.8rem',
                      fontWeight: index === step ? 600 : 400,
                      color: 'text.primary',
                    },
                  }}
                >
                  {item.label}
                </StepLabel>
              </StepButton>
            </Step>
          );
        })}
      </Stepper>
    </Box>
  );
}
export function Annex13SubTimeline({
  step,
  sections,
  active,
  disabled,
  onSelect,
  stepLabel,
  hierarchicalNumbers = true,
}: {
  hierarchicalNumbers?: boolean;
  stepLabel?: string;
  step: number;
  sections: Annex13Substep[];
  active: string;
  disabled?: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <Stack
      component="nav"
      aria-label={`Subetapas de ${stepLabel || BENZENE_WIZARD_STEPS[step]?.label}`}
      spacing={3}
      sx={{
        borderLeft: '2px solid',
        borderColor: 'primary.main',
        pl: 3,
        pt: 3,
        minWidth: 0,
      }}
    >
      <Typography variant="caption" color="text.secondary">
        Etapa {step + 1} ·{' '}
        {sections.filter((s) => s.state === 'pending').length
          ? `${sections.filter((s) => s.state === 'pending').length} ${sections.filter((s) => s.state === 'pending').length === 1 ? 'pendência' : 'pendências'}`
          : 'Sem pendências'}
      </Typography>
      <Stepper
        nonLinear
        orientation="vertical"
        activeStep={sections.findIndex((s) => s.id === active)}
      >
        {sections.map((item, index) => (
          <Step
            key={item.id}
            completed={item.state === 'complete' || item.id === 'exposure'}
          >
            <StepButton
              sx={[
                wizardCurrentStepSx,
                ...(hierarchicalNumbers && item.depth ? [{ ml: 2 }] : []),
              ]}
              disabled={disabled}
              onClick={() => onSelect(item.id)}
              aria-label={`${item.number || `${step + 1}.${index + 1}`} ${item.title} — ${item.statusLabel || (item.id === 'exposure' ? 'Disponível' : item.id === 'references' ? 'Consulta (opcional)' : status[item.state])}`}
              aria-current={active === item.id ? 'step' : undefined}
              optional={
                <Typography
                  variant="caption"
                  color={
                    item.state === 'pending' ? 'warning.main' : 'text.secondary'
                  }
                >
                  {item.statusLabel ||
                    (item.id === 'exposure'
                      ? 'Disponível'
                      : item.id === 'references'
                        ? 'Consulta (opcional)'
                        : status[item.state])}
                </Typography>
              }
            >
              <StepLabel
                StepIconComponent={
                  hierarchicalNumbers
                    ? () => (
                        <Box
                          component="span"
                          aria-hidden="true"
                          sx={{
                            minWidth: 44,
                            height: 28,
                            px: 1,
                            borderRadius: 14,
                            border: '1px solid',
                            borderStyle:
                              item.state === 'optional' ? 'dashed' : 'solid',
                            borderColor:
                              active === item.id || item.state === 'complete'
                                ? 'primary.main'
                                : 'text.secondary',
                            color:
                              active === item.id || item.state === 'complete'
                                ? 'primary.main'
                                : 'text.secondary',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                          }}
                        >
                          {item.number || `${step + 1}.${index + 1}`}
                        </Box>
                      )
                    : item.state === 'optional' ||
                        (item.id === 'references' && item.state === 'info')
                      ? () => (
                          <Box
                            component="span"
                            aria-hidden="true"
                            title="Etapa opcional — não bloqueia o avanço"
                            sx={{
                              width: 22,
                              height: 22,
                              borderRadius: '50%',
                              border: '1px dashed',
                              borderColor: 'text.secondary',
                              color: 'text.secondary',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.85rem',
                              flexShrink: 0,
                            }}
                          >
                            –
                          </Box>
                        )
                      : undefined
                }
                sx={{
                  '& .MuiStepLabel-label': {
                    fontSize: '0.78rem',
                    fontWeight: active === item.id ? 600 : 400,
                    color: 'text.primary',
                  },
                }}
              >
                {!hierarchicalNumbers && `${step + 1}.${index + 1} `}
                {item.title}
              </StepLabel>
            </StepButton>
          </Step>
        ))}
      </Stepper>
    </Stack>
  );
}
