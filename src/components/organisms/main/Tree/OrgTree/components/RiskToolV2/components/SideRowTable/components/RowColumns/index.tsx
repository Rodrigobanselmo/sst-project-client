import { heatScenarioContext } from 'core/utils/heat-measurement-history';
import { InsalubridadeDiagnosticSection } from '@v2/features/sst-operational/InsalubridadeDiagnosticSection';
import { Annex11NeutralizationDialog } from '@v2/features/sst-operational/Annex11NeutralizationDialog';
import { useRegisterRiskExams, examOccurrenceKey, hasSpecificExams } from '../../../../RiskExamsContext';
import { isAsbestosRisk } from 'core/utils/asbestos-conclusion';
import { isManganeseRisk } from 'core/utils/manganese-conclusion';
import { Annex12ReportDiagnostic } from '@v2/features/sst-operational/Annex12ReportDiagnostic';
import { initialQuantityState } from 'components/organisms/modals/ModalAddQuantity/hooks/useModalAddQuantity';
import { isQuantity } from 'core/utils/helpers/isQuantity';
import { chemicalRiskPresentation } from 'core/utils/chemical-risk-presentation';
import { ManganeseCriteriaDialog } from '@v2/features/sst-operational/ManganeseCriteriaDialog';
import { AsbestosCriteriaDialog } from '@v2/features/sst-operational/AsbestosCriteriaDialog';
import {ChemicalMeasurementDiagnostic} from '@v2/features/sst-operational/ChemicalMeasurementDiagnostic';
import {Nr15ActivityDiagnostic} from '@v2/features/sst-operational/Nr15ActivityDiagnostic';
import { requiresZeroExposureHold } from 'core/utils/zero-exposure-hold';
import { matrixRiskMap } from 'core/constants/maps/matriz-risk.constant';
import { Annex13Diagnostic } from '@v2/features/sst-operational/Annex13Diagnostic';
import { BenzeneDiagnostic } from '@v2/features/sst-operational/BenzeneDiagnostic';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import {
  companyEsocialServiceEnabled,
  riskDeclarationVisibility,
} from '@v2/features/sst-operational/risk-declaration-visibility';
import { useModal } from 'core/hooks/useModal';
import { ModalEnum } from 'core/enums/modal.enums';
import { BiologicalAnnex14Diagnostic } from '@v2/features/sst-operational/BiologicalAnnex14Diagnostic';

import React, { FC, useState } from 'react';
import { isActiveRecommendation } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/calculateSuggestedResidualProbability.util';

import { Box, CircularProgress, Icon } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import SIconButton from 'components/atoms/SIconButton';
import SText from 'components/atoms/SText';
import STooltip from 'components/atoms/STooltip';
import { useStartEndDate } from 'components/organisms/modals/ModalAddCharacterization/hooks/useStartEndDate';

import SDeleteIcon from 'assets/icons/SDeleteIcon';

import { IdsEnum } from 'core/enums/ids.enums';
import { useMutUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { dateToString } from 'core/utils/date/date-format';
import {
  resolveDisplayedOccupationalRisk,
  resolveDisplayedResidualOccupationalRisk,
} from 'core/utils/helpers/matriz';

import { OccupationalRiskResultPill } from 'components/organisms/main/Tree/OrgTree/components/OccupationalRiskResultPill';

import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useRowColumns } from '../../../../hooks/useRowColumns';
import { SEndDateBox, STGridItem } from '../../styles';
import { AdmColumn } from '../columns/AdmColumn';
import { EngColumn } from '../columns/EngColumn';
import { EpiColumn } from '../columns/EpiColumn';
import { ExamColumn } from '../columns/ExamColumn';
import { ProbabilityAfterColumn } from '../columns/ProbabilityAfterColumn';
import { ProbabilityColumn } from '../columns/ProbabilityColumn';
import { RecColumn } from '../columns/RecColumn';
import { SourceColumn } from '../columns/SourceColumn';
import { RowColumnsProps } from './types';
import { EsocialCodeEnum } from 'core/enums/esocial-code.enum';
import { useRiskDataOperationWorkspaceId } from 'core/services/hooks/queries/useQueryRiskData';
import { PericulosidadeDiagnostic } from '@v2/features/sst-operational/PericulosidadeDiagnostic';
import { RiskDeclarationPanel } from '@v2/features/sst-operational/RiskDeclarationPanel';
import { EsocialFormSection } from '@v2/features/sst-operational/EsocialFormSection';

export const RowColumns: FC<{ children?: any } & RowColumnsProps> = ({
  recordHeading,
  examsOnly,
  handleSelect,
  handleRemove,
  riskData,
  risk,
  handleEditEpi,
  handleEditEngs,
  handleEditExams,
  handleHelp,
  isSelected,
  hide,
  selectedRisks,
  isRepresentAll,
  showEndDate,
  handleDeleteRiskData,
  isDeleteLoading,
  isLoading,
  planWorkspaceId,
  probabilityCountSource,
  readOnly = false,
  ...props
}) => {
  const [manganeseReviewOpen,setManganeseReviewOpen]=useState(false);
  const [annex12ReviewOpen,setAnnex12ReviewOpen]=useState(false);
  const [asbestosReviewOpen, setAsbestosReviewOpen] = useState(false);
  const { columns } = useRowColumns();
  const { onStackOpenModal } = useModal();
  const { getCompanyId } = useGetCompanyId();
  const recordCompanyId = getCompanyId(riskData);
  const { data: company } = useQueryCompany(recordCompanyId);
  const esocialServiceEnabled = companyEsocialServiceEnabled(
    company,
    recordCompanyId,
  );
  const declarationVisibility = riskDeclarationVisibility(
    esocialServiceEnabled,
    riskData?.json,
  );
  const operationWorkspaceId = useRiskDataOperationWorkspaceId();
  const upsertMutation = useMutUpsertRiskData();
  const { selectStartEndDate } = useStartEndDate();

  //! Quantitativo: level é autoridade (não getMatrizRisk(S, probability espelhando riskLevel)).
  //! Qualitativo SYSTEM: severity × probability → matriz S×P.
  //! Qualitativo CUSTOM snapshotted: resolvedLabel/Color da API (não matrixRiskMap).
  const actualMatrixLevel: ReturnType<typeof resolveDisplayedOccupationalRisk> = requiresZeroExposureHold(risk, riskData) ? matrixRiskMap[6] : resolveDisplayedOccupationalRisk({
    isQuantity: riskData?.isQuantity,
    level: riskData?.level,
    severity: risk?.severity ?? riskData?.evaluatedSeverity,
    probability: riskData?.probability,
    matrixSource: riskData?.matrixSource,
    matrixVersionId: riskData?.matrixVersionId,
    matrixEvaluatedAt: riskData?.matrixEvaluatedAt,
    resolvedLabel: riskData?.resolvedLabel,
    resolvedColor: riskData?.resolvedColor,
    classificationPresentationColor: riskData?.classificationPresentationColor,
    resolvedLegacyBand: riskData?.resolvedLegacyBand,
  });

  const chemicalPresentation = riskData?.isQuantity ? chemicalRiskPresentation(risk, riskData?.json) : null;

  const actualMatrixLevelAfter = resolveDisplayedResidualOccupationalRisk({
    currentRisk: actualMatrixLevel,
    hasRecommendations: (riskData?.recs ?? []).some(isActiveRecommendation),
    isQuantity: riskData?.isQuantity,
    severity: risk?.severity ?? riskData?.evaluatedSeverity,
    probabilityAfter: riskData?.probabilityAfter,
    matrixSource: riskData?.matrixSource,
    matrixVersionId: riskData?.matrixVersionId,
    matrixEvaluatedAt: riskData?.matrixEvaluatedAt,
    residualLabel: riskData?.residualLabel,
    residualColor: riskData?.residualColor,
    residualClassificationPresentationColor:
      riskData?.residualClassificationPresentationColor,
    residualLegacyBand: riskData?.residualLegacyBand,
  });

  const onReviewQuantity = () => {
    if (!risk) return;
    onStackOpenModal(ModalEnum.QUANTITY_ADD, {
      id: riskData?.id || '',
      homogeneousGroupId: riskData?.homogeneousGroupId || probabilityCountSource?.homogeneousGroupId || probabilityCountSource?.hierarchyId || '',
      ...(riskData?.json || {}),
      risk,
      heatScenarioContextCurrent: heatScenarioContext(riskData),
      type: isQuantity(risk),
      onCreate: (value) => {
        return handleSelect({
          json: { ...(riskData?.json || {}), ...value },
          probabilityAfter: undefined,
        });
      },
    } as Partial<typeof initialQuantityState>);
  };

  const onEditDate = () => {
    if (readOnly) return;
    if (riskData?.homogeneousGroupId && riskData?.riskFactorGroupDataId)
      selectStartEndDate(
        (d) =>
          upsertMutation.mutate({
            riskFactorGroupDataId: riskData.riskFactorGroupDataId as any,
            homogeneousGroupId: riskData.homogeneousGroupId,
            riskId: riskData.riskId,
            startDate: d.startDate,
            endDate: d.endDate,
            id: riskData.id,
          }),
        {
          startDate: riskData.startDate ? new Date(riskData.startDate) : null,
          endDate: riskData.endDate ? new Date(riskData.endDate) : null,
        },
      );
  };

  const dateActions =
    showEndDate && riskData ? (
      <SFlex align="center" sx={{ gap: 3, flexWrap: 'wrap' }}>
        {readOnly ? (
          <SEndDateBox
            inactive={riskData?.endDate ? 1 : 0}
            mt={1}
            sx={{ cursor: 'default' }}
          >
            <SText
              fontSize="11px"
              color={riskData?.endDate ? 'error.main' : 'text.secondary'}
              minWidth={110}
            >
              inicio: {dateToString(riskData?.startDate)}
            </SText>
            <SText
              fontSize="11px"
              color={riskData?.endDate ? 'error.main' : 'text.secondary'}
            >
              fim: {dateToString(riskData?.endDate)}
            </SText>
          </SEndDateBox>
        ) : (
          <>
            <STooltip title={'Editar data'}>
              <SEndDateBox
                inactive={riskData?.endDate ? 1 : 0}
                mt={1}
                onClick={onEditDate}
              >
                <SText
                  fontSize="11px"
                  color={riskData?.endDate ? 'error.main' : 'text.secondary'}
                  minWidth={110}
                >
                  inicio: {dateToString(riskData?.startDate)}
                </SText>
                <SText
                  fontSize="11px"
                  color={riskData?.endDate ? 'error.main' : 'text.secondary'}
                >
                  fim: {dateToString(riskData?.endDate)}
                </SText>
              </SEndDateBox>
            </STooltip>
            <STooltip withWrapper title={'Limpar dados'}>
              <SIconButton
                loading={isDeleteLoading}
                onClick={() => handleDeleteRiskData?.()}
                size="small"
              >
                <Icon
                  component={SDeleteIcon}
                  sx={{ fontSize: '1.2rem', color: 'error.dark' }}
                />
              </SIconButton>
            </STooltip>
          </>
        )}
      </SFlex>
    ) : null;

  const examPanel = () => <Box sx={readOnly || riskData?.canEditOnThisEntity === false ? { pointerEvents: 'none' } : undefined}>
    <ExamColumn readOnly={readOnly || riskData?.canEditOnThisEntity === false} handleSelect={handleSelect} handleEdit={handleEditExams} handleRemove={handleRemove} data={riskData} risk={risk} hideStandard={isRepresentAll} />
  </Box>;
  useRegisterRiskExams({
    fallback: true,
    key: examOccurrenceKey(riskData, risk?.id),
    label: risk?.name || 'Informações gerais',
    specific: hasSpecificExams(riskData),
    revision: riskData,
    content: examPanel,
  }, !examsOnly && !!risk?.id && !hide);

  if (examsOnly) return <Box sx={readOnly || riskData?.canEditOnThisEntity === false ? { pointerEvents: 'none' } : undefined}>
    <ExamColumn readOnly={readOnly || riskData?.canEditOnThisEntity === false} handleSelect={handleSelect} handleEdit={handleEditExams} handleRemove={handleRemove} data={riskData} risk={risk} hideStandard={isRepresentAll} />
  </Box>;

  return (
    <Box
      sx={{
        '& > .MuiAccordion-root': {
          bgcolor: 'transparent',
          borderRadius: '0 !important',
        },
      }}
    >
      {recordHeading && (
        <SFlex
          align="center"
          sx={{
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 4,
            px: 4,
            pb: 4,
          }}
        >
          {recordHeading}
          {dateActions}
        </SFlex>
      )}
      <STGridItem
        loading={isLoading ? 1 : 0}
        inactive={riskData?.endDate ? 1 : 0}
        sx={{
          gridTemplateColumns: columns.map((row) => row.grid).join(' '),
          // Embutido no bloco expansível: sem borda/fundo cinza próprios.
          // Não usar min-height:0 nos filhos (quebrava a altura do conteúdo).
          border: 'none',
          borderRadius: 0,
          backgroundColor: 'transparent',
          ...(readOnly ? { pointerEvents: 'none', userSelect: 'text' } : {}),
        }}
        onClick={() =>
          risk?.id
            ? null
            : document.getElementById(IdsEnum.RISK_SELECT)?.click()
        }
        selected={isSelected ? 1 : 0}
        {...props}
      >
        {!hide && EsocialCodeEnum.AUSENCIA_DE_RISCO != risk?.esocialCode && (
          <>
            {
              <SourceColumn
                handleSelect={handleSelect}
                handleRemove={handleRemove}
                data={riskData}
                risk={risk}
                readOnly={readOnly}
              />
            }
            <EpiColumn
              handleSelect={handleSelect}
              handleEdit={handleEditEpi}
              handleRemove={handleRemove}
              data={riskData}
              risk={risk}
            />
            <EngColumn
              handleSelect={handleSelect}
              handleEdit={handleEditEngs}
              handleRemove={handleRemove}
              data={riskData}
              risk={risk}
              planWorkspaceId={planWorkspaceId}
              readOnly={readOnly}
            />
            <AdmColumn
              handleSelect={handleSelect}
              handleRemove={handleRemove}
              data={riskData}
              risk={risk}
              planWorkspaceId={planWorkspaceId}
              readOnly={readOnly}
            />
            {!isRepresentAll ? (
              <>
                <ProbabilityColumn
                  readOnly={readOnly || riskData?.canEditOnThisEntity === false}
                  handleHelp={handleHelp}
                  handleSelect={handleSelect}
                  data={riskData}
                  planWorkspaceId={planWorkspaceId}
                  probabilityCountSource={probabilityCountSource}
                  risk={
                    risk && (selectedRisks?.length ?? 1) === 1 ? risk : null
                  }
                />
                <OccupationalRiskResultPill
                  vertical
                  urgent={actualMatrixLevel?.level === 6 && chemicalPresentation?.urgent}
                  label={actualMatrixLevel?.label || '--'}
                  level={actualMatrixLevel?.level}
                  resultColor={actualMatrixLevel?.color}
                  alignSelfStart
                />
              </>
            ) : (
              <>
                <div />
                <div />
              </>
            )}
            <RecColumn
              handleSelect={handleSelect}
              handleRemove={handleRemove}
              data={riskData}
              risk={risk}
              planWorkspaceId={planWorkspaceId}
              readOnly={readOnly}
              occupationalRiskLevel={actualMatrixLevel?.level}
            />
            {!isRepresentAll ? (
              <>
                <ProbabilityAfterColumn
                  handleSelect={handleSelect}
                  data={riskData}
                />
                <OccupationalRiskResultPill
                  vertical
                  label={actualMatrixLevelAfter?.label || '--'}
                  level={actualMatrixLevelAfter?.level}
                  resultColor={actualMatrixLevelAfter?.color}
                  alignSelfStart
                />
              </>
            ) : (
              <>
                <div />
                <div />
              </>
            )}
            {isLoading && (
              <SFlex gap={5} align="center">
                <CircularProgress color="primary" size={10} />
                <SText fontSize={11}>Salvando...</SText>
              </SFlex>
            )}
          </>
        )}
      </STGridItem>
      {!hide && !isRepresentAll && riskData?.id && risk?.id && (
        <EsocialFormSection
          key={riskData.id}
          title={declarationVisibility.sectionTitle}
        >
          {(risk.otherAppendix?.includes('NR 16') ||
            risk.activities?.some(
              (activity) => activity.activityType === 'PERICULOSIDADE',
            )) && (
            <PericulosidadeDiagnostic
              row={riskData}
              onReview={readOnly || riskData.canEditOnThisEntity === false ? undefined : () =>
                onStackOpenModal(ModalEnum.ACTIVITY_ADD, {
                  ...riskData.activities,
                  risk,
                  exposure: riskData.exposure,
                  epis: riskData.epis || [],
                  occupationalRiskData: riskData,
                  onCreate: (activities: any, exposure?: string | null) =>
                    handleSelect({ activities, ...(exposure !== undefined ? { exposure } : {}), keepEmpty: true } as any),
                })
              }
              readOnly={readOnly || riskData.canEditOnThisEntity === false}
              onInterpretationChange={(periculosidadeInterpretation) =>
                handleSelect({
                  activities: {
                    ...riskData.activities,
                    periculosidadeInterpretation,
                  },
                  keepEmpty: true,
                })
              }
              risk={risk}
              companyId={getCompanyId(riskData)}
              workspaceId={
                planWorkspaceId ||
                operationWorkspaceId ||
                riskData.workspaceId ||
                undefined
              }
            />
          )}
          <InsalubridadeDiagnosticSection risk={risk} row={riskData}>
          <BiologicalAnnex14Diagnostic
            workspaceId={planWorkspaceId || operationWorkspaceId || riskData.workspaceId || undefined}
            risk={risk}
            row={riskData}
            disabled={
              readOnly || riskData.canEditOnThisEntity === false || isLoading
            }
            onChange={
              readOnly || riskData.canEditOnThisEntity === false
                ? undefined
                : (patch: any) => handleSelect({ ...patch, keepEmpty: true })
            }
            onEdit={
              readOnly || riskData.canEditOnThisEntity === false
                ? undefined
                : () =>
                    onStackOpenModal(ModalEnum.ACTIVITY_ADD, {
                      ...riskData.activities,
                      risk,
                      exposure: riskData.exposure,
                      epis: riskData.epis || [],
                      occupationalRiskData: riskData,
                      onCreate: (activities: any, exposure?: string | null) =>
                        handleSelect({
                          activities,
                          ...(exposure !== undefined ? { exposure } : {}),
                          keepEmpty: true,
                        } as any),
                    })
            }
          />
          <Annex13Diagnostic onChange={readOnly || riskData.canEditOnThisEntity === false ? undefined : (patch: any) => handleSelect({ ...patch, keepEmpty: true })} workspaceId={planWorkspaceId || operationWorkspaceId || riskData.workspaceId || undefined} risk={risk} row={riskData} disabled={readOnly || riskData.canEditOnThisEntity === false || isLoading} onEdit={readOnly || riskData.canEditOnThisEntity === false ? undefined : () => onStackOpenModal(ModalEnum.ACTIVITY_ADD, { ...riskData.activities, risk, exposure:riskData.exposure, epis:riskData.epis || [], occupationalRiskData:riskData, onCreate:(activities:any, exposure?:string|null) => handleSelect({activities, ...(exposure !== undefined ? {exposure} : {}), keepEmpty:true} as any) })} />
          <Annex12ReportDiagnostic risk={risk} row={riskData} workspaceId={planWorkspaceId || operationWorkspaceId || riskData.workspaceId || undefined}
            disabled={isLoading || readOnly || riskData.canEditOnThisEntity === false || !riskData.id}
            onEdit={readOnly || riskData.canEditOnThisEntity === false || !riskData.id ? undefined : isAsbestosRisk(risk) ? () => setAsbestosReviewOpen(true) : isManganeseRisk(risk) ? () => setManganeseReviewOpen(true) : () => setAnnex12ReviewOpen(true)} />
          {annex12ReviewOpen && <Annex11NeutralizationDialog annex={12} row={riskData} workspaceId={planWorkspaceId || operationWorkspaceId || riskData.workspaceId || undefined} onClose={()=>setAnnex12ReviewOpen(false)} readOnly={readOnly || riskData.canEditOnThisEntity===false || !riskData.id}/>}
          {asbestosReviewOpen && <AsbestosCriteriaDialog workspaceId={planWorkspaceId || operationWorkspaceId || riskData.workspaceId || undefined} open onClose={() => setAsbestosReviewOpen(false)} risk={risk} row={riskData}
            readOnly={readOnly || riskData.canEditOnThisEntity === false || !riskData.id}
            onSave={async assessment => {
              let saved = false;
              await handleSelect({ activities: { ...riskData.activities, asbestosAssessment: assessment }, keepEmpty: true } as any, undefined, () => { saved = true; });
              if (!saved) throw new Error('Gravação não confirmada.');
            }} />}

          {manganeseReviewOpen && <ManganeseCriteriaDialog workspaceId={planWorkspaceId || operationWorkspaceId || riskData.workspaceId || undefined} risk={risk} row={riskData} onClose={()=>setManganeseReviewOpen(false)} disabled={readOnly || riskData.canEditOnThisEntity === false} onSave={async (assessment:any)=>{let saved=false;await handleSelect({activities:{...riskData.activities,manganeseAssessment:assessment},keepEmpty:true} as any,undefined,()=>{saved=true;});if(!saved)throw new Error('Gravação não confirmada.');}}/>}

          <ChemicalMeasurementDiagnostic workspaceId={planWorkspaceId || operationWorkspaceId || riskData.workspaceId || undefined} risk={risk} row={riskData} disabled={readOnly || riskData.canEditOnThisEntity === false || isLoading} onEdit={readOnly || riskData.canEditOnThisEntity === false ? undefined : String(risk?.appendix) === '11' ? onReviewQuantity : () => onStackOpenModal(ModalEnum.ACTIVITY_ADD, { ...riskData.activities, risk, exposure:riskData.exposure, epis:riskData.epis || [], occupationalRiskData:riskData, onCreate:(activities:any, exposure?:string|null) => handleSelect({activities, ...(exposure !== undefined ? {exposure} : {}), keepEmpty:true} as any) })}/>
          <Nr15ActivityDiagnostic companyId={getCompanyId(riskData)} workspaceId={planWorkspaceId || operationWorkspaceId || riskData.workspaceId || undefined} risk={risk} row={riskData} disabled={readOnly || riskData.canEditOnThisEntity === false || isLoading} onReview={readOnly || riskData.canEditOnThisEntity === false ? undefined : String(risk?.appendix) === '11' ? onReviewQuantity : () => onStackOpenModal(ModalEnum.ACTIVITY_ADD, { ...riskData.activities, assessmentScope:'NR15', onOpenQuantity:onReviewQuantity, risk, exposure:riskData.exposure, epis:riskData.epis || [], occupationalRiskData:riskData, onCreate:(activities:any, exposure?:string|null) => handleSelect({activities, ...(exposure !== undefined ? {exposure} : {}), keepEmpty:true} as any) })}/>
          <BenzeneDiagnostic workspaceId={planWorkspaceId || operationWorkspaceId || riskData.workspaceId || undefined} risk={risk} row={riskData} disabled={readOnly || riskData.canEditOnThisEntity === false || isLoading} onEdit={readOnly || riskData.canEditOnThisEntity === false ? undefined : () => onStackOpenModal(ModalEnum.ACTIVITY_ADD, { ...riskData.activities, risk, exposure:riskData.exposure, epis:riskData.epis || [], occupationalRiskData:riskData, onCreate:(activities:any, exposure?:string|null) => handleSelect({activities, ...(exposure !== undefined ? {exposure} : {}), keepEmpty:true} as any) })} />
          </InsalubridadeDiagnosticSection>
          <RiskDeclarationPanel
            serviceEnabled={esocialServiceEnabled}
            key={riskData.id}
            companyId={getCompanyId(riskData)}
            riskId={risk.id}
            assessmentId={riskData.id}
            code={risk.esocial?.id || risk.esocialCode}
            json={riskData.json}
            disabled={readOnly || riskData.canEditOnThisEntity === false}
            epiCount={riskData.epis?.length || 0}
            epcCount={riskData.engs?.length || 0}
            onSave={(json) => handleSelect({ json, keepEmpty: true })}
          />
        </EsocialFormSection>
      )}

      {!recordHeading && dateActions}
    </Box>
  );
};
