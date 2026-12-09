export type ResultPrivacyContext = {
  identityProtected: boolean;
  populationByGroupId: Record<string, number>;
  campaignPopulation: number;
};
export type PrivacyDecision = {
  protected: boolean;
  message?: string;
  minimum: number;
};
export function resultPrivacyDecision(params: {
  kind: 'question' | 'indicator' | 'risk';
  respondents: number;
  employees?: number;
  identityProtected: boolean;
  riskMinimum?: number;
  unanimous?: boolean;
  complementary?: boolean;
}): PrivacyDecision {
  const minimum =
    params.kind === 'question'
      ? params.identityProtected
        ? 2
        : 3
      : params.kind === 'indicator'
        ? params.identityProtected
          ? 1
          : 3
        : params.identityProtected
          ? 1
          : (params.riskMinimum ?? 3);
  const block = (message: string): PrivacyDecision => ({
    protected: true,
    minimum,
    message,
  });
  const guidance =
    ' Amplie o recorte ou agrupe setores com similaridade organizacional; o grupo resultante será reavaliado.';
  if (params.respondents === 0)
    return block('Nenhuma resposta válida encontrada neste recorte.');
  // Only an explicitly authorized minimum of one relaxes singleton risk results.
  const allowSingleEmployeeRisk =
    params.kind === 'risk' && params.riskMinimum === 1;
  if (params.employees === 1 && !allowSingleEmployeeRisk)
    return block(
      'Resultado protegido: este grupo possui apenas um empregado. Exibir o resultado permitiria atribuí-lo a essa pessoa.' +
        guidance,
    );
  if (
    params.identityProtected &&
    params.employees !== undefined &&
    params.employees < (allowSingleEmployeeRisk ? 1 : 2)
  )
    return block(
      'Resultado protegido: este grupo possui menos de dois empregados.' +
        guidance,
    );
  if (
    params.identityProtected &&
    (params.employees === undefined || !Number.isFinite(params.employees))
  )
    return block(
      'Resultado protegido: não foi possível verificar a quantidade de empregados deste grupo. Confira o cadastro e os vínculos organizacionais.' +
        guidance,
    );
  if (params.kind === 'question' && params.respondents === 1)
    return block(
      'Resposta protegida: há apenas um respondente válido nesta pergunta. Perguntas com identidade protegida exigem pelo menos duas respostas diferentes.' +
        guidance,
    );
  if (params.kind === 'question' && params.unanimous)
    return block(
      'Resposta protegida por unanimidade: todos os respondentes deste recorte marcaram a mesma alternativa. A alternativa e sua distribuição foram ocultadas.' +
        guidance,
    );
  if (params.respondents < minimum)
    return block(
      `Resultado protegido: há ${params.respondents} respondente(s) válido(s) e o mínimo aplicável é ${minimum}. ` +
        (params.kind === 'question'
          ? params.identityProtected
            ? 'Com identidade protegida, perguntas exigem pelo menos duas respostas válidas e não unânimes.'
            : 'Como a identidade está disponível aos usuários com acesso à participação, perguntas exigem pelo menos três respostas válidas e não unânimes.'
          : params.identityProtected
            ? 'A identidade está protegida, mas o mínimo dos fatores de risco não foi atingido. O Administrador Máximo pode ajustar o mínimo com confirmação de responsabilidade.'
            : 'A identidade dos participantes está disponível aos usuários com acesso à participação. Proteja a identidade nas configurações de privacidade' +
              (params.kind === 'risk'
                ? ' ou solicite ao Administrador Máximo o ajuste do mínimo, com confirmação de responsabilidade.'
                : '.')) +
        guidance,
    );
  if (params.kind === 'question' && params.complementary)
    return block(
      'Resposta protegida: a comparação deste recorte com o total permitiria reconstruir um resultado protegido por resposta única, unanimidade ou mínimo de respondentes.' +
        guidance,
    );
  return { protected: false, minimum };
}

/** A complement is evaluated under the same rules as the displayed question. */
export function isQuestionComplementProtected(params: {
  answers: readonly {
    participantsAnswersId: string;
    selectedOptionsIds: string[];
  }[];
  selectedIds?: ReadonlySet<string> | null;
  validOptionIds: ReadonlySet<string>;
  identityProtected: boolean;
}): boolean {
  if (!params.selectedIds) return false;
  const outside = params.answers.filter(
    (a) =>
      !params.selectedIds!.has(a.participantsAnswersId) &&
      a.selectedOptionsIds.some((id) => params.validOptionIds.has(id)),
  );
  const ids = new Set(outside.map((a) => a.participantsAnswersId));
  if (!ids.size) return false;
  return (
    ids.size < (params.identityProtected ? 2 : 3) ||
    [...params.validOptionIds].some((option) =>
      [...ids].every((id) =>
        outside.some(
          (a) =>
            a.participantsAnswersId === id &&
            a.selectedOptionsIds.includes(option),
        ),
      ),
    )
  );
}
