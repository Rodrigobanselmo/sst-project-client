import { isPppAgentCode } from './risk-ppp-policy';

export type RiskNocivitySource = {
  esocialCode?: string | null;
  esocial?: { id?: string | null } | null;
};

export function riskNocivityCode(risk: RiskNocivitySource): string | null {
  const code = risk.esocialCode || risk.esocial?.id;
  return isPppAgentCode(code) ? code! : null;
}
