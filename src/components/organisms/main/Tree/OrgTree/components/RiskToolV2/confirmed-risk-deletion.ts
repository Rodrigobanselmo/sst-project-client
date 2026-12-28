/** Recheck the confirmed occurrence and permissions immediately before its existing mutation. */
export async function deleteConfirmedRisk(
  confirmedId: string,
  currentId: string | undefined,
  allowed: boolean,
  lock: { pending: boolean },
  remove: (id: string) => Promise<unknown>,
): Promise<boolean> {
  if (!allowed || !confirmedId || confirmedId !== currentId || lock.pending)
    return false;
  lock.pending = true;
  try {
    await remove(confirmedId);
    return true;
  } finally {
    lock.pending = false;
  }
}
