import type { DocumentProps } from '@react-pdf/renderer';
import React from 'react';

import type { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import { FormAiAnalysisStatusEnum } from '@v2/models/form/models/form-questions-answers-analysis/form-questions-answers-analysis-browse-result.model';
import type { FormQuestionsAnswersBrowseModel } from '@v2/models/form/models/form-questions-answers/form-questions-answers-browse.model';
import { browseFormQuestionsAnswersAnalysis } from '@v2/services/forms/form-questions-answers-analysis/browse-form-questions-answers-analysis/service/browse-form-questions-answers-analysis.service';
import { browseFormQuestionsAnswersRisks } from '@v2/services/forms/form-questions-answers/browse-form-questions-answers-risks/service/browse-form-questions-answers-risks.service';
import { readRiskNarrativeDiagnostic } from '@v2/services/forms/risk-narrative-diagnostic/service/risk-narrative-diagnostic.service';

import type { ParticipantGroupForIndicators } from './buildParticipantGroupsForIndicators';
import { buildParticipantGroupsForIndicators } from './buildParticipantGroupsForIndicators';
import { buildRiskAnalysisViewContext } from './buildRiskAnalysisViewContext';
import { buildRiskNarrativeDiagnosticScope } from './buildRiskNarrativeDiagnosticScope';
import { loadSystemRiskMatrixPresentationForPdf } from './riskAnalysisMatrixLabels';

/**
 * Gera o PDF de Análise de Riscos no navegador (`buildRiskAnalysisPdfDataset` + `PdfFormRiskAnalysis`).
 */
export async function exportFormRiskAnalysisPdfInBrowser(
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

  onProgress?.('Carregando bibliotecas...');
  await yieldToUI();

  const { pdf } = await import('@react-pdf/renderer');
  const { default: PdfFormRiskAnalysis } = await import(
    'components/pdfs/documents/formsRiskAnalysis/formsRiskAnalysis.pdf'
  );
  const { buildRiskAnalysisPdfDataset } = await import(
    './buildRiskAnalysisPdfDataset'
  );

  onProgress?.('Carregando dados de riscos...');
  await yieldToUI();

  const [risksData, analysisData, systemPresentation] = await Promise.all([
    browseFormQuestionsAnswersRisks({
      companyId: params.accessCompanyId,
      applicationId: params.formApplication.id,
    }),
    browseFormQuestionsAnswersAnalysis({
      companyId: params.accessCompanyId,
      applicationId: params.formApplication.id,
    }),
    loadSystemRiskMatrixPresentationForPdf(params.accessCompanyId),
  ]);

  if (!risksData) {
    throw new Error('Não foi possível carregar os dados de análise de riscos.');
  }

  onProgress?.('Aplicando recorte visível...');
  await yieldToUI();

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

  if (allowedEntityIds?.size === 0)
    throw new Error(
      'Nenhum setor disponível no recorte selecionado para exportação.',
    );
  const narrativeScope = buildRiskNarrativeDiagnosticScope({
    audienceSubmissionIds: params.audienceSubmissionIds,
    selectedGroupingQuestionId: params.selectedGroupingQuestionId,
    visibleParticipantGroups,
    allowedEntityIds,
    groupingLabel: params.selectedGroupingLabel,
  });

  onProgress?.('Carregando diagnóstico narrativo salvo...');
  await yieldToUI();

  const narrativeDiagnostic = await readRiskNarrativeDiagnostic({
    companyId: params.accessCompanyId,
    formApplicationId: params.formApplication.id,
    scope: narrativeScope,
  });

  const narrativeDiagnosticMarkdown =
    narrativeDiagnostic?.status === FormAiAnalysisStatusEnum.DONE
      ? narrativeDiagnostic.contentMarkdown
      : null;

  const dataset = buildRiskAnalysisPdfDataset({
    audienceSubmissionIds: params.audienceSubmissionIds,
    risksData,
    analysisData,
    formQuestionsAnswers: params.formQuestionsAnswers,
    visibleParticipantGroups,
    selectedGroupingQuestionId: params.selectedGroupingQuestionId,
    selectedGroupingLabel: params.selectedGroupingLabel,
    narrativeDiagnosticMarkdown,
    hierarchyIdToWorkspaceName,
    applicationWorkspaceNames,
    systemPresentation,
  });

  if (params.audienceSubmissionIds != null && !dataset.grouping.active) {
    dataset.grouping = {
      active: true,
      questionLabel: 'Público selecionado — setores correspondentes',
    };
  }

  const issuedAt = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date());

  onProgress?.('Renderizando PDF...');
  await yieldToUI();

  const element = React.createElement(PdfFormRiskAnalysis, {
    refined: true,
    data: dataset,
    meta: {
      formName: params.formApplication.form.name,
      applicationName: params.formApplication.name,
      issuedAt,
    },
  });

  const blob = await pdf(element as React.ReactElement<DocumentProps>).toBlob();

  onProgress?.('Finalizando download...');
  await yieldToUI();

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'relatorio-analise-riscos.pdf';
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
