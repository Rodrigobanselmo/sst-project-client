import type {
  IRecMed,
  IGenerateSource,
} from 'core/interfaces/api/IRiskFactors';
import type { IUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';

import {
  buildPendingAcceptPayload,
  RiskFactorAiPendingRiskData,
  RiskFactorAiPendingSuggestion,
} from './risk-factor-ai-pending.util';
import { riskDataAlreadyContainsFieldValue } from './risk-factors-ai-scope.util';

export type AcceptPendingAiSuggestionResult =
  | 'applied'
  | 'already-registered'
  | 'cancelled'
  | 'invalid'
  | 'failed';

/**
 * Ordem obrigatória: confirmação humana, gravação pela linha, confirmação do cadastro
 * e só então a marcação como aplicada. Qualquer falha mantém a sugestão pendente.
 */
export async function acceptPendingAiSuggestion(params: {
  resolveCatalogue?: () => Promise<IRecMed | IGenerateSource | null>;
  isActive?: () => boolean;
  beforeWrite?: () => Promise<boolean>;
  suggestion: RiskFactorAiPendingSuggestion;
  riskData: RiskFactorAiPendingRiskData & { id?: string; riskId?: string };
  companyId: string;
  headerWorkspaceId?: string | null;
  confirmExistence: (value: string) => Promise<boolean>;
  write: (payload: Partial<IUpsertRiskData>) => Promise<RiskFactorAiPendingRiskData | void> | void;
  readSavedRow: () => Promise<RiskFactorAiPendingRiskData | null | undefined>;
  markApplied: (key: string) => void;
  onExistenceConfirmed?: () => Promise<void> | void;
}): Promise<AcceptPendingAiSuggestionResult> {
  if (params.isActive && !params.isActive()) return 'cancelled';
  const { suggestion } = params;
  const isExistingControl = suggestion.action === 'confirm-existence';

  if (
    riskDataAlreadyContainsFieldValue(
      suggestion.field,
      suggestion.value,
      params.riskData,
    )
  ) {
    try {
      if (params.beforeWrite && !(await params.beforeWrite()))
        return 'cancelled';
    } catch {
      return 'failed';
    }
    if (params.isActive && !params.isActive()) return 'cancelled';
    params.markApplied(suggestion.key);
    return 'already-registered';
  }

  if (isExistingControl && !params.resolveCatalogue) {
    const confirmed = await params.confirmExistence(suggestion.value);
    if (!confirmed) return 'cancelled';
  }

  if (params.isActive && !params.isActive()) return 'cancelled';
  let selected: IRecMed | IGenerateSource | null = null;
  if (params.resolveCatalogue) {
    try {
      selected = await params.resolveCatalogue();
    } catch {
      return 'failed';
    }
    if (!selected || (params.isActive && !params.isActive()))
      return 'cancelled';
  }
  const payload = buildPendingAcceptPayload({
    suggestion,
    riskData: params.riskData,
    companyId: params.companyId,
    headerWorkspaceId: params.headerWorkspaceId,
  });
  if (!payload) return 'invalid';
  if (selected) {
    // Retain the column's normal residual calculation and attach one role by ID.
    delete payload.generateSourcesAddOnly;
    delete payload.recAddOnly;
    delete payload.admsAddOnly;
    delete payload.engsAddOnly;
    if (suggestion.field === 'generateSource')
      payload.generateSources = [selected.id];
    else if (suggestion.action === 'accept-recommendation')
      payload.recs = [selected.id];
    else if (suggestion.field === 'existingEngineeringMeasures')
      payload.engs = [{ recMedId: selected.id }];
    else payload.adms = [selected.id];
  }

  try {
    if (params.beforeWrite && !(await params.beforeWrite())) return 'cancelled';
    if (params.isActive && !params.isActive()) return 'cancelled';
    const receipt = await params.write(payload);
    const saved = receipt || await params.readSavedRow();
    if (params.isActive && !params.isActive()) return 'cancelled';
    if (
      !saved ||
      !(selected
        ? (suggestion.field === 'generateSource'
            ? saved.generateSources
            : suggestion.action === 'accept-recommendation'
              ? saved.recs
              : suggestion.field === 'existingEngineeringMeasures'
                ? saved.engs
                : saved.adms
          )?.some((item) => item.id === selected!.id)
        : riskDataAlreadyContainsFieldValue(
            suggestion.field,
            suggestion.value,
            saved,
          ))
    ) {
      return 'failed';
    }
  } catch {
    return 'failed';
  }

  params.markApplied(suggestion.key);
  if (isExistingControl && params.onExistenceConfirmed) {
    try {
      await params.onExistenceConfirmed();
    } catch {
      // O controle já está cadastrado; o registro de confirmação é auxiliar.
    }
  }
  return 'applied';
}
