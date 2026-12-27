/** A shared catalogue entry does not select the activity criterion for a quantitative-only scenario. */
export function isQuantitativeOnlyAnnex11Assessment(risk: any, row: any): boolean {
  if (String(risk?.appendix) !== '11') return false;
  if (row?.json?.type !== 'QUI' && row?.json?.chemicalMeasurementVersion !== 1) return false;
  const activity = row?.activities;
  // Preserve every existing activity assessment, including incomplete reviews and declarations.
  return !activity?.realActivity?.trim() &&
    !activity?.annex13Declaration &&
    !(activity?.activities || []).some((item: any) => item.activityType === 'INSALUBRIDADE');
}
