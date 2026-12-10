export const FORM_RESULT_PAGES = [
  { value: 1, id: 'graficos', label: 'Gráficos' },
  { value: 2, id: 'indicadores', label: 'Indicadores' },
  { value: 3, id: 'respostas', label: 'Respostas de Texto' },
  { value: 4, id: 'analise-de-riscos', label: 'Análise de Riscos' },
  { value: 5, id: 'agrupamentos', label: 'Agrupamentos' },
  { value: 6, id: 'participantes', label: 'Participantes' },
  { value: 7, id: 'relatorios', label: 'Relatórios' },
  { value: 8, id: 'simulado', label: 'Simulado' },
] as const;

export function getFormResultPages(access: {
  canViewResults: boolean;
  isPartialPsychosocialForm: boolean;
  canAnalyzeRisks: boolean;
  isPsychosocialForm: boolean;
  canViewParticipants: boolean;
  isDone: boolean;
}) {
  return FORM_RESULT_PAGES.filter(({ value }) => {
    if (value === 1 || value === 2) return access.canViewResults;
    if (value === 3)
      return access.canViewResults && !access.isPartialPsychosocialForm;
    if (value === 4) return access.canAnalyzeRisks;
    if (value === 5) return access.isPsychosocialForm;
    if (value === 6) return access.canViewParticipants;
    if (value === 7)
      return (
        access.canViewResults && (!access.isPsychosocialForm || access.isDone)
      );
    return true;
  });
}

export function resolveFormResultPage(
  requested: unknown,
  stored: number | null,
  available: ReadonlyArray<{ id: string; value: number }>,
  initial: number,
) {
  if (requested !== undefined)
    return available.find((page) => page.id === requested)?.value ?? initial;
  return available.some((page) => page.value === stored) ? stored! : initial;
}
