import type { DocumentProps } from '@react-pdf/renderer';
import React from 'react';

import type { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import type { FormQuestionsAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-questions-answers-browse.model';
import { browseFormQuestionsAnswersRisks } from '@v2/services/forms/form-questions-answers/browse-form-questions-answers-risks/service/browse-form-questions-answers-risks.service';
import { readFrpsExplainabilityTechnicalReport } from '@v2/services/forms/form-questions-answers-analysis/frps-explainability-technical-report/frps-explainability-technical-report.service';

import { buildParticipantGroupsForIndicators } from './buildParticipantGroupsForIndicators';
import { buildRiskAnalysisViewContext } from './buildRiskAnalysisViewContext';
import { buildFrpsTechnicalReportFilename } from './sanitizeFrpsTechnicalReportFilename';

/**
 * Gera o Relatório Técnico de Fontes Geradoras e Medidas de Prevenção.
 * Consome somente o endpoint batch de relatório (sem resolve/alias no client).
 */
export async function exportFrpsExplainabilityTechnicalReportPdfInBrowser(
  params: {
    audienceSubmissionIds?: string[] | null;
    formApplication: FormApplicationReadModel;
    accessCompanyId: string;
    formQuestionsAnswers: FormQuestionsAnswersBrowseModel;
    selectedGroupingQuestionId: string | null;
    selectedGroupingLabel?: string | null;
    hierarchyGroups: Array<{
      id: string;
      name: string;
      hierarchyIds: string[];
    }>;
    visibleParticipantGroupIds?: string[];
  },
  onProgress?: (message: string) => void,
): Promise<void> {
  const yieldToUI = () => new Promise((resolve) => setTimeout(resolve, 0));

  onProgress?.('Gerando relatório técnico...');
  await yieldToUI();

  const { pdf } = await import('@react-pdf/renderer');
  const { default: FrpsExplainabilityTechnicalReportPdf } = await import(
    'components/pdfs/documents/frpsExplainabilityTechnicalReport/frpsExplainabilityTechnicalReport.pdf'
  );

  onProgress?.('Carregando recorte da análise...');
  await yieldToUI();

  const risksData = await browseFormQuestionsAnswersRisks({
    companyId: params.accessCompanyId,
    applicationId: params.formApplication.id,
  });

  if (!risksData) {
    throw new Error('Não foi possível carregar os dados do recorte.');
  }

  const applicationWorkspaces = params.formApplication.participants.workspaces;
  const applicationWorkspaceNames = applicationWorkspaces.map(
    (workspace) => workspace.name,
  );
  // Use only structural metadata already authorized by the results/risk endpoints.
  // Exporting aggregate risks must never require access to nominal participants.
  const { entityEstablishmentMap: hierarchyIdToWorkspaceName } =
    buildRiskAnalysisViewContext({
      formQuestionsAnswers: params.formQuestionsAnswers,
      visibleParticipantGroups: [],
      selectedGroupingQuestionId: null,
      entityMap: risksData.entityMap,
      entityEstablishmentMapFromApi: risksData.entityEstablishmentMap,
      applicationWorkspaceNames,
    });

  const participantGroups = buildParticipantGroupsForIndicators({
    formQuestionsAnswers: params.formQuestionsAnswers,
    selectedGroupingQuestionId: params.selectedGroupingQuestionId,
    hierarchyGroups: params.hierarchyGroups,
    groupingEnrichment: {
      entityMap: risksData.entityMap,
      hierarchyIdToWorkspaceName,
      applicationWorkspaces,
      applicationWorkspaceNames,
    },
  });

  const visibleParticipantGroups = params.selectedGroupingQuestionId
    ? params.visibleParticipantGroupIds
      ? participantGroups.filter((g) =>
          params.visibleParticipantGroupIds!.includes(g.id),
        )
      : participantGroups
    : participantGroups;

  const { allowedEntityIds } = buildRiskAnalysisViewContext({
    audienceSubmissionIds: params.audienceSubmissionIds,
    formQuestionsAnswers: params.formQuestionsAnswers,
    visibleParticipantGroups,
    selectedGroupingQuestionId: params.selectedGroupingQuestionId,
    entityMap: risksData.entityMap,
    entityEstablishmentMapFromApi: risksData.entityEstablishmentMap,
    hierarchyIdToWorkspaceName,
    applicationWorkspaceNames,
  });

  // null = sem filtro de agrupamento (mesmo comportamento da Análise de Riscos).
  const hierarchyIds =
    allowedEntityIds == null ? undefined : [...allowedEntityIds];
  if (hierarchyIds?.length === 0) {
    throw new Error(
      'Nenhum setor disponível no recorte selecionado para exportação.',
    );
  }
  const recorteLabel = params.selectedGroupingQuestionId
    ? params.selectedGroupingLabel || 'Recorte por agrupamento'
    : params.audienceSubmissionIds != null
      ? 'Público selecionado — setores correspondentes'
      : 'Todos os setores do formulário';

  onProgress?.('Carregando fundamentação conceitual...');
  await yieldToUI();

  const report = await readFrpsExplainabilityTechnicalReport({
    companyId: params.accessCompanyId,
    applicationId: params.formApplication.id,
    hierarchyIds:
      hierarchyIds && hierarchyIds.length > 0 ? hierarchyIds : undefined,
    groupingLabel: params.selectedGroupingLabel ?? null,
    recorteLabel,
  });

  onProgress?.('Montando PDF...');
  await yieldToUI();

  const element = React.createElement(FrpsExplainabilityTechnicalReportPdf, {
    data: report,
  });
  const blob = await pdf(element as React.ReactElement<DocumentProps>).toBlob();

  onProgress?.('Finalizando download...');
  await yieldToUI();

  const filename = buildFrpsTechnicalReportFilename({
    applicationName: params.formApplication.name,
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
