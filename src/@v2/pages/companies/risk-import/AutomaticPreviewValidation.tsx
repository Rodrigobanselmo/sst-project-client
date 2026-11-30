import { useEffect, useRef } from 'react';

/** Debounce edits; a failed request is retried only after another edit or manually. */
export function AutomaticPreviewValidation({
  revision,
  dirty,
  busy,
  validate,
}: {
  revision: string;
  dirty: boolean;
  busy: boolean;
  validate: () => void;
}) {
  const latest = useRef(validate);
  latest.current = validate;
  const attempted = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!dirty) {
      attempted.current = undefined;
      return;
    }
    if (busy || attempted.current === revision) return;
    const timer = setTimeout(() => {
      attempted.current = revision;
      latest.current();
    }, 600);
    return () => clearTimeout(timer);
  }, [revision, dirty, busy]);
  return null;
}
