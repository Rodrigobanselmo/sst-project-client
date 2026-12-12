/** PPP is automatic from a selected eSocial agent code; CAS is not an eligibility key. */
export function isPppAgentCode(code?: string | null): boolean {
  return Boolean(
    code && /^\d{2}\.\d{2}\.\d{3}$/.test(code) && code !== '09.01.001',
  );
}
