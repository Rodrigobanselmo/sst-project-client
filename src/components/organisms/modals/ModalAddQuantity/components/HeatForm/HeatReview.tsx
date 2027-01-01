import React from 'react';
import { Box, Stack, Typography, Alert } from '@mui/material';
import {
  CheckCircleOutline,
  ErrorOutline,
  ArrowForward,
} from '@mui/icons-material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { checklist, heatAttention } from './heat-review';
import type { calculateHeat, HeatAssessment } from 'core/utils/heat-assessment';
import type { heatWizardSections } from './heat-wizard-flow';

export function HeatReview({
  a,
  result,
  sections,
  readOnly,
  select,
  locate,
  timingError,
  needsDate,
}: {
  a: HeatAssessment;
  result: ReturnType<typeof calculateHeat>;
  sections: ReturnType<typeof heatWizardSections>;
  readOnly: boolean;
  select: (step: number, id: string) => void;
  locate: (field: string) => void;
  timingError?: string;
  needsDate: boolean;
}) {
  const rows = checklist(sections, result, a, timingError);
  const missing = rows.filter((x) => x.problems.length);
  const alerts = heatAttention(a, result);
  const attention =
    alerts.length === 1
      ? '1 ponto de atenção técnica'
      : alerts.length + ' pontos de atenção técnica';
  return (
    <Stack spacing={5}>
      <Box
        role="status"
        sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 5 }}
      >
        <Typography variant="h6">
          {missing.length
            ? missing.length === 1
              ? '1 item com pendências de preenchimento'
              : missing.length + ' itens com pendências de preenchimento'
            : 'Ficha sem pendências de preenchimento'}
        </Typography>
        <Typography>
          {rows.length - missing.length} de {rows.length} itens preenchidos ·{' '}
          {alerts.length ? attention : 'Sem alertas técnicos identificados'}
        </Typography>
      </Box>
      {missing.length > 0 && (
        <Stack spacing={3}>
          <Typography variant="h6">Pendências por item</Typography>
          {missing.map((x) => (
            <Box key={x.id}>
              <Typography fontWeight={700}>{x.label}</Typography>
              {x.problems.map(({ field, message }, i) => (
                <Box
                  key={i}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 3,
                    py: 1,
                  }}
                >
                  <Typography>{message}</Typography>
                  <SActionButton
                    appearance="glass"
                    aria-label={
                      (readOnly ? 'Consultar ' : 'Corrigir ') +
                      x.label +
                      ' — ' +
                      message
                    }
                    onClick={() =>
                      field && !readOnly ? locate(field) : select(x.step, x.id)
                    }
                  >
                    {readOnly ? 'Consultar' : 'Corrigir'}{' '}
                    <ArrowForward fontSize="small" />
                  </SActionButton>
                </Box>
              ))}
            </Box>
          ))}
        </Stack>
      )}
      {alerts.length > 0 && (
        <Alert
          severity="warning"
          sx={{ '& .MuiAlert-message': { width: '100%' } }}
        >
          <Typography fontWeight={700}>{attention}</Typography>
          {sections[2].map((item, i) => {
            const group = alerts.filter((x) => x.id === item.id);
            return group.length ? (
              <Box key={item.id} sx={{ mt: 2 }}>
                <Typography fontWeight={700}>
                  3.{i + 1} {item.title}
                </Typography>
                {group.map(({ message }) => (
                  <Typography key={message}>{message}</Typography>
                ))}
                <SActionButton
                  appearance="glass"
                  sx={{ mt: 2 }}
                  aria-label={'Consultar resultado ' + item.title}
                  onClick={() => select(2, item.id)}
                >
                  Consultar resultado <ArrowForward fontSize="small" />
                </SActionButton>
              </Box>
            ) : null;
          })}
        </Alert>
      )}
      <Box>
        <Typography variant="h6">Conferência por etapa</Typography>
        {rows.map((x) => (
          <SActionButton
            key={x.id}
            appearance="command"
            onClick={() => select(x.step, x.id)}
            sx={{
              display: 'flex',
              width: '100%',
              gap: 2,
              py: 2,
              borderBottom: 1,
              borderColor: 'divider',
              whiteSpace: 'normal',
              textAlign: 'left',
              height: 'auto',
            }}
          >
            <Box component="span" sx={{ flex: 1 }}>
              {x.label}
            </Box>
            {x.problems.length ? (
              <ErrorOutline color="warning" fontSize="small" />
            ) : (
              <CheckCircleOutline color="success" fontSize="small" />
            )}
            {x.problems.length ? 'Pendente' : 'Preenchido'}
            <ArrowForward fontSize="small" />
          </SActionButton>
        ))}
      </Box>
      {needsDate && (
        <Typography>
          A data é opcional para salvar a ficha e necessária para adotar a
          revisão. Confira o item 1.1.
        </Typography>
      )}
      <Box>
        <Typography variant="h6">
          <Box component="strong" sx={{ color: 'primary.main' }}>
            Próxima etapa
          </Box>
        </Typography>
        <Typography>
          {missing.length
            ? readOnly
              ? 'Consulte os itens pendentes.'
              : 'Confira os itens pendentes antes da revisão profissional.'
            : alerts.length
              ? 'Confira os pontos de atenção técnica antes de prosseguir para a revisão profissional.'
              : 'Prossiga para a revisão profissional no item 4.2.'}
        </Typography>
      </Box>
    </Stack>
  );
}
