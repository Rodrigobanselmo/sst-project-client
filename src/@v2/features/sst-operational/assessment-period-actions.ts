export type AssessmentPeriodPresentation = {
  companyEligible: boolean;
  riskLinked: boolean;
  hasHistory: boolean;
};

export function assessmentPeriodActions(
  metadata?: AssessmentPeriodPresentation,
) {
  const declaratory =
    metadata?.companyEligible === true && metadata.riskLinked === true;
  return {
    showPeriod: declaratory,
    // Older list adapters may not expose metadata yet. Keep consultation
    // available there, without offering a declaratory edit on unknown scope.
    showHistory: metadata?.hasHistory !== false,
    consultationOnly: !declaratory,
    historyLabel: declaratory
      ? 'Histórico de vigência da avaliação'
      : 'Histórico da avaliação (consulta)',
  };
}
