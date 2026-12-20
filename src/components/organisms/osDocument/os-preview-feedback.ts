type PreviewFeedback = {
  severity: 'info' | 'warning' | 'error';
  message: string;
};

/** Only the documented absence response is a model limitation, not arbitrary 404s. */
export function isMissingOsSystemModelError(error: unknown): boolean {
  const response = (
    error as {
      response?: { status?: number; data?: { message?: unknown } };
    } | null
  )?.response;
  const message = response?.data?.message;
  const expected = 'O padrão de OS da SimpleSST ainda não foi cadastrado.';
  return (
    response?.status === 404 &&
    (message === expected ||
      (Array.isArray(message) && message.includes(expected)))
  );
}

type PreviewStatus = {
  companyError: boolean;
  modelError: boolean;
  needsSystemModel: boolean;
  systemError: boolean;
  systemModelMissing: boolean;
  systemModelEmpty: boolean;
  employeeSelected: boolean;
  employeeError: boolean;
  renderError: boolean;
  rendered: boolean;
};

/** One mutually exclusive message; real failures always precede model guidance. */
export function resolveOsPreviewFeedback(
  status: PreviewStatus,
): PreviewFeedback | undefined {
  if (status.companyError || status.modelError)
    return {
      severity: 'error',
      message:
        'Não foi possível carregar os dados da empresa ou o modelo da OS. Tente novamente. Se o problema persistir, solicite suporte.',
    };
  if (status.employeeSelected && status.employeeError)
    return {
      severity: 'error',
      message:
        'Não foi possível carregar os dados do funcionário para preparar a OS. Tente novamente ou selecione outro funcionário. Se o problema persistir, solicite suporte.',
    };
  if (
    status.needsSystemModel &&
    status.systemError &&
    !status.systemModelMissing
  )
    return {
      severity: 'error',
      message:
        'Não foi possível carregar o padrão de OS da SimpleSST. Tente novamente. Se o problema persistir, solicite suporte.',
    };
  if (status.renderError)
    return {
      severity: 'error',
      message:
        'Os dados da OS foram carregados, mas não foi possível gerar a prévia do PDF. Tente novamente. Se o problema persistir, solicite suporte.',
    };
  if (
    status.needsSystemModel &&
    (status.systemModelMissing || status.systemModelEmpty)
  )
    return {
      severity: 'warning',
      message:
        'Esta empresa ainda não possui conteúdo próprio de OS e o padrão SimpleSST não está disponível. Defina um modelo de OS para preparar a prévia.',
    };
  if (status.rendered && status.needsSystemModel)
    return {
      severity: 'info',
      message:
        'Prévia gerada com o padrão SimpleSST. Esta empresa ainda não possui conteúdo próprio de OS.',
    };
}
