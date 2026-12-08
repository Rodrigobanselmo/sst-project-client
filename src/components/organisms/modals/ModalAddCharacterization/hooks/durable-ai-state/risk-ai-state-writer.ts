import type { DurableSnapshot } from './risk-ai-state.service';
export type PersistenceStatus = {
  status: 'loading' | 'saving' | 'saved' | 'error';
  message?: string;
  conflict?: boolean;
};
// PostgreSQL JSONB may reorder object keys. Reloading equivalent data is not an edit.
const fingerprint = (snapshot: DurableSnapshot) =>
  JSON.stringify(snapshot, (_key, value) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(
          Object.entries(value).sort(([a], [b]) => a.localeCompare(b)),
        )
      : value,
  );
/** Serializes and coalesces saves. The last pending save survives component unmount. */
export class RiskAiStateWriter {
  private pending: DurableSnapshot | null = null;
  private running: Promise<void> | null = null;
  private failed = false;
  private savedJson: string;
  private observer?: (state: PersistenceStatus) => void;
  constructor(
    private revision: number,
    initial: DurableSnapshot,
    private write: (
      revision: number,
      snapshot: DurableSnapshot,
    ) => Promise<{ revision: number }>,
    observer: (state: PersistenceStatus) => void,
  ) {
    this.savedJson = fingerprint(initial);
    this.observer = observer;
  }
  observe(observer?: (state: PersistenceStatus) => void) {
    this.observer = observer;
  }
  save(snapshot: DurableSnapshot) {
    if (
      !this.pending &&
      !this.running &&
      fingerprint(snapshot) === this.savedJson
    )
      return;
    this.pending = snapshot;
    if (this.failed) return;
    this.observer?.({ status: 'saving' });
    this.run();
  }
  private run() {
    if (this.running || this.failed) return;
    this.running = (async () => {
      while (this.pending && !this.failed) {
        const snapshot = this.pending;
        this.pending = null;
        if (fingerprint(snapshot) === this.savedJson) continue;
        try {
          const result = await this.write(this.revision, snapshot);
          this.revision = result.revision;
          this.savedJson = fingerprint(snapshot);
        } catch (error) {
          this.pending = this.pending || snapshot;
          this.failed = true;
          const conflict =
            (error as { response?: { status?: number } })?.response?.status ===
            409;
          this.observer?.({
            status: 'error',
            conflict,
            message: conflict
              ? 'A análise foi atualizada em outra aba ou por outra pessoa. As alterações desta aba não foram salvas.'
              : 'Não foi possível salvar a análise. Mantenha esta página aberta e tente novamente.',
          });
        }
      }
    })().finally(() => {
      this.running = null;
      if (!this.failed && this.pending) this.run();
      else if (!this.failed) this.observer?.({ status: 'saved' });
    });
  }
  retry() {
    this.failed = false;
    this.observer?.({ status: 'saving' });
    this.run();
  }
  get unsaved() {
    return !!this.pending || !!this.running || this.failed;
  }
}
