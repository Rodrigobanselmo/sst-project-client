type OpeningSection = { id: string; state: string };

/** Consultation and optional items do not interrupt opening at the next technical task. */
export function assessmentOpeningTarget(sections: OpeningSection[][]) {
  const finalStep = sections.length - 1;
  for (let step = 0; step < finalStep; step++) {
    const pending = sections[step].find((item) => item.state === 'pending');
    if (pending) return { step, id: pending.id };
  }
  return { step: finalStep, id: sections[finalStep][0].id };
}
