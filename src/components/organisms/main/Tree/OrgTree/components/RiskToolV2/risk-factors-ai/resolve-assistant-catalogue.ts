import type { AssistantCatalogueReview } from './AssistantCatalogueDialog';
import { api } from 'core/services/apiClient';
import type { IRecMed, IGenerateSource } from 'core/interfaces/api/IRiskFactors';
import type { RiskFactorAiPendingSuggestion } from './risk-factor-ai-pending.util';

type Confirm = (options: {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  variant?: 'info' | 'warning';
}) => Promise<boolean>;
/** The editorial/catalogue service is shared with the manual form. Never use
 * text search results as identity, and never attach the counterpart here. */
export async function resolveAssistantCatalogue(params: {
  suggestion: RiskFactorAiPendingSuggestion;
  canUpdateCatalogue?: boolean;
  companyId: string;
  confirm: Confirm;
  choose: (review: AssistantCatalogueReview) => Promise<string | null>;
  isActive: () => boolean;
}): Promise<IRecMed | IGenerateSource | null> {
  const { suggestion, isActive, confirm } = params;
  const source = suggestion.field === 'generateSource';
  const endpoint = source ? '/generate-source' : '/rec-med';
  const role = source ? 'source' :
    suggestion.action === 'accept-recommendation'
      ? 'recommendation'
      : 'control';
  const classification = source ? 'Fonte geradora' : suggestion.field.includes('Engineering')
    ? 'ENG'
    : 'ADM';
  // A concrete risk carries a null subtype; only general catalogue roots use a
  // subtype qualifier. The server validates the scope against current records.
  const context = source ? {
    companyId: params.companyId, riskId: suggestion.riskId,
  } : {
    companyId: params.companyId, role, classification,
    riskScopes: [{ riskId: suggestion.riskId, riskSubTypeId: null }],
  };
  const validateSelection = (item: IRecMed | IGenerateSource) => {
    if (source) {
      const value = item as IGenerateSource;
      if (!value || typeof value.id !== 'string' || !value.id.trim() || typeof value.name !== 'string' || !value.name.trim() || value.name.length > 3000 || value.riskId !== suggestion.riskId || value.status !== 'ACTIVE')
        throw new Error('Fonte retornada inválida para o fator de risco.');
      return value;
    }
    const recMed = item as IRecMed;
    const label = role === 'recommendation' ? recMed?.recName : recMed?.medName;
    const opposite = role === 'recommendation' ? recMed?.medName : recMed?.recName;
    const type = role === 'recommendation' ? recMed?.recType : recMed?.medType;
    if (
      !item ||
      typeof item.id !== 'string' ||
      !item.id.trim() ||
      typeof label !== 'string' ||
      !label.trim() ||
      label.length > 3000 ||
      opposite?.trim() ||
      type !== classification ||
      item.status !== 'ACTIVE'
    )
      throw new Error('Cadastro retornado inválido para o papel solicitado.');
    return item;
  };
  const { data: review } = await api.post(
    `${endpoint}/neutral-language`,
    { ...context, text: suggestion.value },
    { timeout: 70000 },
  );
  if (!isActive()) return null;
  if (
    !review ||
    !['REVISED', 'UNCHANGED', 'NEEDS_CONTEXT'].includes(review.status) ||
    typeof review.note !== 'string' ||
    !Array.isArray(review.existingOptions) ||
    review.existingOptions.length > 2 ||
    review.existingOptions.some(
      (o: any) =>
        !o ||
        typeof o.id !== 'string' ||
        !o.id.trim() ||
        typeof o.label !== 'string' ||
        !o.label.trim() ||
        o.label.length > 3000 ||
        typeof o.reason !== 'string' ||
        !o.reason.trim() ||
        o.reason.length > 400 ||
        o.role !== role ||
        o.classification !== classification,
    ) ||
    new Set(review.existingOptions.map((o: any) => o.id)).size !==
      review.existingOptions.length
  )
    throw new Error('Consulta de catálogo inválida.');
  if (review.status === 'NEEDS_CONTEXT') throw new Error(review.note);
  if (
    typeof review.suggestion !== 'string' ||
    !review.suggestion.trim() ||
    review.suggestion.length > 3000
  )
    throw new Error('Descrição neutra inválida.');
  const choice = await params.choose(review);
  if (!choice || !isActive()) return null;
  if (choice !== 'new') {
    const update = choice.startsWith('update:');
    if (update && !params.canUpdateCatalogue) throw new Error('Apenas o MASTER do sistema pode atualizar o catálogo.');
    const chosenId = update ? choice.slice('update:'.length) : choice;
    const option = review.existingOptions.find(
      (option: any) => option.id === chosenId,
    );
    if (!option) throw new Error('Opção inválida.');
    if (update) {
      const confirmed = await confirm({
        title: 'Atualizar o cadastro e usar?',
        message: `Texto atual: ${option.label}\n\nNovo texto (sugestão original da IA): ${suggestion.value}\n\n${option.system ? 'Este cadastro é GLOBAL. A alteração afeta todas as empresas que utilizam este item.' : 'A alteração afeta todos os locais que utilizam este cadastro.'} O mesmo ID e os vínculos serão mantidos. Confira se o novo texto continua adequado a todos esses usos.`,
        confirmText: 'Atualizar cadastro e usar', cancelText: 'Cancelar', variant: 'warning',
      });
      if (!confirmed || !isActive()) return null;
      const { data } = await api.post<IRecMed | IGenerateSource>(`${endpoint}/catalogue-update`, {
        ...context, id: option.id, expectedLabel: option.label, text: suggestion.value, confirmed: true,
      });
      if (!isActive()) return null;
      if (data.id !== option.id) throw new Error('Identidade de catálogo inválida.');
      return validateSelection(data);
    }
    const { data } = await api.post<IRecMed | IGenerateSource>(`${endpoint}/existing-selection`, {
      ...context,
      id: option.id,
      expectedLabel: option.label,
    });
    if (!isActive()) return null;
    if (data.id !== option.id)
      throw new Error('Identidade de catálogo inválida.');
    return validateSelection(data);
  }
  const confirmed = await confirm({
    title: 'Confirmar novo cadastro?',
    message: `Texto original: ${suggestion.value}\n\nProposta em linguagem neutra: ${review.suggestion}\n\n${review.note}\n\nConfira equipamentos, condições, frequências, números e referências. ${source ? 'A fonte geradora será disponibilizada no catálogo e vinculada a este fator de risco.' : `O par será disponibilizado no catálogo com IDs distintos. Somente ${role === 'recommendation' ? 'a recomendação será adicionada à empresa; o controle não será marcado como implantado' : 'o controle confirmado como existente será adicionado à empresa'}.`}`,
    confirmText: 'Confirmar novo cadastro',
    cancelText: 'Cancelar',
    variant: 'warning',
  });
  if (!confirmed || !isActive()) return null;
  const { data } = await api.post<IRecMed | IGenerateSource>(`${endpoint}/suggestion-confirmation`, {
    ...context,
    text: review.suggestion,
    confirmed: true,
  });
  return isActive() ? validateSelection(data) : null;
}
