/** Relocate only the known legacy control paragraph; never classify or rewrite arbitrary user prose. */
export function annex13ScenarioParts(realActivity: string) {
  const marker = 'Entre as medidas que integram esse cenário,';
  const at = realActivity.indexOf(marker);
  if (at > 0 && /[.!?]\s*$/.test(realActivity.slice(0, at))) {
    return { activity: realActivity.slice(0, at).trim(), controls: realActivity.slice(at).trim() };
  }
  return { activity: realActivity, controls: '' };
}

/** Remove known catalogue headings and terminal separators, preserving the control facts. */
function controlDescription(name: string) {
  return name.trim()
    .replace(/^(?:Treinamento e Educação|Redução da Exposição|Armazenamento Seguro):\s*/iu, '')
    .replace(/[.;]+\s*$/u, '')
    .trim();
}

/** Existing control descriptions only. Future recommendations never enter this analysis. */
export function annex13ControlsNarrative(row: any, legacyControls: string) {
  const names = [...new Set<string>([
    ...(row?.engs || row?.engineeringMeasures || []),
    ...(row?.adms || row?.administrativeMeasures || []),
    ...(row?.epis || []),
  ].filter(i => i && !i.isNotAnMeasure && !i.isNotAnEpi)
    .map(i => i.name || i.medName || i.recMed?.medName || i.equipment)
    .filter((name): name is string => typeof name === 'string' && !!name.trim())
    .map(controlDescription).filter(Boolean))];
  const description = legacyControls || (names.length
    ? `A análise da exposição considera as medidas de controle existentes: ${names.join('; ')}` : '');
  if (!description) return '';
  return `${description}${/[.!?]$/.test(description) ? '' : '.'} A existência dessas medidas, contudo, não comprova eliminação ou neutralização da insalubridade por si só.`;
}
