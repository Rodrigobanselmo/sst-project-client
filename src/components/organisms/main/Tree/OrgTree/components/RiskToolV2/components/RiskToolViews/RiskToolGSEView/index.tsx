import { RiskExamRegistration, examOccurrenceKey, hasSpecificExams } from '../../../RiskExamsContext';
import { RiskToolSingleRiskRow } from '../../SideRowTable/SingleRisk';
import { RiskColumnDivider } from '../../RiskToolHeader/RiskColumnDivider';
import { riskGroupCategory } from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/risk-group-category.util';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  AiRiskTypeGroups,
  aiRiskTypeGroupKey,
} from 'components/organisms/modals/ModalAddCharacterization/components/ModalAiAnalysisContent/AiRiskTypeGroups';
import { RiskEnum } from 'project/enum/risk.enums';
import React, { FC, useEffect, useMemo, useState, useId } from 'react';

import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, Collapse, LinearProgress } from '@mui/material';
import SText from 'components/atoms/SText';
import { selectGhoFilter } from 'store/reducers/hierarchy/ghoSlice';

import { useAppSelector } from 'core/hooks/useAppSelector';
import { useQueryAllRisk } from 'core/services/hooks/queries/useQueryRiskAll';
import { useQueryEffectiveRiskDataByGho } from 'core/services/hooks/queries/useQueryEffectiveRiskDataByGho';
import { useQueryRiskDataByGho } from 'core/services/hooks/queries/useQueryRiskDataByGho';
import {
  RISK_LINKAGE_LOAD_ERROR_MESSAGE,
  riskLinkageEmptyMessage,
} from 'core/utils/risk-linkage-guards.util';

import { joinRiskToolGseRows } from './join-risk-tool-gse-rows.util';
import { resolveRiskToolGseListGate } from './resolve-risk-tool-gse-list-gate.util';
import {
  groupInheritedRowsByOrigin,
  splitEffectiveGseRows,
} from './split-effective-gse-rows.util';
import { GseInheritedOriginGroupHeader } from './GseInheritedOriginGroupHeader';
import { useRiskRowsExpandOptional } from './RiskRowsExpandContext';
import { RiskToolGSEViewRow } from './Row';
import { RiskToolGSEViewProps } from './types';

export const RiskToolGSEView: FC<{ children?: any } & RiskToolGSEViewProps> = ({
  riskGroupId,
  groupByRiskType = false,
  focusedRiskDataId,
  showEffectiveRisks = false,
}) => {
  const [otherOriginsExpanded, setOtherOriginsExpanded] = useState(false);
  const otherOriginsId = useId();
  const selectedGhoFilter = useAppSelector(selectGhoFilter);
  const selectedGho = useAppSelector((state) => state.gho.selected);
  const expandCtx = useRiskRowsExpandOptional();

  const homoId = useMemo(
    () => String(selectedGho?.id || '').split('//')[0],
    [selectedGho?.id],
  );

  const {
    data: riskDataDirect,
    isLoading: isRiskGhoDirectLoading,
    isError: isRiskGhoDirectError,
    refetch: refetchRiskGhoDirect,
  } = useQueryRiskDataByGho(
    showEffectiveRisks ? '' : (riskGroupId as string),
    showEffectiveRisks ? '' : homoId,
  );

  const {
    data: riskDataEffective,
    isLoading: isRiskGhoEffectiveLoading,
    isError: isRiskGhoEffectiveError,
    refetch: refetchRiskGhoEffective,
  } = useQueryEffectiveRiskDataByGho(
    riskGroupId as string,
    homoId,
    showEffectiveRisks,
  );

  const riskDataQuery = showEffectiveRisks ? riskDataEffective : riskDataDirect;
  const isRiskGhoLoading = showEffectiveRisks
    ? isRiskGhoEffectiveLoading
    : isRiskGhoDirectLoading;
  const isRiskGhoError = showEffectiveRisks
    ? isRiskGhoEffectiveError
    : isRiskGhoDirectError;
  const refetchRiskGho = showEffectiveRisks
    ? refetchRiskGhoEffective
    : refetchRiskGhoDirect;

  const {
    data: riskCatalog,
    isLoading: isCatalogLoading,
    isFetching: isCatalogFetching,
    isFetched: isCatalogFetched,
  } = useQueryAllRisk();

  const riskOrderedData = useMemo(
    () =>
      joinRiskToolGseRows({
        isCatalogFetched,
        riskCatalog,
        riskDataQuery,
        homoId,
        selectedGhoFilter,
        riskGroupId,
      }).filter(
        ([riskData]) =>
          !focusedRiskDataId || riskData?.id === focusedRiskDataId,
      ),
    [
      isCatalogFetched,
      riskCatalog,
      riskDataQuery,
      homoId,
      selectedGhoFilter,
      riskGroupId,
      focusedRiskDataId,
    ],
  );

  const groupedRows = useMemo(() => {
    if (!showEffectiveRisks) {
      return {
        direct: riskOrderedData,
        inherited: [] as typeof riskOrderedData,
      };
    }
    return splitEffectiveGseRows({ rows: riskOrderedData, gseId: homoId });
  }, [homoId, riskOrderedData, showEffectiveRisks]);

  const inheritedOriginGroups = useMemo(
    () => groupInheritedRowsByOrigin(groupedRows.inherited),
    [groupedRows.inherited],
  );

  const listGate = resolveRiskToolGseListGate({
    homoId,
    isRiskDataLoading: isRiskGhoLoading,
    isRiskDataError: isRiskGhoError,
    isCatalogFetched,
    isCatalogLoading,
    isCatalogFetching,
    joinedRowCount: riskOrderedData.length,
  });

  const typedRows = useMemo(
    () =>
      groupedRows.direct
        .filter(
          ([, risk]) => !(risk.type === RiskEnum.OUTROS && risk.representAll),
        )
        .map(([riskData, risk]) => ({
          type: riskGroupCategory(risk.type, risk.subTypes),
          riskData,
          risk,
        })),
    [groupedRows.direct],
  );
  const typeGroupIds = useMemo(
    () =>
      groupByRiskType
        ? [
            ...new Set([
              ...typedRows.map(({ type }) => aiRiskTypeGroupKey(type)),
              ...inheritedOriginGroups.flatMap((group) =>
                group.rows.map(
                  ([, risk]) =>
                    `${group.key}:${aiRiskTypeGroupKey(riskGroupCategory(risk.type, risk.subTypes))}`,
                ),
              ),
            ]),
          ]
        : [],
    [groupByRiskType, typedRows, inheritedOriginGroups],
  );

  const knownRowIds = useMemo(
    () => [
      ...typeGroupIds,
      ...[...groupedRows.direct, ...groupedRows.inherited]
        .filter(([, risk]) => !risk.representAll)
        .map(([riskData, risk]) =>
          String(riskData?.id || risk?.id || riskData?.riskId || ''),
        )
        .filter(Boolean),
    ],
    [groupedRows, typeGroupIds],
  );

  useEffect(() => {
    expandCtx?.setKnownRowIds(knownRowIds);
  }, [expandCtx?.setKnownRowIds, knownRowIds]);

  if (listGate.state === 'no-selection') {
    return (
      <Box sx={{ py: 4, px: 2 }}>
        <SText color="text.secondary">
          {riskLinkageEmptyMessage({ hasSelection: false })}
        </SText>
      </Box>
    );
  }

  if (listGate.state === 'loading') {
    return <LinearProgress />;
  }

  if (listGate.state === 'error') {
    return (
      <Box
        sx={{
          py: 4,
          px: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        <SText color="text.secondary">{RISK_LINKAGE_LOAD_ERROR_MESSAGE}</SText>
        <SActionButton
          size="small"
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => void refetchRiskGho()}
        >
          Tentar novamente
        </SActionButton>
      </Box>
    );
  }

  if (listGate.state === 'empty') {
    return (
      <Box sx={{ py: 4, px: 2 }}>
        <SText color="text.secondary">
          {riskLinkageEmptyMessage({ hasSelection: true })}
        </SText>
      </Box>
    );
  }

  const showInheritedSection =
    showEffectiveRisks && groupedRows.inherited.length > 0;

  return (
    <>
      {groupedRows.direct.map(([riskData, risk]) => <RiskExamRegistration key={riskData?.id || risk.id} entry={{
        key: examOccurrenceKey(riskData, risk.id), label: risk.representAll ? 'Informações gerais do conjunto' : risk.name, revision: riskData, specific: hasSpecificExams(riskData),
        content: () => <RiskToolSingleRiskRow examsOnly risk={risk} riskData={riskData} riskGroupId={riskGroupId} isRepresentAll={!!risk.representAll} />,
      }} />)}
      {groupByRiskType && (
        <AiRiskTypeGroups
          categoryPills
          renderCategorySeparator={() => <RiskColumnDivider />}
          indentContent={false}
          risks={typedRows}
          expandedKeys={
            new Set(knownRowIds.filter((id) => expandCtx?.isExpanded(id)))
          }
          onExpandedChange={(key) => expandCtx?.toggle(key)}
          getRiskKey={({ riskData, risk }) => String(riskData?.id || risk.id)}
          onCategoryExpandedChange={(keys, expanded) =>
            expandCtx?.setExpanded(keys, expanded)
          }
          renderRisk={({ riskData, risk }, index) => (
            <RiskToolGSEViewRow
              key={riskData?.id || risk.id}
              risk={risk}
              riskData={riskData}
              riskGroupId={riskGroupId}
              cleanHierarchy
              showDivider={index > 0}
            />
          )}
        />
      )}
      {!groupByRiskType &&
        groupedRows.direct
          .filter(([, risk]) => !risk.representAll)
          .map(([riskData, risk]) => (
            <RiskToolGSEViewRow
              key={riskData?.id || `direct-${risk?.id}`}
              risk={risk}
              riskData={riskData}
              riskGroupId={riskGroupId}
            />
          ))}
      {showInheritedSection && (
        <>
          <Box
            sx={{
              px: 1,
              mt: 8,
              pt: 8,
              pb: 4,
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <SText component="h2" sx={{ m: 0 }}>
              <SActionButton
                appearance="command"
                aria-expanded={otherOriginsExpanded}
                aria-controls={otherOriginsId}
                onClick={() => setOtherOriginsExpanded((expanded) => !expanded)}
                startIcon={
                  <ChevronRightIcon
                    sx={{
                      transform: otherOriginsExpanded
                        ? 'rotate(90deg)'
                        : 'none',
                      transition: 'transform 150ms ease',
                    }}
                  />
                }
                sx={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: 'text.primary',
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  whiteSpace: 'normal',
                }}
              >
                Riscos provenientes de outras origens
              </SActionButton>
            </SText>
          </Box>
          <Collapse in={otherOriginsExpanded} id={otherOriginsId}>
            {inheritedOriginGroups.map((group, index) => (
              <Box key={group.key} sx={{ mb: 1 }}>
                <GseInheritedOriginGroupHeader
                  originTypeLabel={group.originTypeLabel}
                  originName={group.originName}
                  sample={group.sample}
                  isFirst={index === 0}
                />
                {groupByRiskType ? (
                  <AiRiskTypeGroups
                    categoryPills
          renderCategorySeparator={() => <RiskColumnDivider />}
                    indentContent={false}
                    groupKeyPrefix={`${group.key}:`}
                    risks={group.rows.map(([riskData, risk]) => ({
                      type: riskGroupCategory(risk.type, risk.subTypes),
                      riskData,
                      risk,
                    }))}
                    expandedKeys={
                      new Set(
                        knownRowIds.filter((id) => expandCtx?.isExpanded(id)),
                      )
                    }
                    onExpandedChange={(key) => expandCtx?.toggle(key)}
                    getRiskKey={({ riskData, risk }) =>
                      String(riskData?.id || risk.id)
                    }
                    onCategoryExpandedChange={(keys, expanded) =>
                      expandCtx?.setExpanded(keys, expanded)
                    }
                    renderRisk={({ riskData, risk }, index) => (
                      <RiskToolGSEViewRow
                        key={
                          riskData?.id ||
                          `inherited-${risk.id}-${riskData?.homogeneousGroupId}`
                        }
                        risk={risk}
                        riskData={riskData}
                        riskGroupId={riskGroupId}
                        cleanHierarchy
                        showDivider={index > 0}
                        readOnly
                        showEditHereAction
                      />
                    )}
                  />
                ) : (
                  group.rows.map(([riskData, risk]) => (
                    <RiskToolGSEViewRow
                      key={
                        riskData?.id ||
                        `inherited-${risk?.id}-${riskData?.homogeneousGroupId}`
                      }
                      risk={risk}
                      riskData={riskData}
                      riskGroupId={riskGroupId}
                      readOnly
                      showEditHereAction
                    />
                  ))
                )}
              </Box>
            ))}
          </Collapse>
        </>
      )}
      {groupedRows.direct
        .filter(
          ([, risk]) => risk.type === RiskEnum.OUTROS && risk.representAll,
        )
        .map(([riskData, risk]) => (
          <RiskToolGSEViewRow
            key={riskData?.id || `general-${risk.id}`}
            risk={risk}
            riskData={riskData}
            riskGroupId={riskGroupId}
          />
        ))}
    </>
  );
};
