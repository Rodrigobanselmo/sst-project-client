import type { AssistantCatalogueReview } from './AssistantCatalogueDialog';
import { api } from 'core/services/apiClient';
import type { IRecMed } from 'core/interfaces/api/IRiskFactors';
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
  companyId: string;
  confirm: Confirm;
  choose: (review: AssistantCatalogueReview) => Promise<string | null>;
  isActive: () => boolean;
}): Promise<IRecMed | null> {
  const { suggestion, isActive, confirm } = params;
  const role =
    suggestion.action === 'accept-recommendation'
      ? 'recommendation'
      : 'control';
  const classification = suggestion.field.includes('Engineering')
    ? 'ENG'
    : 'ADM';
  // A concrete risk carries a null subtype; only general catalogue roots use a
  // subtype qualifier. The server validates the scope against current records.
  const context = {
    companyId: params.companyId,
    role,
    classification,
    riskScopes: [{ riskId: suggestion.riskId, riskSubTypeId: null }],
  };
  const validateSelection = (item: IRecMed) => {
    const label = role === 'recommendation' ? item?.recName : item?.medName;
    const opposite = role === 'recommendation' ? item?.medName : item?.recName;
    const type = role === 'recommendation' ? item?.recType : item?.medType;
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
    '/rec-med/neutral-language',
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
    const option = review.existingOptions.find(
      (option: any) => option.id === choice,
    );
    if (!option) throw new Error('Opção inválida.');
    const { data } = await api.post<IRecMed>('/rec-med/existing-selection', {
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
    message: `Texto original: ${suggestion.value}\n\nProposta em linguagem neutra: ${review.suggestion}\n\n${review.note}\n\nConfira equipamentos, condições, frequências, números e referências. O par será disponibilizado no catálogo com IDs distintos. Somente ${role === 'recommendation' ? 'a recomendação será adicionada à empresa; o controle não será marcado como implantado' : 'o controle confirmado como existente será adicionado à empresa'}.`,
    confirmText: 'Confirmar novo cadastro',
    cancelText: 'Cancelar',
    variant: 'warning',
  });
  if (!confirmed || !isActive()) return null;
  const { data } = await api.post<IRecMed>('/rec-med/suggestion-confirmation', {
    ...context,
    text: review.suggestion,
    confirmed: true,
  });
  return isActive() ? validateSelection(data) : null;
}
