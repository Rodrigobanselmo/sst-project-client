export const REGENERATION_HELD_MESSAGE =
  'Esta revisão está em processamento. Aguarde a conclusão antes de regerar.';

export const REGENERATION_GRACE_MESSAGE =
  'Esta revisão ainda está na carência de segurança de uma geração anterior.';

export const INTERRUPTED_PROCESSING_LABEL = 'Processamento interrompido';

export const INTERRUPTED_PROCESSING_TOOLTIP =
  'O prazo de autorização da geração anterior expirou. Você pode editar esta revisão e solicitar uma nova geração do documento.';

type RegenerationRow = {
  status?: string;
  canRegenerate?: boolean;
  regenerationBlockReason?: string | null;
};

/** A resposta antiga, sem canRegenerate, mantém PROCESSING bloqueado. */
export function isInterruptedProcessing(row: RegenerationRow) {
  return row.status === 'PROCESSING' && row.canRegenerate === true;
}

export function isProcessingEditBlocked(row: RegenerationRow) {
  return row.status === 'PROCESSING' && row.canRegenerate !== true;
}

export function regenerationRefusalClosesModal(error: unknown) {
  const message = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return message === REGENERATION_HELD_MESSAGE || message === REGENERATION_GRACE_MESSAGE;
}

export function processingEditTooltip(row: RegenerationRow) {
  if (isInterruptedProcessing(row)) return INTERRUPTED_PROCESSING_TOOLTIP;
  if (isProcessingEditBlocked(row)) {
    return row.regenerationBlockReason || 'Revisão em processamento';
  }
  return 'Editar revisão';
}
