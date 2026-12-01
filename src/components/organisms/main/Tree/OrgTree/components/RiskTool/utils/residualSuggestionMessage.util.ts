import { isResidualProbabilityEmpty } from './calculateSuggestedResidualProbability.util';

export type ResidualSuggestionMessage = {
  kind: 'matches' | 'differs' | 'suggestion' | 'insufficient';
  text: string;
  color: 'info.main' | 'text.main' | 'text.secondary';
  currentText?: string;
  suggestionText?: string;
  explanation?: string;
  /** Só quando o residual da linha ainda não segue a sugestão. */
  canApplySuggestion: boolean;
};

/**
 * Relação entre o residual da linha e a sugestão automática.
 * Distingue o valor em uso da sugestão, sem atribuir a escolha ao usuário conectado.
 */
export const residualSuggestionMessage = (params: {
  hasRecommendations: boolean;
  residual?: number | null;
  suggested?: number | null;
}): ResidualSuggestionMessage | null => {
  if (!params.hasRecommendations) return null;

  if (params.suggested == null) {
    return {
      kind: 'insufficient',
      text: 'Sem dados suficientes para sugestão do sistema',
      color: 'text.secondary',
      canApplySuggestion: false,
    };
  }

  if (isResidualProbabilityEmpty(params.residual)) {
    return {
      kind: 'suggestion',
      text: `Sugestão do sistema: P${params.suggested}`,
      color: 'info.main',
      canApplySuggestion: true,
    };
  }

  if (params.residual === params.suggested) {
    return {
      kind: 'matches',
      text: `Conforme sugestão do sistema: P${params.suggested}`,
      color: 'info.main',
      canApplySuggestion: false,
    };
  }

  return {
    kind: 'differs',
    text: `Valor em uso: P${params.residual} — definido manualmente\nSugestão automática do sistema: P${params.suggested}`,
    currentText: `Valor em uso: P${params.residual} — definido manualmente`,
    suggestionText: `Sugestão automática do sistema: P${params.suggested}`,
    explanation: 'O sistema mantém o valor definido manualmente. A sugestão só será usada se você escolher esse valor.',
    color: 'text.main',
    canApplySuggestion: true,
  };
};
