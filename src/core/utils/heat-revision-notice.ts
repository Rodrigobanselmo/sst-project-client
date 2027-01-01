export function heatRevisionNotice(value: unknown) {
  const q = value as { type?: string; fieldOrigin?: {
    id?: string; pending?: boolean; revision?: number; pendingRevision?: number;
  } } | undefined;
  const origin = q?.fieldOrigin;
  if (q?.type !== 'HEAT' || !origin?.id || origin.pending ||
      !Number.isSafeInteger(origin.pendingRevision) || !(origin.pendingRevision! > 0) ||
      origin.pendingRevision === origin.revision) return;
  return 'Revisão pendente de aplicação. O resultado anterior continua vigente.';
}
