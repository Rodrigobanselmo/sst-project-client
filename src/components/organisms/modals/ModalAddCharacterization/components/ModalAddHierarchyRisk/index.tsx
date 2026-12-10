import { RiskEditorTabActionsScope } from 'components/organisms/main/CompanyFlow/RiskEditorActionsContext';
import { resolveCharacterizationEntryStep } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/characterization-wizard-step.util';
import { CharacterizationRecordPages } from 'components/organisms/main/CompanyFlow/CharacterizationRecordPages';
import { EditorProbabilityAiScope } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/EditorProbabilityAiScope';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { ReactNode, useEffect, useMemo } from 'react';
import { Wizard } from 'react-use-wizard';

import { Box, CircularProgress, Grid } from '@mui/material';
import WizardTabs from 'components/organisms/main/Wizard/components/WizardTabs/WizardTabs';
import { RiskToolV2 } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/RiskTool';
import { ViewsDataEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/utils/view-data-type.constant';
import { normalizeChildrenIds } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/utils/normalizeChildrenIds';
import { IUseEditCharacterization } from 'components/organisms/modals/ModalAddCharacterization/hooks/useEditCharacterization';
import { HierarchyHomoTable } from 'components/organisms/tables/HierarchyHomoTable/HierarchyHomoTable';
import SText from 'components/atoms/SText';
import SFlex from 'components/atoms/SFlex';
import { resolveHierarchyTypeLabelsFromCompany } from 'core/constants/maps/hierarchy-type-labels';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { useQueryHierarchies } from 'core/services/hooks/queries/useQueryHierarchies';
import { useQueryRiskGroupData } from 'core/services/hooks/queries/useQueryRiskGroupData';
import { useQueryGHOAll } from 'core/services/hooks/queries/useQueryGHOAll';
import { buildGseCargoTabRows } from 'core/utils/gse-effective-office-membership.util';
import {
  hierarchyMapToCoverageNodes,
  officesForSelectedEstablishment,
} from '@v2/pages/companies/characterizations/components/CharacterizationTable/characterization-office-coverage.util';
import { getCurrentRiskGroupId } from '../../utils/get-current-risk-group-id.util';
import { RiskFactorsAiProvider } from 'components/organisms/main/Tree/OrgTree/components/RiskToolV2/risk-factors-ai/RiskFactorsAiProvider';
import { ModalAiAnalysisContent } from '../ModalAiAnalysisContent/ModalAiAnalysisContent';
import { ModalAiTraceabilityContent } from '../ModalAiTraceabilityContent/ModalAiTraceabilityContent';
import {
  selectGhoId,
  setGhoSelectedId,
  setGhoState,
} from 'store/reducers/hierarchy/ghoSlice';
import { setRiskAddState } from 'store/reducers/hierarchy/riskAddSlice';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { IGho } from 'core/interfaces/api/IGho';
import { ApplyCharacterizationWizardStep } from '@v2/pages/companies/characterization-edit/ApplyCharacterizationWizardStep';
import { CharacterizationEditStepErrorBoundary } from '@v2/pages/companies/characterization-edit/CharacterizationEditStepErrorBoundary';
import { canApplyCharacterizationWizardStep } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/characterization-wizard-step.util';
import {
  CHARACTERIZATION_WIZARD_STEP,
  CHARACTERIZATION_WIZARD_TAB_LABELS,
} from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/characterization-wizard-steps';

const RiskToolForCharacterization: React.FC<{
  riskGroupId: string;
  characterizationId: string;
  characterizationName?: string;
  riskContextCompanyId?: string;
  flowWithPage?: boolean;
}> = ({
  riskGroupId,
  characterizationId,
  characterizationName,
  riskContextCompanyId,
  flowWithPage = false,
}) => {
  const dispatch = useAppDispatch();
  const { data: ghoQuery } = useQueryGHOAll();
  const viewData = useAppSelector(
    (state) => state.riskAdd.viewData,
  ) as unknown as ViewsDataEnum;
  const selectedGhoId = useAppSelector(selectGhoId);

  // Embedded: keep view in Redux only — do not rewrite parent page URL
  // (URL ghoId/viewData churn blanks the inline characterization shell).
  useEffect(() => {
    if (!characterizationId) return;
    dispatch(
      setRiskAddState({
        viewData: ViewsDataEnum.CHARACTERIZATION as any,
      }),
    );
  }, [characterizationId, dispatch]);

  // Ambientes/Atividades: the edited characterization is the natural risk target.
  // Selecting it in Redux (without URL) keeps Add/Import enabled even when riskData = 0.
  useEffect(() => {
    if (!characterizationId) return;
    if (viewData !== ViewsDataEnum.CHARACTERIZATION) return;
    if (selectedGhoId === characterizationId) return;

    const ghoFromQuery = ghoQuery?.find((g) => g.id === characterizationId);
    const ghoRecord =
      ghoFromQuery ||
      ({
        id: characterizationId,
        name: characterizationName || '',
        description: characterizationName || '',
      } as IGho);

    const hierarchies =
      ghoRecord.hierarchyOnHomogeneous?.map((h) => h.hierarchyId) || [];

    dispatch(setGhoState({ data: ghoRecord, hierarchies }));
    dispatch(
      setGhoSelectedId({
        ...ghoRecord,
        childrenIds: normalizeChildrenIds((ghoRecord as any)?.children),
      } as any),
    );
  }, [
    characterizationId,
    characterizationName,
    dispatch,
    ghoQuery,
    selectedGhoId,
    viewData,
  ]);

  return (
    <Box
      sx={{
        height: flowWithPage ? 'auto' : '100%',
        minHeight: 0,
        overflow: flowWithPage ? 'visible' : 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <RiskToolV2
        riskGroupId={riskGroupId}
        riskContextCompanyId={riskContextCompanyId}
        embedded
        lockedViewData={ViewsDataEnum.CHARACTERIZATION}
        lockedGhoId={characterizationId}
        lockedGhoName={characterizationName}
        hideViewSwitcher
        hideGhoPicker
        disableEditGho
      />
    </Box>
  );
};

export const ModalAddHierarchyRisk = (
  props: IUseEditCharacterization & {
    mt?: number | string;
    children: ReactNode;
    embedded?: boolean;
    initialWizardStep?: number;
    focusField?: 'description' | 'processes' | 'considerations' | 'offices';
    focusRiskDataId?: string;
  },
) => {
  const {
    onAddHierarchy,
    hierarchies,
    dataLoading: characterizationLoading,
    isDetailLoading,
    isDetailError,
    mt = 10,
    isEdit,
    children,
    data,
    query,
    embedded = false,
    initialWizardStep,
    focusField,
    focusRiskDataId,
  } = props;
  const isDisable = !data?.type;

  const { data: riskGroupData, isLoading: isLoadingRiskGroup } =
    useQueryRiskGroupData(data.companyId || undefined);
  const riskGroupId = useMemo(
    () => getCurrentRiskGroupId(riskGroupData),
    [riskGroupData],
  );
  const { data: company } = useQueryCompany();
  const hierarchyQuery = useQueryHierarchies(data.companyId || undefined);
  const cargoWorkspaceId = data.workspaceId || '';
  const cargoCoverageRows = useMemo(() => {
    const nodes = officesForSelectedEstablishment(
      hierarchyMapToCoverageNodes(hierarchyQuery.data),
      cargoWorkspaceId,
    );
    if (!hierarchyQuery.isSuccess || !nodes.length || !hierarchies?.length) {
      return [];
    }

    const workspaceNamesById = (company?.workspace || []).reduce(
      (acc, workspace) => {
        acc[workspace.id] = workspace.name;
        return acc;
      },
      {} as Record<string, string>,
    );

    return buildGseCargoTabRows({
      nodes,
      hierarchies,
      gseWorkspaceIds: cargoWorkspaceId ? [cargoWorkspaceId] : [],
      workspaceNamesById,
      companyId: data.companyId,
      typeLabels: resolveHierarchyTypeLabelsFromCompany(company),
    });
  }, [
    cargoWorkspaceId,
    company,
    data.companyId,
    hierarchies,
    hierarchyQuery.data,
    hierarchyQuery.isSuccess,
  ]);

  const requestedStep = resolveCharacterizationEntryStep(
    !!isEdit,
    initialWizardStep,
  );
  const stepGate = canApplyCharacterizationWizardStep({
    requestedStep,
    hasType: !!data?.type,
    isEdit: !!isEdit,
    isDetailLoading: !!isDetailLoading,
    isDetailError: !!isDetailError,
  });
  // Intenção preservada; só aplica quando o detalhe está pronto.
  // Importante: NÃO passar `active={step}` ao WizardTabs — em wizard aninhado
  // (company-flow + editor) o goToStep contínuo pode atingir o wizard externo
  // e desmontar Elementos Caracterizados (tela branca no 1º acesso à Análise de Riscos IA).
  const canApplyStep = stepGate.ok;

  useEffect(() => {
    if (!focusField && !focusRiskDataId) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      const selector = focusRiskDataId
        ? `[data-risk-data-id="${CSS.escape(focusRiskDataId)}"]`
        : focusField === 'processes'
          ? '#characterization-field-processes'
          : focusField === 'considerations'
            ? '#characterization-field-considerations'
            : focusField === 'description'
              ? '#characterization-field-description'
              : '#characterization-field-offices';
      const node = document.querySelector(selector);
      if (node instanceof HTMLElement) {
        node.scrollIntoView({ block: 'center', behavior: 'smooth' });
        node.style.outline = '2px solid #d96c2f';
        node.style.outlineOffset = '4px';
        node.style.borderRadius = '12px';
        window.clearInterval(timer);
        window.setTimeout(() => {
          node.style.outline = '';
          node.style.outlineOffset = '';
        }, 4000);
      } else if (attempts > 20) {
        window.clearInterval(timer);
      }
    }, 300);
    return () => window.clearInterval(timer);
  }, [focusField, focusRiskDataId, requestedStep]);

  const pageOptions = [
    { label: CHARACTERIZATION_WIZARD_TAB_LABELS.DATA },
    {
      label: CHARACTERIZATION_WIZARD_TAB_LABELS.CARGOS,
      disabled: isDisable,
    },
    {
      label: CHARACTERIZATION_WIZARD_TAB_LABELS.MEDIA,
      disabled: isDisable,
    },
    {
      label: CHARACTERIZATION_WIZARD_TAB_LABELS.TRACEABILITY,
      disabled: isDisable || !isEdit,
    },
    {
      label: CHARACTERIZATION_WIZARD_TAB_LABELS.RISKS,
      disabled: isDisable || !isEdit,
    },
    // Aba "Análise de Riscos IA" oculta — step/conteúdo preservados no Wizard.
    // Para reexibir: restaurar o option AI_ANALYSIS aqui (ícone AutoFixHigh).
  ];

  return (
    <Box
      mt={embedded ? 0 : mt}
      sx={{
        ...(embedded && {
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
          height: '100%',
        }),
      }}
    >
      <Wizard
        startIndex={
          canApplyStep ? requestedStep : CHARACTERIZATION_WIZARD_STEP.DATA
        }
        header={
          <>
            <RiskEditorTabActionsScope
              steps={[
                CHARACTERIZATION_WIZARD_STEP.DATA,
                CHARACTERIZATION_WIZARD_STEP.CARGOS,
                CHARACTERIZATION_WIZARD_STEP.TRACEABILITY,
                CHARACTERIZATION_WIZARD_STEP.MEDIA,
              ]}
            />
            <ApplyCharacterizationWizardStep
              requestedStep={requestedStep}
              enabled={canApplyStep}
            />
            <CharacterizationRecordPages
              kind="element"
              enabled={embedded && !!isEdit}
              options={pageOptions}
              fallback={
                <WizardTabs
                  onChangeTab={(v, cb) => (!isDisable ? cb(v) : undefined)}
                  options={pageOptions}
                />
              }
            />
          </>
        }
      >
        <Box
          sx={{
            px: embedded ? 0 : 5,
            pb: embedded ? 4 : 10,
            ...(embedded && {
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
            }),
          }}
        >
          {children}
        </Box>
        <Box
          id="characterization-field-offices"
          sx={{
            px: embedded ? 0 : 5,
            pb: embedded ? 4 : 10,
            ...(embedded && {
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
            }),
          }}
        >
          <HierarchyHomoTable
            inlineTools={embedded && !!isEdit}
            onAdd={onAddHierarchy}
            loading={characterizationLoading || hierarchyQuery.isLoading}
            hierarchies={hierarchies as any}
            isCreate={!isEdit}
            groupBySector
            preferredWorkspaceId={cargoWorkspaceId || undefined}
            gseWorkspaceIds={cargoWorkspaceId ? [cargoWorkspaceId] : []}
            coverageRows={
              hierarchyQuery.isSuccess && cargoCoverageRows.length
                ? cargoCoverageRows
                : undefined
            }
          />
        </Box>
        <Box sx={{ px: 5, pb: 10 }}>
          {!!data.description && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                border: '1px solid #ccc',
                borderRadius: 1,
                p: 8,
                mb: 2,
              }}
            >
              <SText variant="body1" textAlign="center">
                {data.description}
              </SText>
            </Box>
          )}
          {!query?.files?.length && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                border: '1px solid #ccc',
                borderRadius: 1,
                p: 8,
              }}
            >
              <SText variant="body1" textAlign="center">
                Nenhum aquivo encontrado. <br />
                Arquivos atualmente só podem ser adicionados pelo aplicativo
                mobile
              </SText>
            </Box>
          )}
          <Box
            sx={{
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              display: 'grid',
              gap: 2,
            }}
          >
            {query?.files?.map((file) => {
              const url = String(file?.url);
              const isAudio = url && url.includes('.mp3');

              if (isAudio)
                return (
                  <audio controls key={file.id}>
                    <source src={String(file?.url)} type="audio/mpeg" />
                  </audio>
                );

              return null;
            })}
          </Box>
          <Box
            sx={{
              gridTemplateColumns: '1fr',
              display: 'grid',
              mt: 5,
            }}
          >
            {query?.files?.map((file, i) => {
              const url = String(file?.url);
              const isVideo = url && url.includes('.mp4');

              if (isVideo)
                return (
                  <Box key={i}>
                    <video
                      controls
                      key={file.id}
                      src={url}
                      style={{
                        height: '400px',
                        width: '100%',
                        marginTop: 10,
                      }}
                    />
                  </Box>
                );

              return null;
            })}
          </Box>
        </Box>
        <ModalAiTraceabilityContent {...props} />
        <Box
          sx={{
            px: embedded ? 0 : 5,
            pb: 0,
            // Balance the risk table's own top spacing with the history header.
            mt: embedded ? -6 : 0,
            ...(isEdit && {
              ...(embedded
                ? { height: 'auto', minHeight: 0 }
                : {
                    height: 'calc(100vh - 150px)',
                    minHeight: 0,
                    '@supports (height: 100dvh)': {
                      height: 'calc(100dvh - 150px)',
                    },
                  }),
              overflow: embedded ? 'visible' : 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }),
          }}
        >
          {!isEdit && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 200,
              }}
            >
              <SText variant="body1" textAlign="center">
                Salve a caracterização antes de adicionar fatores de risco.
              </SText>
            </Box>
          )}
          {isEdit && isDetailLoading && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 200,
              }}
            >
              <CircularProgress />
            </Box>
          )}
          {isEdit && isDetailError && !isDetailLoading && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 200,
              }}
            >
              <SText variant="body1" textAlign="center" color="error">
                Não foi possível carregar os dados da caracterização.
              </SText>
            </Box>
          )}
          {isEdit &&
            !isDetailLoading &&
            !isDetailError &&
            isLoadingRiskGroup && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: 200,
                }}
              >
                <CircularProgress />
              </Box>
            )}
          {isEdit &&
            !isDetailLoading &&
            !isDetailError &&
            !isLoadingRiskGroup &&
            !riskGroupId && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: 200,
                }}
              >
                <SText variant="body1" textAlign="center">
                  Nenhum grupo de risco encontrado.
                </SText>
              </Box>
            )}
          {isEdit &&
            !isDetailLoading &&
            !isDetailError &&
            !isLoadingRiskGroup &&
            riskGroupId && (
              <Box
                sx={{
                  flex: embedded ? '0 0 auto' : 1,
                  minHeight: 0,
                  overflow: embedded ? 'visible' : 'hidden',
                }}
              >
                <RiskFactorsAiProvider
                  scrollWithPage={embedded}
                  target={{
                    kind: 'characterization',
                    companyId: data.companyId || '',
                    workspaceId: data.workspaceId || '',
                    characterizationId: data.id,
                    riskGroupId,
                    analysis: props.aiRiskAnalysis,
                  }}
                  renderGeneral={({ onClose }) => (
                    <ModalAiAnalysisContent
                      {...props}
                      onCloseDialog={onClose}
                    />
                  )}
                >
                  <EditorProbabilityAiScope
                    kind="CHARACTERIZATION"
                    companyId={data.companyId || ''}
                    workspaceId={data.workspaceId}
                    ownerId={data.id}
                    riskGroupId={riskGroupId}
                  >
                    <RiskToolForCharacterization
                      flowWithPage={embedded}
                      riskGroupId={riskGroupId}
                      characterizationId={data.id}
                      characterizationName={data.name}
                      riskContextCompanyId={data.companyId}
                    />
                  </EditorProbabilityAiScope>
                </RiskFactorsAiProvider>
              </Box>
            )}
        </Box>
        <CharacterizationEditStepErrorBoundary title="Não foi possível abrir a Análise de Riscos IA.">
          <ModalAiAnalysisContent {...props} />
        </CharacterizationEditStepErrorBoundary>
      </Wizard>
    </Box>
  );
};
