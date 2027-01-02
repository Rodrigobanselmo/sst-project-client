import { Stack, Typography } from '@mui/material';
import { Explain } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatExplanation';
import {
  auditFor,
  decisionLabels,
  decisionText,
  type DecisionKey,
  type DecisionPlan,
  type HistoryEvent,
} from './impact-decisions';
import type { ImpactEntry } from './impact-review-state';

const keys = ['review', 'adopt'] as const;
export type ReviewInfo = {
  entry?: ImpactEntry;
  events: HistoryEvent[];
  plan: DecisionPlan;
  official: boolean;
};
export function DecisionLine({
  info,
  kind,
}: {
  info: ReviewInfo;
  kind: DecisionKey;
}) {
  const { entry, events, plan, official } = info;
  return (
    <Stack spacing={1}>
      {entry && (
        <Typography variant="body2">
          Revisão oficial {entry.rev} ·{' '}
          {decisionText(kind, entry.professionalDecisions, events, entry[kind])}
        </Typography>
      )}
      {!official && (
        <Typography variant="body2" fontWeight={600}>
          Edição atual · {plan.preview(kind)}
        </Typography>
      )}
    </Stack>
  );
}
export function DecisionComparison({ info }: { info: ReviewInfo }) {
  return (
    <Stack spacing={3} data-field-part="Decisões profissionais">
      <Typography fontWeight={700}>
        {info.official
          ? 'Decisões oficiais'
          : 'Decisões previstas para a revisão ' + ((info.entry?.rev ?? 0) + 1)}
      </Typography>
      {keys.map((kind) => (
        <Stack
          key={kind}
          spacing={1}
          sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}
        >
          <Typography fontWeight={700} variant="body2">
            {decisionLabels[kind]}
          </Typography>
          <DecisionLine kind={kind} info={info} />
        </Stack>
      ))}
    </Stack>
  );
}
export function DecisionHistory({
  event,
  events,
}: {
  event: HistoryEvent;
  events: HistoryEvent[];
}) {
  if (event.action !== 'SAVE') return null;
  const audit = auditFor(event);
  return (
    <Explain
      title={
        'Decisões profissionais da revisão ' + (event.snapshot.rev ?? 'oficial')
      }
    >
      {audit ? (
        keys.map((kind) => (
          <Typography key={kind} variant="body2">
            <strong>{decisionLabels[kind]}</strong> ·{' '}
            {decisionText(kind, audit, events)}
          </Typography>
        ))
      ) : (
        <Typography variant="body2">
          Não há registro individual das decisões nesta revisão. A autoria da
          oficialização não identifica quem confirmou cada declaração.
        </Typography>
      )}
    </Explain>
  );
}
