export const RISK_LINKAGE_VIEWS = [
  { id: 'entity', label: 'Por entidade' },
  { id: 'risk', label: 'Por risco' },
  { id: 'advanced', label: 'Avançada' },
] as const;

export const parseRiskLinkageView = (value: unknown) =>
  value === 'risk' || value === 'advanced' ? value : 'entity';
