import { deleteConfirmedRisk } from '../../../../../confirmed-risk-deletion';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import {
  RiskSpecificExamsIcon,
  examOccurrenceKey,
} from '../../../../../RiskExamsContext';
import { chemicalRiskPresentation } from 'core/utils/chemical-risk-presentation';
import { assessmentPeriodActions } from '@v2/features/sst-operational/assessment-period-actions';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { RiskLegalTags } from 'components/organisms/main/Tree/OrgTree/components/RiskLegalTags';
import { resolveRiskChip } from 'core/utils/risk-chip.util';
import { OCCUPATIONAL_RISK_RESULT_PILL_MIN_WIDTH } from 'components/organisms/main/Tree/OrgTree/components/OccupationalRiskResultPill';
import { isActiveRecommendation } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/calculateSuggestedResidualProbability.util';
import { HistoryView } from '@v2/features/sst-operational/HistoryView';
import { assessmentPeriodCivilDate } from '@v2/features/sst-operational/civil-date';
import { useSstAccess } from '@v2/features/sst-operational/access';
import React, { FC, useMemo, useState, useRef } from 'react';

import HistoryIcon from '@mui/icons-material/History';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Box,
  ButtonBase,
  Icon,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
} from '@mui/material';
import { STag } from 'components/atoms/STag';
import { ITagActionColors } from 'components/atoms/STag/types';
import SFlex from 'components/atoms/SFlex';
import SIconButton from 'components/atoms/SIconButton';
import SText from 'components/atoms/SText';
import STooltip from 'components/atoms/STooltip';
import { useStartEndDate } from 'components/organisms/modals/ModalAddCharacterization/hooks/useStartEndDate';
import { useRouter } from 'next/router';

import SDeleteIcon from 'assets/icons/SDeleteIcon';

import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useModal } from 'core/hooks/useModal';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { useMutDeleteManyRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutDeleteManyRiskData';
import { useMutUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import {
  resolveDisplayedOccupationalRisk,
  resolveDisplayedResidualOccupationalRisk,
} from 'core/utils/helpers/matriz';
import { resolveQuantitativeCollapsedPresentationFromSnapshot } from 'core/utils/helpers/format-quantitative-evidence.util';
import { useSystemRiskMatrixPresentation } from '@v2/services/security/risk-matrix/hooks/useSystemRiskMatrixPresentation';
import { resolveDisplayedAxisLevelChipColors } from '@v2/services/security/risk-matrix/presentation/system-risk-matrix-presentation.util';

import {
  canEditGseEffectiveOccurrenceHere,
  getGseEffectiveOriginReturnTo,
  resolveGseEffectiveOriginAction,
} from '../../open-gse-effective-origin.util';
import { GseEffectiveOriginActionButtons } from '../../GseEffectiveOriginActionButtons';
import { GseInheritedRiskEditModal } from '../../GseInheritedRiskEditModal';
import { formatGseEffectiveOriginLabel } from '../../split-effective-gse-rows.util';
import { MatrixEquation } from './MatrixEquation';
import { RiskFactorRiskAiButton } from '../../../../../risk-factors-ai/RiskFactorAiButton';
import { STBoxItem } from './styles';
import { RiskToolGSEViewRowRiskBoxProps } from './types';

function severityAction(severity?: number): ITagActionColors {
  if (!severity || severity < 1) return 'none';
  if (severity >= 6) return '6';
  return String(Math.min(5, Math.max(1, severity))) as ITagActionColors;
}

export const RiskToolGSEViewRowRiskBox: FC<
  { children?: any } & RiskToolGSEViewRowRiskBoxProps
> = ({
  data,
  hide,
  riskData,
  riskGroupId,
  isRepresentAll,
  expanded = true,
  onToggleExpand,
  framed = false,
  readOnly = false,
  showOrigin = false,
  showOriginActions = true,
  showEditHereAction = false,
  headerTitle,
  hideRiskAiButton = false,
  hideRiskTypeTag = false,
}) => {
  const deleteMutation = useMutDeleteManyRiskData();
  const upsertMutation = useMutUpsertRiskData();
  const { selectStartEndDate } = useStartEndDate();
  const router = useRouter();
  const { onStackOpenModal } = useModal();
  const { companyId } = useGetCompanyId();
  const presentation = useSystemRiskMatrixPresentation();
  const selectedGhoId = useAppSelector((state) => state.gho.selected?.id);
  const [editHereOpen, setEditHereOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const deletionLock = useRef({ pending: false });
  const historyAccess = useSstAccess();
  const periodActions = assessmentPeriodActions(riskData?.assessmentPeriod);
  const historyLabel = periodActions.historyLabel;
  const canEditPeriod = !readOnly && riskData?.canEditOnThisEntity !== false;
  const hasData = riskData && riskData.homogeneousGroupId;
  const originLabel =
    showOrigin && !isRepresentAll
      ? formatGseEffectiveOriginLabel(riskData)
      : '';
  const returnTo = getGseEffectiveOriginReturnTo({
    query: router.query,
    selectedGhoId,
  });
  const originAction = resolveGseEffectiveOriginAction({
    openOrigin: riskData?.openOrigin,
    companyId,
    returnTo,
  });
  const canEditHere = canEditGseEffectiveOccurrenceHere(riskData);
  const showEditHere = (showEditHereAction || showOriginActions) && canEditHere;
  const showOpenOrigin = showOriginActions && !!originAction;

  const requestDelete = () => {
    if (
      readOnly ||
      riskData?.canEditOnThisEntity === false ||
      !hasData ||
      !riskData?.homogeneousGroupId ||
      deleteMutation.isLoading
    )
      return;
    setDeleteTarget({ id: riskData.id, name: data.name });
  };
  const cancelDelete = () => {
    if (!deletionLock.current.pending) setDeleteTarget(null);
  };
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const deleted = await deleteConfirmedRisk(
        deleteTarget.id,
        riskData?.id,
        !readOnly &&
          riskData?.canEditOnThisEntity !== false &&
          !!hasData &&
          !!riskData?.homogeneousGroupId,
        deletionLock.current,
        (id) => deleteMutation.mutateAsync({ ids: [id] }),
      );
      if (deleted) setDeleteTarget(null);
    } catch {
      // The mutation already presents its error. Keep the dialog open for retry/cancel.
    }
  };

  const onEditDate = () => {
    if (
      !periodActions.showPeriod ||
      readOnly ||
      riskData?.canEditOnThisEntity === false
    )
      return;
    if (riskData?.homogeneousGroupId)
      selectStartEndDate(
        (d) =>
          upsertMutation.mutate({
            riskFactorGroupDataId: riskGroupId,
            homogeneousGroupId: riskData.homogeneousGroupId,
            riskId: data.id,
            startDate: d.startDate,
            endDate: d.endDate,
            id: riskData.id,
          }),
        {
          startDate: riskData.startDate
            ? new Date(riskData.startDate)
            : undefined,
          endDate: riskData.endDate ? new Date(riskData.endDate) : undefined,
        },
      );
  };

  const onOpenOrigin = () => {
    if (!originAction) return;
    if (originAction.type === 'characterization') {
      void router.push(originAction.href);
      return;
    }
    onStackOpenModal(originAction.modal, originAction.payload);
  };

  const riskTypeKey = (data?.type ?? '').toLowerCase();
  const riskName = data?.name || '';
  const riskTypeLabel = data?.type || '—';
  const severity = data?.severity ?? riskData?.evaluatedSeverity;

  const isPsicologico = data?.subTypes?.find(
    (subType) => subType?.sub_type?.name === 'Psicossociais',
  );

  const subCategoryLabels = useMemo(() => {
    if (!data?.subTypes?.length) return '';
    const names = [
      ...new Set(
        data?.subTypes
          .map((s) => s?.sub_type?.name)
          .filter(
            (n): n is string => typeof n === 'string' && n.trim().length > 0,
          ),
      ),
    ];
    const filtered = isPsicologico
      ? names.filter((n) => n !== 'Psicossociais')
      : names;
    return filtered.length ? filtered.join(' · ') : '';
  }, [data?.subTypes, isPsicologico]);

  const riskChipTooltip = useMemo(() => {
    if (!isRepresentAll && isPsicologico) {
      return subCategoryLabels
        ? `Ergonômico · ${subCategoryLabels}`
        : 'Ergonômico';
    }
    return subCategoryLabels;
  }, [isRepresentAll, isPsicologico, subCategoryLabels]);

  const inherentMatrix = useMemo(
    () =>
      resolveDisplayedOccupationalRisk({
        isQuantity: riskData?.isQuantity,
        level: riskData?.level,
        severity,
        probability: riskData?.probability,
        matrixSource: riskData?.matrixSource,
        matrixVersionId: riskData?.matrixVersionId,
        matrixEvaluatedAt: riskData?.matrixEvaluatedAt,
        resolvedLabel: riskData?.resolvedLabel,
        resolvedColor: riskData?.resolvedColor,
        classificationPresentationColor:
          riskData?.classificationPresentationColor,
        resolvedLegacyBand: riskData?.resolvedLegacyBand,
      }),
    [
      severity,
      riskData?.isQuantity,
      riskData?.level,
      riskData?.probability,
      riskData?.matrixSource,
      riskData?.matrixVersionId,
      riskData?.matrixEvaluatedAt,
      riskData?.resolvedLabel,
      riskData?.resolvedColor,
      riskData?.classificationPresentationColor,
      riskData?.resolvedLegacyBand,
    ],
  );

  const quantitativePresentation = useMemo(() => {
    if (!riskData?.isQuantity) return null;
    return resolveQuantitativeCollapsedPresentationFromSnapshot(
      riskData?.determiningEvidences,
    );
  }, [riskData?.determiningEvidences, riskData?.isQuantity]);

  const hasRecs = (riskData?.recs ?? []).some(isActiveRecommendation);
  const residualProbability =
    hasRecs && riskData?.probabilityAfter
      ? riskData.probabilityAfter
      : riskData?.probability;

  const residualMatrix = useMemo(
    () =>
      inherentMatrix
        ? resolveDisplayedResidualOccupationalRisk({
            currentRisk: inherentMatrix,
            hasRecommendations: hasRecs,
            isQuantity: riskData?.isQuantity,
            severity,
            probabilityAfter: riskData?.probabilityAfter,
            matrixSource: riskData?.matrixSource,
            matrixVersionId: riskData?.matrixVersionId,
            matrixEvaluatedAt: riskData?.matrixEvaluatedAt,
            residualLabel: riskData?.residualLabel,
            residualColor: riskData?.residualColor,
            residualClassificationPresentationColor:
              riskData?.residualClassificationPresentationColor,
            residualLegacyBand: riskData?.residualLegacyBand,
          })
        : null,
    [
      severity,
      inherentMatrix,
      hasRecs,
      riskData?.probabilityAfter,
      riskData?.isQuantity,
      riskData?.matrixSource,
      riskData?.matrixVersionId,
      riskData?.matrixEvaluatedAt,
      riskData?.residualLabel,
      riskData?.residualColor,
      riskData?.residualClassificationPresentationColor,
      riskData?.residualLegacyBand,
    ],
  );

  const deleteRiskButton =
    !hide && hasData && data && !readOnly ? (
      <STooltip withWrapper title={`Excluir ${riskName} deste elemento`}>
        <SIconButton
          aria-label={`Excluir ${riskName} deste elemento`}
          loading={deleteMutation.isLoading}
          onClick={(event) => {
            event.stopPropagation();
            requestDelete();
          }}
          size="small"
          sx={{ flexShrink: 0 }}
        >
          <Icon component={SDeleteIcon} sx={{ fontSize: '1.2rem' }} />
        </SIconButton>
      </STooltip>
    ) : null;

  const showCollapsedSummary =
    !expanded && !isRepresentAll && (!!severity || !!riskData?.probability);

  return (
    <>
      <Dialog
        open={!!deleteTarget}
        onClose={cancelDelete}
        aria-labelledby="risk-delete-confirmation-title"
        aria-describedby="risk-delete-confirmation-description"
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: '28px' } }}
        onClick={(event) => event.stopPropagation()}
      >
        <DialogTitle
          id="risk-delete-confirmation-title"
          sx={{ color: 'text.primary', fontWeight: 400 }}
        >
          Excluir risco
        </DialogTitle>
        <DialogContent>
          <Typography
            id="risk-delete-confirmation-description"
            color="text.primary"
          >
            Excluir <strong>{deleteTarget?.name}</strong> deste elemento?
          </Typography>
          <SModalButtons
            buttons={[
              {
                text: 'Cancelar',
                autoFocus: true,
                onClick: cancelDelete,
                disabled: deleteMutation.isLoading,
              },
              {
                text: 'Excluir',
                color: 'error',
                onClick: confirmDelete,
                disabled: deleteMutation.isLoading,
              },
            ]}
            loading={deleteMutation.isLoading}
          />
        </DialogContent>
      </Dialog>
      <STBoxItem
        inactive={riskData?.endDate ? 1 : 0}
        collapsed={expanded ? 0 : 1}
        framed={framed ? 1 : 0}
      >
        <SFlex
          className="item_box"
          direction="row"
          align="center"
          gap={3}
          sx={{
            width: '100%',
            flexWrap: { xs: 'wrap', md: 'nowrap' },
            cursor: onToggleExpand ? 'pointer' : 'default',
            userSelect: 'none',
          }}
          onClick={() => onToggleExpand?.()}
        >
          {onToggleExpand && (
            <ButtonBase
              aria-label={`${expanded ? 'Recolher' : 'Expandir'} ${headerTitle || riskName || 'Informações gerais'}`}
              aria-expanded={expanded}
              onClick={(event) => {
                event.stopPropagation();
                onToggleExpand();
              }}
              sx={{
                flexShrink: 0,
                width: 28,
                height: 28,
                color: 'text.secondary',
                '&.Mui-focusVisible': {
                  outline: '2px solid currentColor',
                  outlineOffset: 2,
                },
              }}
            >
              <ExpandMoreIcon
                sx={{
                  fontSize: '1.4rem',
                  color: 'text.secondary',
                  flexShrink: 0,
                  transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 0.15s ease',
                }}
              />
            </ButtonBase>
          )}

          <SFlex
            align="center"
            gap={2}
            flexWrap="wrap"
            sx={{ minWidth: 0, flex: { xs: '1 1 calc(100% - 40px)', md: 1 } }}
          >
            {headerTitle ? (
              <>
                {!readOnly &&
                  !hideRiskAiButton &&
                  !isRepresentAll &&
                  riskData?.canEditOnThisEntity !== false && (
                    <RiskFactorRiskAiButton
                      riskId={data.id}
                      riskName={riskName}
                      originName={headerTitle}
                    />
                  )}
                {deleteRiskButton}
                <STooltip
                  minLength={20}
                  placement="top"
                  enterDelay={800}
                  title={headerTitle}
                >
                  <SText
                    fontSize={14}
                    fontWeight={600}
                    sx={{
                      wordBreak: 'break-word',
                      lineHeight: 1.35,
                      minWidth: 0,
                    }}
                  >
                    {headerTitle}
                  </SText>
                </STooltip>
              </>
            ) : (
              <>
                {!hideRiskTypeTag && (
                  <STooltip title={riskChipTooltip} placement="top" arrow>
                    <Box
                      data-risk-type-color={
                        !isRepresentAll
                          ? resolveRiskChip(data).colorKey
                          : undefined
                      }
                      sx={{
                        flexShrink: 0,
                        px: 4,
                        py: '1px',
                        borderRadius: 3,
                        fontSize: '12px',
                        ...(!isRepresentAll
                          ? isPsicologico
                            ? {
                                backgroundColor: 'risk.psic',
                                color: 'grey.900',
                                border: '1px solid',
                                borderColor: 'risk.erg',
                                fontWeight: 600,
                              }
                            : {
                                backgroundColor: riskTypeKey
                                  ? `risk.${riskTypeKey}`
                                  : 'grey.400',
                                color: 'common.white',
                              }
                          : {}),
                        ...(isRepresentAll
                          ? {
                              backgroundColor: isPsicologico
                                ? 'risk.psic'
                                : 'risk.all',
                              border: '1px solid',
                              borderColor: riskTypeKey
                                ? `risk.${riskTypeKey}`
                                : 'grey.400',
                              color: riskTypeKey
                                ? `risk.${riskTypeKey}`
                                : 'grey.700',
                            }
                          : {}),
                      }}
                    >
                      {!isRepresentAll
                        ? isPsicologico
                          ? 'PSIC'
                          : riskTypeLabel
                        : 'PADRÃO'}
                    </Box>
                  </STooltip>
                )}
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 0.5,
                    minWidth: 0,
                  }}
                >
                  {!readOnly &&
                    !hideRiskAiButton &&
                    !isRepresentAll &&
                    riskData?.canEditOnThisEntity !== false && (
                      <Box sx={{ flexShrink: 0, mt: '-2px' }}>
                        <RiskFactorRiskAiButton
                          riskId={data.id}
                          riskName={riskName}
                        />
                      </Box>
                    )}
                  {deleteRiskButton}
                  <STooltip
                    minLength={20}
                    placement="top"
                    enterDelay={800}
                    title={riskName}
                  >
                    <SText
                      fontSize={14}
                      fontWeight={700}
                      sx={{
                        wordBreak: 'break-word',
                        lineHeight: 1.35,
                        minWidth: 0,
                        flex: { xs: '1 1 200px', md: 'initial' },
                      }}
                    >
                      {!isRepresentAll
                        ? riskName || 'Risco sem nome'
                        : 'Informações gerais'}
                    </SText>
                  </STooltip>
                  <RiskSpecificExamsIcon
                    occurrenceKey={examOccurrenceKey(riskData, data?.id)}
                  />
                  {!isRepresentAll && <RiskLegalTags risk={data} />}
                </Box>
              </>
            )}
          </SFlex>

          <SFlex
            align="center"
            gap={2}
            flexWrap="wrap"
            justifyContent="flex-end"
            sx={{ flexShrink: 0, maxWidth: { xs: '100%', md: '58%' } }}
            onClick={(e) => e.stopPropagation()}
          >
            {showCollapsedSummary ? (
              <SFlex
                align="center"
                gap={3}
                flexWrap="wrap"
                justifyContent="flex-end"
                sx={{ rowGap: 1 }}
              >
                <MatrixEquation
                  label="Inerente"
                  urgent={
                    !!riskData?.isQuantity &&
                    inherentMatrix?.level === 6 &&
                    !!chemicalRiskPresentation(data, riskData?.json)?.urgent
                  }
                  isQuantity={!!riskData?.isQuantity}
                  quantitativePresentation={quantitativePresentation}
                  probability={
                    riskData?.isQuantity ? undefined : riskData?.probability
                  }
                  severity={riskData?.isQuantity ? undefined : severity}
                  resultLabel={inherentMatrix?.label}
                  resultLevel={inherentMatrix?.level}
                  resultColor={inherentMatrix?.color}
                  matrixSource={riskData?.matrixSource}
                  axisLevelColors={riskData?.pinnedAxisLevelColors}
                  pinnedAxisLevels={riskData?.pinnedAxisLevels}
                  evaluatedCoverageKey={riskData?.evaluatedCoverageKey}
                  riskType={data?.type}
                  riskSubTypes={data?.subTypes}
                />
                <MatrixEquation
                  label="Residual"
                  matrixSource={riskData?.matrixSource}
                  axisLevelColors={riskData?.pinnedAxisLevelColors}
                  pinnedAxisLevels={riskData?.pinnedAxisLevels}
                  evaluatedCoverageKey={riskData?.evaluatedCoverageKey}
                  riskType={data?.type}
                  riskSubTypes={data?.subTypes}
                  probability={residualProbability}
                  severity={severity}
                  resultLabel={residualMatrix?.label}
                  resultLevel={residualMatrix?.level}
                  resultColor={residualMatrix?.color}
                  empty={!residualMatrix}
                />
              </SFlex>
            ) : (
              !isRepresentAll &&
              !!severity && (
                <STag
                  text={`Severidade ${severity}`}
                  action={severityAction(severity)}
                  chipColors={resolveDisplayedAxisLevelChipColors({
                    value: severity,
                    matrixSource: riskData?.matrixSource,
                    axisLevelColors: riskData?.pinnedAxisLevelColors,
                    systemPresentation: presentation,
                  })}
                  sx={{
                    minWidth: OCCUPATIONAL_RISK_RESULT_PILL_MIN_WIDTH,
                    width: OCCUPATIONAL_RISK_RESULT_PILL_MIN_WIDTH,
                    height: 24,
                    maxHeight: 24,
                    boxSizing: 'border-box',
                    flexShrink: 0,
                    px: 1,
                    py: 0,
                    '& .MuiTypography-root': {
                      fontSize: 10,
                      fontWeight: 600,
                      lineHeight: 1.1,
                    },
                    whiteSpace: 'nowrap',
                    borderRadius: '999px',
                  }}
                />
              )
            )}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0,
                gap: 1,
              }}
            >
              {hasData && !isRepresentAll && periodActions.showPeriod && (
                <Tooltip
                  title={`Vigência da avaliação (eSocial) — início: ${assessmentPeriodCivilDate(riskData?.startDate)?.format('DD/MM/YYYY') || 'não informado'} · ${riskData?.endDate ? `válido antes de: ${assessmentPeriodCivilDate(riskData.endDate)?.format('DD/MM/YYYY') || ''}` : 'fim: em aberto'}`}
                >
                  <SActionButton
                    appearance="glass"
                    aria-label={
                      !canEditPeriod
                        ? 'Vigência da avaliação (eSocial)'
                        : 'Editar vigência da avaliação (eSocial)'
                    }
                    type="button"
                    size="small"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (canEditPeriod) onEditDate();
                    }}
                    sx={{ flexShrink: 0, minWidth: 28, p: 1 }}
                  >
                    <CalendarMonthIcon sx={{ fontSize: 19 }} />
                  </SActionButton>
                </Tooltip>
              )}
              {companyId &&
                riskData?.id &&
                historyAccess.canRead &&
                periodActions.showHistory && (
                  <Tooltip title={historyLabel}>
                    <SActionButton
                      appearance="glass"
                      aria-label={historyLabel}
                      type="button"
                      size="small"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setHistoryOpen(true);
                      }}
                      sx={{ flexShrink: 0, minWidth: 28, p: 1 }}
                    >
                      <HistoryIcon sx={{ fontSize: 17 }} />
                    </SActionButton>
                  </Tooltip>
                )}
            </Box>
            {showEditHere && (
              <GseEffectiveOriginActionButtons
                onEditHere={() => setEditHereOpen(true)}
              />
            )}
          </SFlex>
        </SFlex>
        {!!originLabel && (
          <SFlex
            align="center"
            justify="space-between"
            gap={2}
            flexWrap="wrap"
            sx={{ px: 1, pt: 1, pb: expanded ? 0 : 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <SText fontSize={12} color="text.secondary">
              {originLabel}
            </SText>
            {showOpenOrigin && (
              <GseEffectiveOriginActionButtons onOpenOrigin={onOpenOrigin} />
            )}
          </SFlex>
        )}
        {historyOpen && historyAccess.canRead && companyId && riskData?.id && (
          <HistoryView
            companyId={companyId}
            table="RiskFactorData"
            assessmentConsultationOnly={periodActions.consultationOnly}
            id={riskData.id}
            onClose={() => setHistoryOpen(false)}
          />
        )}
      </STBoxItem>
      {showEditHere && riskData && (
        <GseInheritedRiskEditModal
          open={editHereOpen}
          onClose={() => setEditHereOpen(false)}
          risk={data}
          riskData={riskData}
          riskGroupId={riskGroupId}
        />
      )}
    </>
  );
};
