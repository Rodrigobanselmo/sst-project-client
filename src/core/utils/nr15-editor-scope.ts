/** Presentation scope only; never changes the risk's normative links or saved activities. */
export function isPhysicalQuantitativeNr15Risk(risk: any) {
  return (
    risk?.type === 'FIS' &&
    ['1', '2', '3', '5'].includes(String(risk?.appendix))
  );
}

export function requestsNr15Editor(data: any) {
  return data?.assessmentScope === 'NR15';
}

/** The quantitative editor changes only its own review, preserving the other assessment. */
export function quantitativeNr15ReviewDraft(previous: any, review: any) {
  return {
    ...previous,
    realActivity: previous?.realActivity ?? '',
    activities: previous?.activities ?? [],
    nr15ActivityReview: review,
  };
}
