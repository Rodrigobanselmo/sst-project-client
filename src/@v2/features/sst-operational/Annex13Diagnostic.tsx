import { Link, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { isBenzeneRisk } from 'core/utils/benzene-assessment';
import { annex13ConclusionPresentation } from 'core/utils/annex13-conclusion-presentation';
import { isAnnex13ActivityRisk } from 'components/organisms/modals/ModalAddActivity/components/annex13-wizard-flow';
import { activityPresentation } from 'components/organisms/modals/ModalAddActivity/components/ActivityForm/activity-presentation';

export function Annex13Diagnostic({
  risk,
  row,
  onEdit,
  disabled,
}: {
  risk: any;
  row: any;
  onEdit?: () => void;
  disabled?: boolean;
}) {
  if (isBenzeneRisk(risk) || !isAnnex13ActivityRisk(risk)) return null;
  return (
    <Stack
      spacing={6}
      sx={{ color: 'text.primary', minWidth: 0, overflowWrap: 'anywhere' }}
    >
      <Typography color="text.primary">
        Insalubridade — Anexo 13 — resultado da avaliação
      </Typography>
      {onEdit && (
        <SActionButton
          sx={{ alignSelf: 'flex-start' }}
          disabled={disabled}
          onClick={onEdit}
        >
          Revisar avaliação do Anexo 13
        </SActionButton>
      )}
      <Annex13Conclusion risk={risk} row={row} />
    </Stack>
  );
}

/** Same presentation in the final wizard step and the saved Diagnostics panel. */
export function Annex13Conclusion({ risk, row }: { risk: any; row: any }) {
  const result = annex13ConclusionPresentation(risk, row);
  return (
    <Stack spacing={6} sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
      <Typography
        component="strong"
        sx={(theme) => ({
          color:
            theme.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
          fontWeight: 700,
        })}
      >
        {result.headline}
      </Typography>
      {result.realActivity && (
        <Typography
          variant="body2"
          color="text.primary"
          sx={{ whiteSpace: 'pre-wrap' }}
        >
          {result.realActivity}
        </Typography>
      )}
      {!!result.reasons.length && (
        <Stack
          component="section"
          aria-label="Pendências da avaliação"
          spacing={3}
        >
          <Typography color="text.primary" fontWeight={600}>
            O que falta para concluir
          </Typography>
          {result.reasons.map((reason, i) => (
            <Typography key={i} variant="body2" color="text.primary">
              {reason}
            </Typography>
          ))}
        </Stack>
      )}
      {result.declaration && (
        <Stack spacing={3}>
          <Typography fontWeight={600} color="text.primary">
            Caracterização técnica declarada
          </Typography>
          <Typography
            variant="body2"
            color="text.primary"
            sx={{ whiteSpace: 'pre-wrap' }}
          >
            {result.declaration.statement}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {result.declarationReviewed
              ? 'Revisão adotada para este cenário.'
              : 'Caracterização ainda não revisada ou alterada após a revisão.'}{' '}
            Vínculo com Produtos Químicos opcional.
          </Typography>
        </Stack>
      )}
      {result.references.map((activity: any, i: number) => {
        const item = activityPresentation(activity);
        const degree = (
          { MIN: '10%', MED: '20%', MAX: '40%' } as Record<string, string>
        )[activity.grauInsalubridade];
        return (
          <Stack
            key={i}
            spacing={3}
            sx={{
              p: 6,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '16px',
            }}
          >
            <Typography variant="caption" color="text.secondary">
              {item.reference}
            </Typography>
            <Typography variant="body2" color="text.primary" fontWeight={600}>
              {item.label}
            </Typography>
            {item.detail && (
              <Typography variant="body2" color="text.primary">
                {item.detail}
              </Typography>
            )}
            {degree && (
              <Typography variant="body2" color="text.primary">
                Grau de referência da atividade: {degree}
              </Typography>
            )}
          </Stack>
        );
      })}
      {!result.pending && result.condition && (
        <Typography variant="body2" color="text.primary">
          {result.condition}
        </Typography>
      )}
      <Typography variant="body2" color="text.secondary">
        {result.note}
      </Typography>
      <Link
        href="/biblioteca/nr15-texto-oficial-2025.pdf#page=98"
        target="_blank"
        rel="noopener noreferrer"
        variant="caption"
      >
        NR-15 · Anexo 13 · início na página 98
      </Link>
    </Stack>
  );
}
