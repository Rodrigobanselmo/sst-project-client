import { changeLabel, changeValue } from './heat-history';
import {
  heatMeasurement,
  heatMeasurementChanges,
} from 'core/utils/heat-measurement-history';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';

type Form = IUseModalQuantity['data'];
// A repeat collection on an existing sheet can start from inherited values.
export function canSaveHeatDraft(form: Form, changed: boolean) {
  if (form.heatFieldOperation === 'VIEW') return false;
  return !form.heatIndependent || changed || (
    !form.heatNewFieldSheet && form.heatFieldOperation === 'NEW_MEASUREMENT' && !form.heatDraft
  );
}

// Only fields persisted by a draft. Professional decisions stay in the session.
export function heatEditKey(
  form: Form,
  date = form.measuredOn,
  note = form.selectionReason,
  decisions = true,
): string {
  const { heatAssessment: a } = form;
  return JSON.stringify([
    heatMeasurement({
      ...form,
      measuredOn: date,
      selectionReason: note,
      heatAssessment: a && !decisions ? { ...a, reviewed: false } : a,
    }),
    form.heatFieldSourceName?.trim(),
    form.heatCollectors.map((p) => p.id),
    form.heatBindingIds,
    form.heatProfessionalNotes,
    form.heatAdoptions,
    form.heatTimeConfirmations,
    decisions && [
      form.heatTechnicalAction,
      form.heatWithdrawals,
      form.heatJobEdits,
    ],
  ]);
}

export function heatEditChanges(form: Form, date: string, note: string) {
  const original = form.heatOriginalMeasurement;
  if (!original?.heatAssessment) return [];
  const changes = heatMeasurementChanges(original, {
    ...original,
    heatAssessment: form.heatAssessment,
    measuredOn: date,
    selectionReason: note,
  })
    .filter((c) => c.field !== 'heatAssessment.reviewed')
    .map(
      (c) =>
        changeLabel(c.field) +
        ' · ' +
        changeValue(c.field, c.before) +
        ' → ' +
        changeValue(c.field, c.after),
    );
  if (
    form.heatOfficialName &&
    form.heatOfficialName !== form.heatFieldSourceName
  )
    changes.push('Nome da ficha · ' + form.heatFieldSourceName);
  if (
    JSON.stringify(form.heatOfficialBindings) !==
    JSON.stringify(form.heatBindingIds)
  )
    changes.push('Vínculos da ficha · conferir em 4.3');
  if (
    JSON.stringify(form.heatCollectors.map((c) => c.id)) !==
    JSON.stringify(
      (original.heatCollectors ?? []).map((c: { id: number }) => c.id),
    )
  )
    changes.push('Profissionais da coleta · conferir em 1.1');
  if (form.heatProfessionalNotes !== (original.professionalReview?.notes ?? ''))
    changes.push('Observações profissionais · conferir em 4.2');
  if (
    form.heatAdoptions.length ||
    form.heatWithdrawals.length ||
    form.heatJobEdits.length
  )
    changes.push('Decisões de aplicação · conferir em 4.3');
  if (form.heatTimeConfirmations.length)
    changes.push('Confirmações de horário · conferir em 1.3');
  return changes;
}

// The active panel does not determine which declarations belong to the draft.
export function heatDraftReviewLabels(
  declaration: string | undefined,
  dirty: boolean,
  decisions: boolean,
  marked: boolean,
) {
  const summary = decisions ? 'Aplicação a conferir'
    : dirty ? 'Alterações não salvas'
    : marked ? 'Confirmação final pendente'
    : 'Sem novas alterações';
  return {
    professional: declaration ? 'Rascunho · ' + declaration : 'Rascunho',
    summary: 'Rascunho · ' + summary,
  };
}

// Only the original, audited session can supply automatically invalidated flags.
// Explicit decisions are tracked separately because CLEAR alone has both meanings.
export function canRestoreHeatChecks(
  initial: Form, current: Form, date: string, note: string, manualDecision: boolean,
) {
  const before = initial.heatAssessment;
  const now = current.heatAssessment;
  if (manualDecision || !before || !now || !current.heatIndependent ||
      current.heatFieldOperation !== 'CORRECTION' || current.heatDraft || initial.heatDraft ||
      current.heatEngineChanged || current.heatNewFieldSheet ||
      !initial.heatMeasurementTimeline?.revision ||
      initial.heatSheetId !== current.heatSheetId ||
      current.heatMeasurementTimeline?.revision !== initial.heatMeasurementTimeline.revision ||
      current.heatTechnicalAction === 'CONFIRM' || initial.heatTechnicalAction !== 'KEEP' ||
      current.heatTimeConfirmations.length || current.heatAdoptions.length ||
      current.heatWithdrawals.length || current.heatJobEdits.length ||
      (current.heatScenarioContextCurrent && current.heatScenarioContextCurrent !== initial.heatScenarioContext) ||
      (before.reviewed && !initial.heatOriginalMeasurement?.heatReviewAudit?.actorId) ||
      (current.heatTechnicalAction === 'CLEAR' && !initial.professionalReview?.audit?.actorId) ||
      now.situations.length !== before.situations.length) return false;

  const candidate = {
    ...current,
    heatTechnicalAction: initial.heatTechnicalAction,
    heatAssessment: {
      ...now,
      reviewed: now.reviewed || before.reviewed,
      stabilized: now.stabilized || before.stabilized,
      representative: now.representative || before.representative,
      situations: now.situations.map((row, i) => ({
        ...row,
        declared: row.declared || before.situations[i].declared,
        variableConfirmed: row.variableConfirmed || before.situations[i].variableConfirmed,
      })),
    },
  };
  return heatEditKey(candidate, date, note) === heatEditKey(initial);
}

// A draft persists the invalidation, but not a new confirmation or a voluntary
// withdrawal. Only align the comparison baseline, never the submission command.
export function heatDraftBaselineAction(
  submitted: Form['heatTechnicalAction'], manual: boolean, hasSavedAudit: boolean,
): Form['heatTechnicalAction'] {
  return submitted === 'CLEAR' && !manual && !hasSavedAudit ? 'CLEAR' : 'KEEP';
}

export function heatConfirmationStatus(
  checked: boolean, pending: boolean, saved: boolean, revision?: number,
) {
  if (checked) return pending ? 'Marcada · Aguardando salvamento' : 'Confirmada';
  if (!saved) return 'Aguardando confirmação';
  return revision
    ? 'Nova confirmação necessária para a revisão ' + (revision + 1)
    : 'Confirmação desmarcada nesta edição';
}
