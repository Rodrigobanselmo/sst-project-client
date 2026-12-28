/** Explicit professional findings. Never infer local conditions or efficacy from prose/CA/RO. */
export type Annex9Assessment = {
  version: 1;
  hypothetical?: true;
  useCharacterization?: true;
  condition: 'MATCHED' | 'NOT_MATCHED' | 'UNKNOWN';
  inspection: string;
  findings: string;
  controls: 'NOT_DEMONSTRATED' | 'NOT_NEUTRALIZED' | 'NEUTRALIZED';
  controlEvidence: string;
  neutralizationMethod?: 'EPI' | 'COLLECTIVE';
  epiSet?: {
    sufficient: boolean;
    cold: boolean;
    bodyCoverage: boolean;
    thermalPerformance: boolean;
    management: boolean;
  };
};
export function isAnnex9Risk(risk: any) {
  return (
    risk?.type === 'FIS' &&
    (String(risk.appendix) === '9' || risk.insalubridade === 'FRIO_9')
  );
}
