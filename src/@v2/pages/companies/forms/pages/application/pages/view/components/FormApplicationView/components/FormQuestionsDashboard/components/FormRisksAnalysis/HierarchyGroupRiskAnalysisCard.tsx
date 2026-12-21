import CheckIcon from '@mui/icons-material/Check';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  analysisItemPillSchema,
  analysisItemPillSx,
} from './analysis-item-pill.styles';
import { Box, Typography } from '@mui/material';
import { useCallback, useMemo, useState } from 'react';
import { SButton } from '@v2/components/atoms/SButton/SButton';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { AiActionButtonGroup } from '@v2/components/molecules/AiActionButtonGroup/AiActionButtonGroup';
import {
  FormAiAnalysisStatusEnum,
  type IFormQuestionsAnswersAnalysisBrowseResultModel,
} from '@v2/models/form/models/form-questions-answers-analysis/form-questions-answers-analysis-browse-result.model';
import type {
  AnalysisInventoryStatusMap,
  AnalysisItemInventoryEntry,
} from '@v2/models/form/models/form-questions-answers-analysis/form-questions-answers-analysis-browse.model';
import { getMatrizRisk } from 'core/utils/helpers/matriz';
import { resolveOccupationalRiskLevel } from 'core/utils/helpers/occupational-risk-level.util';
import type { IRiskData } from 'core/interfaces/api/IRiskData';

import type { HierarchyGroupForRiskAnalysis } from '../../helpers/expandRiskAnalysisEntitiesForHierarchyGroups';
import {
  formatRiskAnalysisMemberLabel,
  sortMemberEntityIdsForDisplay,
} from '../../helpers/buildRiskAnalysisDisplayPartitions';
import {
  buildTargetAiAnalysisViewModel,
  resolveAiAnalysisForRiskEntityWithHierarchyGroupFallback,
} from '../../helpers/resolveAiAnalysisForRiskEntityWithHierarchyGroupFallback';
import { resolveTargetAnalysisItemStatus } from '../../helpers/resolveTargetAnalysisItemStatus';
import {
  resolveGroupRiskAnalysisDisplay,
  isGroupRiskAnalysisProcessing,
  isGroupRiskAnalysisStale,
} from '../../helpers/group-risk-analysis-display.utils';
import { isOccupationalRiskEligibleForAiAnalysis } from './form-ai-analysis.utils';
import { getFormAiAnalysisErrorMessage } from './form-ai-analysis.utils';
import { FrpsMatrixEquation } from './FrpsMatrixEquation';
import { RiskEntityAiAnalysisPanel } from './RiskEntityAiAnalysisPanel';
import { MemberPendingItemCodeChip } from './MemberPendingItemCodeChip';
import {
  buildAnalysisItemCodeRegistry,
  type AnalysisItemCodeEntry,
} from '../../helpers/analysis-item-codes.utils';

type AnalysisItemType =
  | 'fontesGeradoras'
  | 'medidasEngenhariaRecomendadas'
  | 'medidasAdministrativasRecomendadas';

export type HierarchyGroupRiskAnalysisCardProps = {
  privacy: { eligible: boolean; minParticipants: number; message?: string };
  headingLabel?: string;
  showMemberEstablishment?: boolean;
  riskId: string;
  risk: {
    severity?: number;
    name?: string;
    type?: string | null;
    subTypes?: ReadonlyArray<{ sub_type: { id: number; name: string } }>;
  };
  group: HierarchyGroupForRiskAnalysis;
  memberEntityIds: string[];
  entityMap: Record<
    string,
    { id: string; name: string; type: string; companyId?: string }
  >;
  hierarchyGroups: HierarchyGroupForRiskAnalysis[];
  analysisResults: IFormQuestionsAnswersAnalysisBrowseResultModel[];
  getEffectiveProbability: (entityId: string, riskId: string) => number;
  isRiskInInventory: (riskId: string, entityId: string) => boolean;
  analysisKey: string;
  isAnalysisExpanded: boolean;
  onAnalysisToggle: (analysisKey: string) => void;
  onAnalyzeGroup: (riskId: string, memberEntityIds: string[]) => void;
  onConfigureAi?: () => void;
  isMaster?: boolean;
  reviewCompanyId?: string;
  onAddRiskToEntity: (riskId: string, entityId: string) => void;
  onAddRiskToAllGroupMembers: (
    riskId: string,
    memberEntityIds: string[],
  ) => void;
  entityEstablishmentMap?: Map<string, string>;
  onAddAnalysisAsRiskData: (
    analysis: IFormQuestionsAnswersAnalysisBrowseResultModel,
    options?: {
      skipItemStatus?: boolean;
      skipMarkAnalysisApplied?: boolean;
      isHierarchyGroupFallback?: boolean;
      sourceAnalysisId?: string;
      riskDataForHierarchy?: IRiskData[];
    },
  ) => void;
  getApplyAnalysisButtonProps: (
    analysis: {
      id: string;
      riskId: string;
      hierarchyId: string;
      analysis?: Record<string, unknown> | null;
    },
    options?: {
      isHierarchyGroupFallback?: boolean;
      sourceAnalysisId?: string;
      riskDataForHierarchy?: IRiskData[];
    },
  ) => { text: string; color: 'paper' | 'success' };
  riskDataByHierarchyId: Map<string, IRiskData[]>;
  analysisInventoryStatus: AnalysisInventoryStatusMap;
  locallyAppliedItemKeys: Set<string>;
  applyingItemKey: string | null;
  buildApplyingItemKey: (
    analysisId: string,
    itemType: AnalysisItemType,
    itemIndex: number,
  ) => string;
  handleAddSingleAnalysisItem: (
    analysis: IFormQuestionsAnswersAnalysisBrowseResultModel,
    itemType: AnalysisItemType,
    itemIndex: number,
    item: { nome: string },
    options?: { skipMarkAnalysisApplied?: boolean },
  ) => void;
  handleEditAnalysisItem: (
    analysisId: string,
    itemType: AnalysisItemType,
    itemIndex: number,
    newName: string,
    analysis: IFormQuestionsAnswersAnalysisBrowseResultModel,
  ) => Promise<void>;
  handleRemoveAnalysisItem: (
    analysisId: string,
    itemType: AnalysisItemType,
    itemIndex: number,
    analysis: IFormQuestionsAnswersAnalysisBrowseResultModel,
  ) => Promise<void>;
  createInheritedAnalysisItemEditHandler: (
    sourceAnalysis: { id: string; analysis?: Record<string, unknown> | null },
    itemType: AnalysisItemType,
    itemIndex: number,
  ) => (newName: string) => Promise<boolean>;
  createInheritedAnalysisItemRemoveHandler: (
    sourceAnalysis: { id: string; analysis?: Record<string, unknown> | null },
    itemType: AnalysisItemType,
    itemIndex: number,
  ) => () => Promise<void>;
  getAnalysisItemStatus: (
    analysisId: string,
    itemType: AnalysisItemType,
    itemIndex: number,
  ) => AnalysisItemInventoryEntry | undefined;
  onAddAnalysisItemToAllGroupMembers: (
    itemType: AnalysisItemType,
    itemIndex: number,
    item: { nome: string },
    memberEntityIds: string[],
  ) => Promise<void>;
  onAddMemberAnalysisItem: (
    entityId: string,
    entry: AnalysisItemCodeEntry,
  ) => Promise<void>;
};

export function HierarchyGroupRiskAnalysisCard({
  privacy,
  headingLabel,
  showMemberEstablishment = false,
  riskId,
  risk,
  group,
  memberEntityIds,
  entityMap,
  hierarchyGroups,
  analysisResults,
  getEffectiveProbability,
  isRiskInInventory,
  analysisKey,
  isAnalysisExpanded,
  onAnalysisToggle,
  onAnalyzeGroup,
  onConfigureAi,
  isMaster,
  reviewCompanyId,
  onAddRiskToEntity,
  onAddRiskToAllGroupMembers,
  entityEstablishmentMap,
  onAddAnalysisAsRiskData,
  getApplyAnalysisButtonProps,
  riskDataByHierarchyId,
  analysisInventoryStatus,
  locallyAppliedItemKeys,
  applyingItemKey,
  buildApplyingItemKey,
  handleAddSingleAnalysisItem,
  handleEditAnalysisItem,
  handleRemoveAnalysisItem,
  createInheritedAnalysisItemEditHandler,
  createInheritedAnalysisItemRemoveHandler,
  getAnalysisItemStatus,
  onAddAnalysisItemToAllGroupMembers,
  onAddMemberAnalysisItem,
}: HierarchyGroupRiskAnalysisCardProps) {
  const {
    resolved,
    hasMisalignedAnalyses,
    canonicalMemberId: displayCanonicalId,
  } = resolveGroupRiskAnalysisDisplay({
    riskId,
    memberEntityIds,
    results: analysisResults,
    hierarchyGroups,
  });

  const probability = getEffectiveProbability(displayCanonicalId, riskId);
  const severity = risk?.severity;
  const matriz =
    typeof severity === 'number' &&
    severity >= 1 &&
    severity <= 5 &&
    probability >= 1 &&
    probability <= 5
      ? getMatrizRisk(severity, probability)
      : null;
  const occupationalLevel = resolveOccupationalRiskLevel(severity, probability);

  const isProcessing = isGroupRiskAnalysisProcessing({
    riskId,
    memberEntityIds,
    results: analysisResults,
  });

  const isStale = isGroupRiskAnalysisStale({
    riskId,
    memberEntityIds,
    results: analysisResults,
  });

  const hasReanalysis = memberEntityIds.some((hierarchyId) =>
    analysisResults.some(
      (item) =>
        item.riskId === riskId &&
        item.hierarchyId === hierarchyId &&
        (item.status === FormAiAnalysisStatusEnum.DONE ||
          item.status === FormAiAnalysisStatusEnum.FAILED ||
          item.status === FormAiAnalysisStatusEnum.PROCESSING),
    ),
  );

  const sourceAnalysis = privacy.eligible && resolved.analysis?.metadata?.protectedData !== true ? resolved.analysis : null;
  const displayAnalysisContent = sourceAnalysis?.analysis ?? null;

  const itemCodeRegistry = useMemo(
    () => buildAnalysisItemCodeRegistry(displayAnalysisContent),
    [displayAnalysisContent],
  );

  const isHierarchyGroupFallback =
    resolved.source === 'hierarchy_group_fallback';

  const panelAnalysis =
    sourceAnalysis && resolved.analysis
      ? buildTargetAiAnalysisViewModel({
          resolved,
          targetHierarchyId: displayCanonicalId,
          targetProbability: getEffectiveProbability(
            displayCanonicalId,
            riskId,
          ),
        })
      : null;

  const sortedMemberEntityIds = sortMemberEntityIdsForDisplay({
    memberEntityIds,
    entityMap,
    entityEstablishmentMap,
  });

  const membersPendingRiskAdd = sortedMemberEntityIds.filter(
    (entityId) => !isRiskInInventory(riskId, entityId),
  );

  const allMembersHaveRisk = membersPendingRiskAdd.length === 0;

  const [applyingGroupItemKey, setApplyingGroupItemKey] = useState<
    string | null
  >(null);
  const [applyingMemberItemKey, setApplyingMemberItemKey] = useState<
    string | null
  >(null);

  const buildGroupItemApplyingKey = useCallback(
    (itemType: AnalysisItemType, itemIndex: number) =>
      `group:${riskId}:${group.id}:${itemType}:${itemIndex}`,
    [group.id, riskId],
  );

  const resolveMemberItemStatus = useCallback(
    (
      entityId: string,
      itemType: AnalysisItemType,
      itemName: string,
      itemIndex: number,
    ) => {
      const memberResolved =
        resolveAiAnalysisForRiskEntityWithHierarchyGroupFallback({
          riskId,
          entityId,
          results: analysisResults,
          hierarchyGroups,
        });

      if (!memberResolved.analysis) return undefined;

      const memberIsFallback =
        memberResolved.source === 'hierarchy_group_fallback';

      return memberIsFallback
        ? resolveTargetAnalysisItemStatus({
            riskId,
            targetHierarchyId: entityId,
            itemType,
            itemName,
            itemIndex,
            sourceAnalysisId: memberResolved.analysis.id,
            results: analysisResults,
            analysisInventoryStatus,
            riskDataForHierarchy: riskDataByHierarchyId.get(entityId),
            locallyAppliedItemKeys,
          })
        : getAnalysisItemStatus(
            memberResolved.analysis.id,
            itemType,
            itemIndex,
          );
    },
    [
      analysisInventoryStatus,
      analysisResults,
      getAnalysisItemStatus,
      hierarchyGroups,
      locallyAppliedItemKeys,
      riskDataByHierarchyId,
      riskId,
    ],
  );

  const isGroupItemAddable = useCallback(
    (itemType: AnalysisItemType, itemName: string, itemIndex: number) =>
      sortedMemberEntityIds.some((entityId) => {
        const status = resolveMemberItemStatus(
          entityId,
          itemType,
          itemName,
          itemIndex,
        );
        return status?.existsInInventory !== true;
      }),
    [resolveMemberItemStatus, sortedMemberEntityIds],
  );

  const handleGroupItemAdd = useCallback(
    async (
      itemType: AnalysisItemType,
      itemIndex: number,
      item: { nome: string },
    ) => {
      const applyingKey = buildGroupItemApplyingKey(itemType, itemIndex);
      setApplyingGroupItemKey(applyingKey);

      try {
        await onAddAnalysisItemToAllGroupMembers(
          itemType,
          itemIndex,
          item,
          sortedMemberEntityIds,
        );
      } finally {
        setApplyingGroupItemKey(null);
      }
    },
    [
      buildGroupItemApplyingKey,
      onAddAnalysisItemToAllGroupMembers,
      sortedMemberEntityIds,
    ],
  );

  const handleMemberItemClick = useCallback(
    async (entityId: string, entry: AnalysisItemCodeEntry) => {
      const applyingKey = `${entityId}:${entry.code}`;
      setApplyingMemberItemKey(applyingKey);
      try {
        await onAddMemberAnalysisItem(entityId, entry);
      } finally {
        setApplyingMemberItemKey(null);
      }
    },
    [onAddMemberAnalysisItem],
  );

  return (
    <Box
      component="details"
      sx={{
        p: 4,
        color: 'text.primary',
        backgroundColor: 'transparent',
        '& > summary::-webkit-details-marker': { display: 'none' },
        '&[open] > summary .group-disclosure-arrow': {
          transform: 'rotate(90deg)',
        },
      }}
    >
      <SFlex
        component="summary"
        alignItems="center"
        gap={2}
        flexWrap="wrap"
        mb={2}
        sx={{
          cursor: 'pointer',
          listStyle: 'none',
          borderBottom: '1px solid',
          borderColor: 'divider',
          pb: 3,
        }}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('button'))
            event.preventDefault();
        }}
      >
        <SFlex
          alignItems="center"
          gap={2}
          flex={1}
          minWidth={0}
          flexWrap="wrap"
        >
          <ChevronRightIcon
            className="group-disclosure-arrow"
            sx={{ fontSize: 18, flexShrink: 0 }}
          />
          <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <Typography variant="body1" color="text.primary" fontWeight="medium">
              {headingLabel ?? <><Box component="span" sx={{ fontWeight: 700 }}>AGRUPAMENTO</Box> DE SETORES — {group.name}</>}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Resultado proveniente do agrupamento: {group.name}.
            </Typography>
          </Box>
          {allMembersHaveRisk ? (
            <SFlex alignItems="center" gap={0.5}>
              <CheckIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
              <SText color="text.secondary" fontSize={12}>
                Risco adicionado
              </SText>
            </SFlex>
          ) : (
            <SButton
              variant="shade"
              schema={analysisItemPillSchema}
              size="s"
              textProps={{ fontSize: 12 }}
              buttonProps={{
                sx: { ...analysisItemPillSx, minHeight: 24, height: 'auto' },
              }}
              text="Adicionar risco a todos os setores do agrupamento"
              onClick={() =>
                onAddRiskToAllGroupMembers(riskId, sortedMemberEntityIds)
              }
            />
          )}
          <AiActionButtonGroup
            variant="s-button-shade"
            configureIconOnly
            executeIconOnly
            label={
              isProcessing
                ? 'Analisando IA...'
                : isStale
                  ? 'Processamento interrompido'
                  : hasReanalysis
                    ? 'Analisar IA novamente do agrupamento'
                    : 'Analisar IA do agrupamento'
            }
            loading={isProcessing}
            disabled={isProcessing}
            onExecute={() => onAnalyzeGroup(riskId, memberEntityIds)}
            onConfigure={onConfigureAi}
            isMaster={isMaster}
            sButtonProps={{ color: 'primary' }}
          />
        </SFlex>
        <SFlex alignItems="center" gap={1} flexWrap="wrap">
          <FrpsMatrixEquation
            protectedData={!privacy.eligible}
            minParticipants={privacy.minParticipants}
            privacyMessage={privacy.message}
            probability={probability}
            severity={severity}
            resultLevel={occupationalLevel}
            riskType={risk?.type}
            riskSubTypes={risk?.subTypes}
          />
        </SFlex>
      </SFlex>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 3, mb: 3 }}>
        Análise aplicada pelo agrupamento de setores ·{' '}
        {sortedMemberEntityIds.length} setores membros
      </Typography>
      {hasMisalignedAnalyses && (
        <Typography
          variant="caption"
          color="warning.main"
          sx={{ mt: 1, display: 'block' }}
        >
          Possível desalinhamento entre análises antigas dos membros. Limpe ou
          reanalise o agrupamento para uniformizar.
        </Typography>
      )}

      {analysisResults.length > 0 && (
        <>
          {!resolved.analysis &&
            resolved.failedAnalysis &&
            matriz &&
            isOccupationalRiskEligibleForAiAnalysis(matriz) && (
              <Box mt={3}>
                <Typography
                  variant="body2"
                  color="error.main"
                  sx={{ fontStyle: 'italic' }}
                >
                  Análise de IA falhou:{' '}
                  {getFormAiAnalysisErrorMessage(
                    resolved.failedAnalysis.metadata as
                      | Record<string, unknown>
                      | undefined,
                  )}
                </Typography>
              </Box>
            )}

          {sourceAnalysis && panelAnalysis && displayAnalysisContent && (
            <RiskEntityAiAnalysisPanel
              riskId={riskId}
              analysisKey={analysisKey}
              isAnalysisExpanded={isAnalysisExpanded}
              onAnalysisToggle={onAnalysisToggle}
              sourceAnalysis={sourceAnalysis}
              analysis={panelAnalysis}
              displayAnalysisContent={displayAnalysisContent}
              isHierarchyGroupFallback={isHierarchyGroupFallback}
              showInheritedBanner={false}
              reviewCompanyId={reviewCompanyId}
              groupPerItemAdd={{
                label: 'Adicionar ao agrupamento',
                applyingKey: applyingGroupItemKey,
                buildApplyingKey: buildGroupItemApplyingKey,
                isItemAddable: isGroupItemAddable,
                onAdd: handleGroupItemAdd,
              }}
              resolveDisplayedItemStatus={(itemType, itemName, itemIndex) =>
                isHierarchyGroupFallback
                  ? resolveTargetAnalysisItemStatus({
                      riskId,
                      targetHierarchyId: displayCanonicalId,
                      itemType,
                      itemName,
                      itemIndex,
                      sourceAnalysisId: sourceAnalysis.id,
                      results: analysisResults,
                      analysisInventoryStatus,
                      riskDataForHierarchy:
                        riskDataByHierarchyId.get(displayCanonicalId),
                      locallyAppliedItemKeys,
                    })
                  : getAnalysisItemStatus(
                      sourceAnalysis.id,
                      itemType,
                      itemIndex,
                    )
              }
              applyingItemKey={applyingItemKey}
              buildApplyingItemKey={buildApplyingItemKey}
              handleAddSingleAnalysisItem={handleAddSingleAnalysisItem}
              handleEditAnalysisItem={handleEditAnalysisItem}
              handleRemoveAnalysisItem={handleRemoveAnalysisItem}
              createInheritedAnalysisItemEditHandler={
                createInheritedAnalysisItemEditHandler
              }
              createInheritedAnalysisItemRemoveHandler={
                createInheritedAnalysisItemRemoveHandler
              }
            />
          )}
        </>
      )}

      <Box mt={3}>
        <SText variant="body2" fontWeight={600} color="text.secondary" mb={2}>
          Ações por setor membro
        </SText>
        <SFlex direction="column" gap={2}>
          {sortedMemberEntityIds.map((entityId) => {
            const memberResolved =
              resolveAiAnalysisForRiskEntityWithHierarchyGroupFallback({
                riskId,
                entityId,
                results: analysisResults,
                hierarchyGroups,
              });
            const memberAnalysis =
              memberResolved.analysis &&
              buildTargetAiAnalysisViewModel({
                resolved: memberResolved,
                targetHierarchyId: entityId,
                targetProbability: getEffectiveProbability(entityId, riskId),
              });

            const memberIsFallback =
              memberResolved.source === 'hierarchy_group_fallback';
            const memberFallbackOptions = memberIsFallback
              ? {
                  isHierarchyGroupFallback: true as const,
                  sourceAnalysisId: memberResolved.analysis!.id,
                  riskDataForHierarchy: riskDataByHierarchyId.get(entityId),
                }
              : undefined;

            const applyProps =
              memberAnalysis && memberResolved.analysis
                ? getApplyAnalysisButtonProps(
                    memberAnalysis,
                    memberFallbackOptions,
                  )
                : null;

            const pendingItemEntries = isRiskInInventory(riskId, entityId)
              ? itemCodeRegistry.entries.filter((entry) => {
                  const status = resolveMemberItemStatus(
                    entityId,
                    entry.itemType,
                    entry.nome,
                    entry.itemIndex,
                  );
                  return status?.existsInInventory !== true;
                })
              : [];

            return (
              <Box
                component="details"
                key={entityId}
                sx={{
                  py: 3,
                  px: 4,
                  color: 'text.primary',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  '& > summary::-webkit-details-marker': { display: 'none' },
                  '&[open] > summary .member-disclosure-arrow': {
                    transform: 'rotate(90deg)',
                  },
                }}
              >
                <SFlex
                  component="summary"
                  alignItems="center"
                  gap={2}
                  flexWrap="wrap"
                  sx={{ cursor: 'pointer', listStyle: 'none' }}
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest('button'))
                      event.preventDefault();
                  }}
                >
                  <ChevronRightIcon
                    className="member-disclosure-arrow"
                    sx={{ fontSize: 18, flexShrink: 0 }}
                  />
                  <SFlex direction="column" gap={0.25} sx={{ minWidth: 120 }}>
                    <Typography
                      variant="body2"
                      color="text.primary"
                      fontWeight={500}
                    >
                      {showMemberEstablishment
                        ? formatRiskAnalysisMemberLabel({ entityId, entityMap, entityEstablishmentMap })
                        : `SETOR — ${entityMap[entityId]?.name ?? entityId}`}
                    </Typography>
                  </SFlex>
                  {isRiskInInventory(riskId, entityId) ? (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        color: 'success.main',
                        fontSize: 11,
                      }}
                    >
                      <CheckIcon sx={{ fontSize: 14 }} />
                      Risco adicionado
                    </Box>
                  ) : (
                    <SButton
                      variant="shade"
                      schema={analysisItemPillSchema}
                      textProps={{ fontSize: 12 }}
                      text="Adicionar risco a este setor"
                      onClick={() => onAddRiskToEntity(riskId, entityId)}
                      buttonProps={{
                        sx: { ...analysisItemPillSx, height: 24 },
                      }}
                    />
                  )}
                  {memberAnalysis && applyProps && (
                    <SButton
                      variant="shade"
                      schema={analysisItemPillSchema}
                      textProps={{ fontSize: 11 }}
                      size="s"
                      text={applyProps.text}
                      onClick={() =>
                        onAddAnalysisAsRiskData(
                          memberAnalysis,
                          memberIsFallback
                            ? {
                                ...memberFallbackOptions,
                                skipMarkAnalysisApplied: true,
                              }
                            : undefined,
                        )
                      }
                      buttonProps={{
                        sx: { ...analysisItemPillSx, ml: 'auto' },
                      }}
                    />
                  )}
                </SFlex>
                <Box sx={{ pl: 10, pt: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Setor membro de {group.name}. A análise coletiva é exibida
                    acima.
                  </Typography>
                  {pendingItemEntries.length > 0 && (
                    <SFlex direction="column" gap={0.5} mt={0.25}>
                      <Typography variant="caption" color="text.secondary">
                        Pendentes:
                      </Typography>
                      <SFlex gap={0.5} flexWrap="wrap" alignItems="center">
                        {pendingItemEntries.map((entry) => (
                          <MemberPendingItemCodeChip
                            key={`${entityId}-${entry.code}`}
                            code={entry.code}
                            title={entry.nome}
                            isApplying={
                              applyingMemberItemKey ===
                              `${entityId}:${entry.code}`
                            }
                            onClick={() =>
                              handleMemberItemClick(entityId, entry)
                            }
                          />
                        ))}
                      </SFlex>
                    </SFlex>
                  )}
                </Box>
              </Box>
            );
          })}
        </SFlex>
      </Box>
    </Box>
  );
}
