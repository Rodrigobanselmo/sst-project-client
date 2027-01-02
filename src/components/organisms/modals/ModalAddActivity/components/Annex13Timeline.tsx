import CheckIcon from '@mui/icons-material/Check';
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
function TimelineMarker({ state, highlighted, optional, children }: {
  state: Annex13Substep['state'];
  highlighted: boolean;
  optional?: boolean;
  children: React.ReactNode;
}) {
  const complete = state === 'complete';
  return (
    <Box
      component="span"
      aria-hidden="true"
      data-step-marker
      data-step-status={state}
      sx={{
        width: 24,
        height: 24,
        borderRadius: '50%',
        flexShrink: 0,
        border: '1px solid',
        borderStyle: optional && !complete ? 'dashed' : 'solid',
        borderColor: highlighted
          ? 'primary.main'
          : 'text.secondary',
        bgcolor: highlighted ? 'primary.main' : 'transparent',
        color: highlighted
          ? 'primary.contrastText'
          : 'text.secondary',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '0.7rem',
        fontWeight: 600,
      }}
    >
      {children}
    </Box>
  );
}

export function Annex13Timeline({
  compact = false,
  matchSubstepMarkers = false,
  renderStepStatus,
  step,
  accessible,
  completion,
  sections,
  disabled,
  onSelect,
  label = 'Etapas da avaliação do Anexo 13',
  steps = BENZENE_WIZARD_STEPS,
}: {
  compact?: boolean;
  matchSubstepMarkers?: boolean;
  renderStepStatus?: (index: number, complete: boolean) => React.ReactNode;
  label?: string;
  steps?: readonly { label: string }[];
  step: number;
  accessible: number;
  completion?: readonly boolean[];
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
      sx={{ overflowX: compact ? 'hidden' : 'auto', px: compact ? 3 : 0, py: compact ? 2 : 4, flexShrink: 0 }}
    >
      <Stepper
        nonLinear
        alternativeLabel={!compact}
        activeStep={step}
        sx={compact ? {
          display: { xs: 'grid', md: 'flex' },
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 2,
          '& .MuiStepConnector-root': { display: { xs: 'none', md: 'block' } },
          '& .MuiStep-root': { minWidth: 0, px: 1 },
          '& .MuiStepButton-root': { m: 0, p: 1, justifyContent: 'flex-start' },
          '& .MuiStepLabel-labelContainer': { textAlign: 'left', overflowWrap: 'anywhere' },
        } : { minWidth: 560 }}
      >
        {steps.map((item, index) => {
          const pending = sections[index].filter(
            (s) => s.state === 'pending',
          ).length;
          const complete =
            !pending && (completion?.[index] ?? sections[index].some((s) => s.state === 'complete'));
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
                optional={renderStepStatus ? undefined :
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
                  StepIconComponent={matchSubstepMarkers ? () => (
                    <TimelineMarker
                      state={complete ? 'complete' : pending ? 'pending' : 'info'}
                      highlighted={complete || index === step}
                    >
                      {complete ? <CheckIcon sx={{ fontSize: 18 }} /> : index + 1}
                    </TimelineMarker>
                  ) : undefined}
                  sx={{
                    '& .MuiStepLabel-label': {
                      fontSize: '0.8rem',
                      fontWeight: index === step ? 600 : 400,
                      color: 'text.primary',
                    },
                  }}
                >
                  {index + 1}. {item.label}
                </StepLabel>
              </StepButton>
              {renderStepStatus && <Box sx={{ ml: '34px' }}>{renderStepStatus(index, complete)}</Box>}
            </Step>
          );
        })}
      </Stepper>
    </Box>
  );
}
export function Annex13SubTimeline({
  renderDetails,
  step,
  sections,
  active,
  disabled,
  onSelect,
  stepLabel,
  hierarchicalNumbers = true,
  summary,
  renderItemStatus,
}: {
  renderDetails?: (id: string) => React.ReactNode;
  hierarchicalNumbers?: boolean;
  summary?: React.ReactNode;
  renderItemStatus?: (item: Annex13Substep) => React.ReactNode;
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
      {summary ?? <Typography variant="caption" color="text.secondary">
        Etapa {step + 1} ·{' '}
        {sections.filter((s) => s.state === 'pending').length
          ? `${sections.filter((s) => s.state === 'pending').length} ${sections.filter((s) => s.state === 'pending').length === 1 ? 'pendência' : 'pendências'}`
          : 'Sem pendências'}
      </Typography>}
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
              optional={renderItemStatus ? undefined :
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
                StepIconComponent={() => {
                  const complete = item.state === 'complete';
                  const optional =
                    item.state === 'optional' ||
                    (item.id === 'references' && item.state === 'info');
                  const highlighted = complete || active === item.id;
                  return (
                    <TimelineMarker state={item.state} highlighted={highlighted} optional={optional}>
                      {complete ? (
                        <CheckIcon sx={{ fontSize: 18 }} />
                      ) : renderItemStatus && item.state === 'info' ? (
                        'i'
                      ) : renderItemStatus && item.state === 'pending' ? (
                        '!'
                      ) : optional ? (
                        '–'
                      ) : (
                        index + 1
                      )}
                    </TimelineMarker>
                  );
                }}
                sx={{
                  '& .MuiStepLabel-label': {
                    fontSize: '0.78rem',
                    fontWeight: active === item.id ? 600 : 400,
                    color: 'text.primary',
                  },
                }}
              >
                {`${item.number || `${step + 1}.${index + 1}`} `}
                {item.title}
              </StepLabel>
            </StepButton>
            {renderItemStatus && <Box sx={{ ml: '32px', position: 'relative' }}>{renderItemStatus(item)}</Box>}
            {renderDetails?.(item.id)}
          </Step>
        ))}
      </Stepper>
    </Stack>
  );
}
