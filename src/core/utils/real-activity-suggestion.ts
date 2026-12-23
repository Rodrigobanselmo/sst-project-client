/** Builds an editable draft from registered facts only; never changes the assessment. */
export function realActivitySuggestion(
  risk: any,
  row: any,
  exposure?: string | null,
) {
  const clean = (value: unknown) =>
    typeof value === 'string' ? value.trim() : '';
  const names = (values: any[], epi = false) => [
    ...new Set(
      (Array.isArray(values) ? values : [])
        .filter((value) => value && !value.isNotAnMeasure)
        .map((value) =>
          clean(
            epi
              ? value.equipment || value.name || value.epi?.equipment
              : value.name || value.medName || value.recMed?.medName,
          ).replace(/[.;]+$/, ''),
        )
        .filter(
          (value) =>
            value &&
            !['não aplicável', 'não verificada', 'não implementada'].includes(
              value.toLocaleLowerCase('pt-BR'),
            ),
        ),
    ),
  ];
  const sources = names(row?.generateSources);
  if (!sources.length)
    return {
      text: '',
      missing:
        'Cadastre a fonte geradora para preparar uma sugestão de atividade real.',
    };
  const paragraphs: string[] = [];
  const factor = clean(risk?.name);
  if (factor)
    paragraphs.push(
      `O fator de risco avaliado na atividade é ${factor.replace(/[.]+$/, '')}.`,
    );
  paragraphs.push(`Fontes geradoras registradas: ${sources.join('; ')}.`);
  const frequencyValue = exposure === undefined ? row?.exposure : exposure;
  const frequency = (
    {
      HP: 'habitual/permanente',
      HI: 'habitual/intermitente',
      O: 'ocasional',
    } as Record<string, string>
  )[frequencyValue || ''];
  if (frequency)
    paragraphs.push(`A exposição está registrada como ${frequency}.`);
  const engineering = names(row?.engs || row?.engineeringMeasures);
  const administrative = names(row?.adms || row?.administrativeMeasures);
  const epis = names(row?.epis, true);
  if (engineering.length)
    paragraphs.push(
      `Controles de engenharia existentes: ${engineering.join('; ')}.`,
    );
  if (administrative.length)
    paragraphs.push(
      `Medidas administrativas existentes: ${administrative.join('; ')}.`,
    );
  if (epis.length)
    paragraphs.push(
      `Equipamentos de proteção individual vinculados: ${epis.join('; ')}.`,
    );
  return { text: paragraphs.join('\n\n'), missing: '' };
}
