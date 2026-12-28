/** Explicit professional findings. Never infer local conditions or efficacy from prose/CA/RO. */
export type Annex10Assessment = {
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
    moisture: boolean;
    bodyCoverage: boolean;
    waterBarrier: boolean;
    management: boolean;
  };
};
export function isAnnex10Risk(risk: any) {
  return (
    risk?.type === 'FIS' &&
    (String(risk.appendix) === '10' || risk.insalubridade === 'UMIDADE_10')
  );
}
