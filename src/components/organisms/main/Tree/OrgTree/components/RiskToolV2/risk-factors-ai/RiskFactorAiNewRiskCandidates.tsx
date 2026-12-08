import { useAiRiskTypeCategory } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/useAiRiskTypeCategory';
import { aiRiskAccordionSummarySx } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/ai-risk-accordion.styles';
import { useAiRiskSuggestionEdits } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/useAiRiskSuggestionEdits';
import { AiRiskSuggestionCard } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/AiRiskSuggestionCard';
import { AiRiskTypeGroups } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/AiRiskTypeGroups';
import React, { useCallback, useMemo, useState } from 'react';

import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SText } from '@v2/components/atoms/SText/SText';
import type { DetailedRisk } from '@v2/services/security/characterization/characterization/ai-analyze-characterization/service/ai-analyze-characterization.types';
import { useSnackbar } from 'notistack';

import { CharacterizationAiRiskAnalysisState } from 'components/organisms/modals/ModalAddCharacterization/hooks/useCharacterizationAiRiskAnalysisState';
import { filterNewAiRiskSuggestions } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/filter-new-ai-risk-suggestions.util';
import { useMutUpsertManyRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertManyRiskData';
import { useQueryRiskDataByGho } from 'core/services/hooks/queries/useQueryRiskDataByGho';

import { buildCatalogOnlyRiskLinkPayload } from '../suggest-catalog-risks-ai/build-catalog-only-risk-link-payload.util';
import { buildExistingRiskReviewFromDetailedRisk } from './build-existing-risk-review-from-detailed-risk.util';

type Props = {
  analysis: CharacterizationAiRiskAnalysisState;
  companyId: string;
  workspaceId?: string;
  entityId: string;
  riskGroupId?: string;
};

/**
 * Candidatos de riscos novos da Análise geral — inclusão mínima (keepEmpty).
 * Não dispara OpenAI; reutiliza sessão + colunas pendentes existentes.
 */
export function RiskFactorAiNewRiskCandidates({
  analysis,
  companyId: _companyId,
  workspaceId,
  entityId,
  riskGroupId,
}: Props) {
  const { enqueueSnackbar } = useSnackbar();
  const upsertMany = useMutUpsertManyRiskData();
  const { data: existingRiskData = [], refetch } = useQueryRiskDataByGho(
    riskGroupId || '',
    entityId,
  );
  const [busyRiskId, setBusyRiskId] = useState<string | null>(null);

  const {
    visibleSuggestions,
    addedRiskIdsSet,
    dismissSuggestion,
    markRiskAdded,
    mergeIncomingExistingRiskReviews,
    modifiedRisks,
    setModifiedRisks,
    expandedSuggestionIdsSet,
    setSuggestionExpanded,
    expandAllSuggestions,
    collapseAllSuggestions,
  } = analysis;

  const getRiskCategory = useAiRiskTypeCategory();

  const edits = useAiRiskSuggestionEdits({
    visibleSuggestions,
    modifiedRisks,
    setModifiedRisks,
  });

  const existingRiskIds = useMemo(
    () =>
      new Set(
        (existingRiskData || [])
          .map((row) => row.riskId)
          .filter(Boolean) as string[],
      ),
    [existingRiskData],
  );

  const candidates = useMemo(
    () =>
      filterNewAiRiskSuggestions({
        suggestions: visibleSuggestions,
        existingRiskIds,
        addedRiskIds: addedRiskIdsSet,
      }),
    [addedRiskIdsSet, existingRiskIds, visibleSuggestions],
  );

  const handleAdd = useCallback(
    async (risk: DetailedRisk) => {
      if (!riskGroupId || !entityId || busyRiskId) return;
      if (existingRiskIds.has(risk.id)) {
        markRiskAdded(risk.id);
        enqueueSnackbar('Este fator já está vinculado à tabela.', {
          variant: 'info',
        });
        return;
      }

      const payload = buildCatalogOnlyRiskLinkPayload({
        riskGroupId,
        entityId,
        selectedRiskIds: [risk.id],
        workspaceId,
      });
      if (!payload) return;

      setBusyRiskId(risk.id);
      try {
        await upsertMany.mutateAsync(payload);
        const refreshed = await refetch();
        const rows = refreshed.data || [];
        const saved =
          rows.find((row) => row.riskId === risk.id) ||
          rows.find((row) => row.riskFactor?.id === risk.id);

        mergeIncomingExistingRiskReviews([
          buildExistingRiskReviewFromDetailedRisk({
            risk,
            riskFactorDataId: saved?.id,
          }),
        ]);
        markRiskAdded(risk.id);
        enqueueSnackbar(
          `"${risk.name}" vinculado. As sugestões da IA ficaram pendentes nas colunas — confirme item a item.`,
          { variant: 'success' },
        );
      } catch {
        // snackbar do mutation
      } finally {
        setBusyRiskId(null);
      }
    },
    [
      busyRiskId,
      enqueueSnackbar,
      entityId,
      existingRiskIds,
      markRiskAdded,
      mergeIncomingExistingRiskReviews,
      refetch,
      riskGroupId,
      upsertMany,
      workspaceId,
    ],
  );

  if (!riskGroupId || !candidates.length) return null;

  const count = candidates.length;

  return (
    <Accordion
      defaultExpanded={false}
      disableGutters
      elevation={0}
      sx={{
        '&&': {
          mt: '24px',
          mb: '24px',
          border: 0,
          borderTop: '1px solid',
          borderColor: 'divider',
          borderRadius: 0,
          backgroundColor: 'transparent',
          backgroundImage: 'none',
          boxShadow: 'none',
        },
        '&:before': { display: 'none' },
      }}
      data-testid="risk-factor-ai-new-risk-candidates"
    >
      <AccordionSummary
        expandIcon={<ChevronRightIcon />}
        sx={{ ...aiRiskAccordionSummarySx, px: 0, py: 4 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <SText
            component="h3"
            variant="h6"
            color="text.primary"
            sx={{
              fontWeight: 700,
              fontSize: { xs: '1.125rem', sm: '1.25rem' },
            }}
          >
            Novos fatores sugeridos pela IA
          </SText>
          <SText variant="body2" color="text.secondary">
            {count === 1
              ? '1 fator pendente de revisão'
              : `${count} fatores pendentes de revisão`}
          </SText>
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ px: { xs: 0, sm: '32px' }, pt: 0, pb: 8 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 6,
            mb: 8,
          }}
        >
          <SText
            variant="body2"
            color="text.secondary"
            sx={{ maxWidth: '72ch' }}
          >
            Revise as sugestões antes de incluir. Incluir fator cria apenas o
            vínculo na tabela; probabilidade, fontes, controles e recomendações
            ficam pendentes nas colunas para confirmação individual.
          </SText>
        </Box>
        <AiRiskTypeGroups
          categoryPills
          getCategory={getRiskCategory}
          risks={candidates}
          expandedKeys={expandedSuggestionIdsSet}
          onExpandedChange={setSuggestionExpanded}
          getRiskKey={(risk) => risk.id}
          onCategoryExpandedChange={(keys, expanded) =>
            expanded ? expandAllSuggestions(keys) : collapseAllSuggestions(keys)
          }
          renderRisk={(originalRisk) => {
            const risk = edits.getCurrentRisk(originalRisk.id) || originalRisk;
            return (
              <AiRiskSuggestionCard
                key={risk.id}
                risk={risk}
                isAdded={false}
                expanded={expandedSuggestionIdsSet.has(risk.id)}
                onExpandedChange={(expanded) =>
                  setSuggestionExpanded(risk.id, expanded)
                }
                onDismiss={() => dismissSuggestion(risk.id)}
                onAdd={() => void handleAdd(risk)}
                loading={busyRiskId === risk.id}
                disabled={!!busyRiskId}
                edits={edits}
                addLabel="Incluir fator"
                dismissLabel="Descartar sugestão"
              />
            );
          }}
        />
      </AccordionDetails>
    </Accordion>
  );
}
