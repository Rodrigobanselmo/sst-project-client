/** Only structured current exposure and risk classification; never infer facts from narrative. */
export function annex13ExposureNarrative(exposure: unknown, classification?: string | null, frequencyNarrative?: string) {
  const frequency: Record<string, string> = {
    HP: 'A exposição habitual e permanente caracterizada integra de forma contínua a rotina de trabalho.',
    HI: 'A exposição habitual e intermitente caracterizada integra a rotina de trabalho, com interrupções que, isoladamente, não significam ausência de exposição.',
    O: 'A exposição caracterizada é ocasional e deve ser analisada conforme a natureza da operação, sem equipará-la à habitual.',
  };
  const parts = [frequencyNarrative || frequency[String(exposure)] || 'Não há elementos suficientes para caracterizar a frequência de exposição.'];
  if (classification?.trim()) {
    parts.push(exposure === 'O'
      ? `Mesmo com essa frequência ocasional, a análise das condições de trabalho evidenciou risco ocupacional “${classification.trim().replace(/\s+/g, ' ')}” segundo a metodologia de avaliação adotada.`
      : `A análise das condições de trabalho evidenciou risco ocupacional “${classification.trim().replace(/\s+/g, ' ')}” segundo a metodologia de avaliação adotada.`);
    parts.push('A classificação do risco orienta a prevenção e não determina o grau de insalubridade.');
  } else parts.push('Os elementos disponíveis não permitem estabelecer a classificação do risco ocupacional.');
  return parts.join(' ');
}
