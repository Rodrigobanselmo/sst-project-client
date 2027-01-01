import { heatRevisionNotice } from 'core/utils/heat-revision-notice';
import { heatProbabilityTip } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatProbabilityTip';
import STooltip from 'components/atoms/STooltip';
import { heatScenarioContext } from 'core/utils/heat-measurement-history';
import { RadiationAssessmentScopeDialog } from '@v2/features/sst-operational/RadiationAssessmentScopeDialog';
import { isRadiationReviewRisk } from 'core/utils/radiation-review';
import { quantitativeMatrixInfo } from 'core/utils/quantitative-matrix-info';
import {Annex11NeutralizationDialog,isAnnex11NeutralizationRisk} from '@v2/features/sst-operational/Annex11NeutralizationDialog';
import { chemicalRiskPresentation } from 'core/utils/chemical-risk-presentation';
import { ManganeseCriteriaDialog } from '@v2/features/sst-operational/ManganeseCriteriaDialog';
import { isManganeseRisk } from 'core/utils/manganese-conclusion';
import { AsbestosCriteriaDialog } from '@v2/features/sst-operational/AsbestosCriteriaDialog';
import { isAsbestosRisk } from 'core/utils/asbestos-conclusion';
import { ZeroExposureProbabilitySuggestion } from 'components/organisms/modals/ModalAddActivity/components/ZeroExposureProbabilitySuggestion';
import { requiresZeroExposureHold, ZERO_EXPOSURE_HOLD_REASON } from 'core/utils/zero-exposure-hold';
import { isExplosivesPericulosidadeRisk } from 'core/utils/explosives-storage';
import { isElectricalPericulosidadeRisk } from 'core/utils/electricity-conditions';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { initialActivityState } from 'components/organisms/modals/ModalAddActivity/hooks/useModalAddActivity';
import { Box } from '@mui/material';
import { EditorProbabilityAiBoundary } from '../../../../../risk-factors-ai/EditorProbabilityAiScope';
import { RiskFactorProbabilityAiButton } from '../../../../../risk-factors-ai/RiskFactorAiButton';
import { FC, useState } from 'react';

import SFlex from 'components/atoms/SFlex';
import { initialQuantityState } from 'components/organisms/modals/ModalAddQuantity/hooks/useModalAddQuantity';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { IUpsertRiskData } from 'core/services/hooks/mutations/checklist/riskData/useMutUpsertRiskData';
import { isActivity, isQuantity } from 'core/utils/helpers/isQuantity';

import { SelectedNumber } from '../../SelectedNumber';
import { EpiColumnProps as ProbabilityColumnProps } from './types';
import { ExposureTypeEnum, ExposureTypeMap } from 'core/enums/exposure.enum';
import { SelectExposure } from './SelectExposure';
import { StatusEnum } from 'project/enum/status.enum';
import { RealProbabilityCountSuggestion } from 'components/organisms/modals/ModalAddProbability/RealProbabilityCountSuggestion';
import SText from 'components/atoms/SText';
import { workspaceProbabilityCaption } from 'core/utils/workspace-probability-evaluation.util';
import { RiskFactorAiPendingList } from '../../../../../risk-factors-ai/RiskFactorAiPendingList';

const CURRENT_PROBABILITY_LOCKED_REASON =
  'Como todas as recomendações aplicáveis a este risco foram concluídas com sucesso, o risco real deve ser igual ao risco residual. Para alterar essa probabilidade, adicione novas medidas de controle.';

const scopedRows = (
  data: ProbabilityColumnProps['data'],
  workspaceId?: string,
) => {
  const rows = data?.dataRecs || [];
  if (!workspaceId) return rows;
  const scoped = rows.filter((r) => r.workspaceId === workspaceId);
  return scoped.length ? scoped : rows;
};

const scopedDerivedLinks = (
  data: ProbabilityColumnProps['data'],
  workspaceId?: string,
) => {
  const links = data?.riskFactorDataRecDerivedMeasures || [];
  if (!workspaceId) return links;
  const scoped = links.filter((l) => l.workspaceId === workspaceId);
  return scoped.length ? scoped : links;
};

export const isCurrentProbabilityLocked = (
  data: ProbabilityColumnProps['data'],
  workspaceId?: string,
) => {
  if (!data?.recs?.length) return false;
  if (!data?.probabilityAfter || data.probability !== data.probabilityAfter) {
    return false;
  }

  const rows = scopedRows(data, workspaceId);
  const links = scopedDerivedLinks(data, workspaceId);
  const validRecs = (data.recs ?? []).filter(
    (rec): rec is NonNullable<typeof rec> =>
      !!rec && typeof rec.id === 'string' && !!rec.id,
  );

  if (!validRecs.length) return false;

  return validRecs.every((rec) => {
    const row = rows.find((r) => r.recMedId === rec.id);
    if (!row || row.status !== StatusEnum.DONE) return false;
    return links.some((l) => l.sourceRecMedId === rec.id);
  });
};

export const ProbabilityColumn: FC<
  { children?: any } & ProbabilityColumnProps
> = (props) => (
  <EditorProbabilityAiBoundary data={props.data}>
    <ProbabilityColumnContent {...props} />
  </EditorProbabilityAiBoundary>
);

const ProbabilityColumnContent: FC<
  { children?: any } & ProbabilityColumnProps
> = ({
  handleSelect,
  data,
  handleHelp,
  risk,
  planWorkspaceId,
  probabilityCountSource,
  readOnly = false,
}) => {
  const chemicalPresentation = data?.isQuantity ? chemicalRiskPresentation(risk, data?.json) : null;
  const quantitative = data?.isQuantity ? data?.quantitativeProbability : undefined;
  const revisionNotice = heatRevisionNotice(data?.json);
  const heatTip = heatProbabilityTip(data?.json, quantitative);
  const matrixInfo = quantitativeMatrixInfo(quantitative, data?.ro);
  const dataSelect = {} as Partial<IUpsertRiskData>;
  const { onStackOpenModal } = useModal();
  const [neutralizationOpen,setNeutralizationOpen]=useState(false);
  const [radiationScopeOpen, setRadiationScopeOpen] = useState(false);
  const dualRadiationAssessment = risk?.type === 'FIS' && String(risk?.appendix) === '5' && isRadiationReviewRisk(risk);
  const annex11=isAnnex11NeutralizationRisk(risk,data);
  const annex12=String(risk?.appendix)==='12';
  const [asbestosCriteriaOpen, setAsbestosCriteriaOpen] = useState(false);
  const asbestos = isAsbestosRisk(risk);
  const manganese = isManganeseRisk(risk);
  const [manganeseCriteriaOpen, setManganeseCriteriaOpen] = useState(false);
  const probabilityLockByPlan = isCurrentProbabilityLocked(
    data,
    planWorkspaceId,
  );
  const allowedLockedProbability = probabilityLockByPlan
    ? data?.probabilityAfter
    : undefined;
  const zeroExposureHold = requiresZeroExposureHold(risk, data);
  const disabledNumbers = zeroExposureHold ? [1, 2, 3, 4, 5] : data?.isQuantity
    ? [1, 2, 3, 4, 5, 6].filter(n => !quantitative?.allowed.includes(n))
    : probabilityLockByPlan
      ? [1, 2, 3, 4, 5, 6].filter((n) => n !== allowedLockedProbability)
      : [];

  if (
    data &&
    data.probability &&
    data.probabilityAfter &&
    data.probability < data.probabilityAfter
  )
    dataSelect.probabilityAfter = undefined;

  const setProbability = (prob: number) => {
    if (zeroExposureHold) return 6;
    if (data?.probability && prob && prob === data?.probability) return 0;

    return prob;
  };

  const hasQuality = isQuantity(risk);
  const hasActivity = isActivity(risk);

  const onAddQuantity = () => {
    onStackOpenModal(ModalEnum.QUANTITY_ADD, {
      id: data?.id || '',
      homogeneousGroupId: data?.homogeneousGroupId || probabilityCountSource?.homogeneousGroupId || probabilityCountSource?.hierarchyId || '',
      ...(data?.json ? data?.json : {}),
      risk,
      heatScenarioContextCurrent: heatScenarioContext(data),
      type: hasQuality,
      onCreate: (value) =>
        handleSelect({
          json: { ...(data?.json || {}), ...value },
          probabilityAfter: undefined,
        }),
    } as typeof initialQuantityState);
  };

  const onAddActivity = (scope?: 'NR15' | 'NR16') => {
    if (dualRadiationAssessment && !scope) { setRadiationScopeOpen(true); return; }
    if(annex11 || (annex12 && !manganese && !asbestos)){setNeutralizationOpen(true);return;}
    if (manganese) {
      setManganeseCriteriaOpen(true);
      return;
    }
    if (asbestos) {
      setAsbestosCriteriaOpen(true);
      return;
    }
    onStackOpenModal(ModalEnum.ACTIVITY_ADD, {
      ...(data?.activities ? data?.activities : {}),
      exposure: data?.exposure,
      epis: data?.epis || [],
      occupationalRiskData: data,
      onOpenQuantity: onAddQuantity,
      ...(scope === 'NR15' ? { assessmentScope: 'NR15' } : {}),
      risk,
      onCreate: (value, exposure?: string | null) =>
        handleSelect({
          activities: value,
          ...(scope === 'NR15' ? { keepEmpty: true } : {}),
          ...(exposure !== undefined ? { exposure } : {}),
        } as any),
    } as Partial<typeof initialActivityState>);
  };

  const onChangeExposure = (exposure: ExposureTypeEnum) => {
    handleSelect({ exposure });
  };

  const selectedActivity = !!data?.activities?.activities?.length;
  const exposure = data?.exposure;
  const probabilityCaption = workspaceProbabilityCaption({
    authority: data?.probabilityAuthority,
    origin: data?.probabilityOrigin,
    isQuantity: data?.isQuantity,
  });

  return (
    <SFlex gap={0} direction="column">
      {radiationScopeOpen && <RadiationAssessmentScopeDialog onClose={() => setRadiationScopeOpen(false)} onChoose={scope => { setRadiationScopeOpen(false); onAddActivity(scope); }} />}
      {neutralizationOpen&&<Annex11NeutralizationDialog annex={annex12?12:11} row={data} workspaceId={planWorkspaceId} onClose={()=>setNeutralizationOpen(false)} readOnly={readOnly || data?.canEditOnThisEntity===false||!data?.id}/>}
      {manganese && manganeseCriteriaOpen && <ManganeseCriteriaDialog workspaceId={planWorkspaceId} risk={risk} row={data}
        onClose={() => setManganeseCriteriaOpen(false)}
        disabled={readOnly || data?.canEditOnThisEntity === false || !data?.id}
        onSave={async (assessment:any) => {
          let saved = false;
          await handleSelect({activities:{...data?.activities,manganeseAssessment:assessment},keepEmpty:true} as Partial<IUpsertRiskData>, undefined, () => { saved = true; });
          if (!saved) throw new Error('Gravação não confirmada.');
        }} />}
      {asbestos && asbestosCriteriaOpen && <AsbestosCriteriaDialog workspaceId={planWorkspaceId} open onClose={() => setAsbestosCriteriaOpen(false)} risk={risk} row={data}
        readOnly={readOnly || data?.canEditOnThisEntity === false || !data?.id}
        onSave={async assessment => {
          let saved = false;
          await handleSelect({activities:{...data?.activities,asbestosAssessment:assessment},keepEmpty:true} as Partial<IUpsertRiskData>, undefined, () => { saved = true; });
          if (!saved) throw new Error('Gravação não confirmada.');
        }} /> }
      <SFlex
        gap={0}
        align="center"
        sx={{ height: 24, flexWrap: 'nowrap' }}
        data-testid="probability-indicators-ai-row"
      >
        <Box sx={{ width: 120, flexShrink: 0 }}>
          <SelectedNumber
            selectedTooltip={heatTip}
            informationalExclamation={!zeroExposureHold ? matrixInfo : undefined}
            handleSelect={(number) => {
              if (data?.isQuantity) {
                if (!quantitative?.allowed.includes(number)) return;
                handleSelect({ json: { ...data.json, quantitativeProbabilityChoice: { probability: number, riskLevel: quantitative.riskLevel, severity: quantitative.severity } }, keepEmpty: true } as any);
                return;
              }
              const nextProbability = setProbability(number);
              const payload: Partial<IUpsertRiskData> = {
                probability: nextProbability,
                ...dataSelect,
              };

              handleSelect(payload);
            }}
            // Quantitativo: probability espelha riskLevel — não destacar como P selecionada.
            selectedNumber={zeroExposureHold ? 6 : data?.isQuantity ? quantitative?.probability ?? undefined : data?.probability}
            disabledGtEqual={7}
            disabledNumbers={disabledNumbers}
            getDisabledReason={(number) =>
              zeroExposureHold ? ZERO_EXPOSURE_HOLD_REASON : data?.isQuantity
                ? quantitative?.reason || 'A probabilidade depende do resultado quantitativo; confira a medição e a severidade.'
                : disabledNumbers.includes(number)
                  ? CURRENT_PROBABILITY_LOCKED_REASON
                  : undefined
            }
            handleHelp={() => handleHelp && handleHelp(dataSelect)}
          />
        </Box>
        <RiskFactorProbabilityAiButton
          riskId={risk?.id}
          riskName={risk?.name}
        />
      </SFlex>
      <ZeroExposureProbabilitySuggestion risk={risk} row={data} onAdopt={()=>handleSelect({probability:1})} disabled={probabilityLockByPlan && allowedLockedProbability!==1} disabledReason={CURRENT_PROBABILITY_LOCKED_REASON}/>
      {zeroExposureHold && <SText fontSize={10} color="error.main" sx={{ maxWidth: 180 }}>{ZERO_EXPOSURE_HOLD_REASON}</SText>}
      {data?.isQuantity && data.quantitativeMeasurement?.split(' · ').map((reading) => (
        <SText key={reading} fontSize={12} sx={{ maxWidth: '100%', overflowWrap: 'anywhere', whiteSpace: 'normal', fontWeight: 600 }}>
          {reading}
        </SText>
      ))}
      {revisionNotice && (
        <SText fontSize={11} color="text.primary" sx={{ maxWidth: 180, whiteSpace: 'normal', fontWeight: 600 }}>
          {revisionNotice}
        </SText>
      )}
      {data?.isQuantity && <STooltip arrow title={heatTip}><span tabIndex={heatTip ? 0 : undefined} style={{cursor: heatTip ? "help" : undefined}}><SText fontSize={10} color="text.secondary" sx={{maxWidth:180}}>{matrixInfo ? 'Sem correspondência na matriz' : quantitative?.probability && quantitative.probability <= 5 ? `P${quantitative.probability} — determinada pelo resultado quantitativo` : quantitative?.reason || 'Probabilidade quantitativa pendente de correspondência.'}</SText></span></STooltip>}
      {probabilityCaption ? (
        <SText
          fontSize={10}
          color="text.secondary"
          sx={{ lineHeight: 1.3, maxWidth: 150, mt: 0.5 }}
        >
          {probabilityCaption}
        </SText>
      ) : null}
      {!data?.isQuantity && (
        <RiskFactorAiPendingList
          column="probability"
          riskId={risk?.id}
          riskData={data}
          handleSelect={handleSelect}
        />
      )}
      <RealProbabilityCountSuggestion
        data={data}
        countSource={probabilityCountSource}
        handleSelect={handleSelect}
      />
      <SelectExposure
        exposure={exposure}
        onSelect={onChangeExposure}
        electrical={isElectricalPericulosidadeRisk(risk ?? {})}
        explosives={isExplosivesPericulosidadeRisk(risk ?? {})}
      />
      {hasQuality && (
        <SActionButton appearance="glass" size="small" onClick={onAddQuantity}
          aria-label={data?.isQuantity ? 'Quantitativo' : 'Medição'}
          title={data?.isQuantity ? 'Consultar ou editar a medição quantitativa' : 'Informar medição quantitativa'}
          sx={{mt:4,width:'100%',minWidth:0,minHeight:'22px',height:'22px',px:'8px',py:0,fontSize:'12px',lineHeight:1.3,fontWeight:400}}>
          {data?.isQuantity ? 'Quantitativo' : 'Medição'}
        </SActionButton>
      )}
      {(annex11 || annex12 || asbestos || manganese || hasActivity) && (
        <SActionButton
          appearance="glass"
          size="small"
          onClick={() => onAddActivity()}
          aria-label="Enquadramento"
          title={
            (asbestos || manganese) ? 'Consultar critérios quantitativos e fundamentação do Anexo 12' : selectedActivity
              ? 'Consultar ou editar o enquadramento'
              : 'Selecionar enquadramento'
          }
          sx={{
            mt: 4,
            width: '100%',
            minWidth: 0,
            minHeight: '22px',
            height: '22px',
            px: '8px',
            py: 0,
            fontSize: '12px',
            lineHeight: 1.3,
            fontWeight: 400,
          }}
        >
          Enquadramento
        </SActionButton>
      )}
    </SFlex>
  );
};
