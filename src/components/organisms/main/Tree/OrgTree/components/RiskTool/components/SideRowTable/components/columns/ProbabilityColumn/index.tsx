import { heatRevisionNotice } from 'core/utils/heat-revision-notice';
import { heatProbabilityTip } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatProbabilityTip';
import STooltip from 'components/atoms/STooltip';
import { heatScenarioContext } from 'core/utils/heat-measurement-history';
import {Annex11NeutralizationDialog,isAnnex11NeutralizationRisk} from '@v2/features/sst-operational/Annex11NeutralizationDialog';
import { isExplosivesPericulosidadeRisk } from 'core/utils/explosives-storage';
import { isElectricalPericulosidadeRisk } from 'core/utils/electricity-conditions';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { initialActivityState } from 'components/organisms/modals/ModalAddActivity/hooks/useModalAddActivity';
import { FC, useState } from 'react';

import SFlex from 'components/atoms/SFlex';
import { STagButton } from 'components/atoms/STagButton';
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

const isCurrentProbabilityLocked = (
  data: ProbabilityColumnProps['data'],
  workspaceId?: string,
) => {
  if (!data?.recs?.length) return false;
  if (!data?.probabilityAfter || data.probability !== data.probabilityAfter) {
    return false;
  }

  const rows = scopedRows(data, workspaceId);
  const links = scopedDerivedLinks(data, workspaceId);

  return data.recs.every((rec) => {
    const row = rows.find((r) => r.recMedId === rec.id);
    if (!row || row.status !== StatusEnum.DONE) return false;
    return links.some((l) => l.sourceRecMedId === rec.id);
  });
};

export const ProbabilityColumn: FC<
  { children?: any } & ProbabilityColumnProps
> = ({
  handleSelect,
  data,
  handleHelp,
  risk,
  planWorkspaceId,
  probabilityCountSource,
}) => {
  const quantitative = data?.isQuantity ? data?.quantitativeProbability : undefined;
  const revisionNotice = heatRevisionNotice(data?.json);
  const heatTip = heatProbabilityTip(data?.json, quantitative);
  const dataSelect = {} as Partial<IUpsertRiskData>;
  const { onStackOpenModal } = useModal();
  const [neutralizationOpen,setNeutralizationOpen]=useState(false);
  const annex11=isAnnex11NeutralizationRisk(risk,data);
  const annex12=String(risk?.appendix)==='12';
  const probabilityLockByPlan = isCurrentProbabilityLocked(
    data,
    planWorkspaceId,
  );
  const allowedLockedProbability = probabilityLockByPlan
    ? data?.probabilityAfter
    : undefined;
  const disabledNumbers = data?.isQuantity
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
    if (data?.probability && prob && prob === data?.probability) return 0;

    return prob;
  };

  const hasQuality = isQuantity(risk);
  const hasActivity = isActivity(risk);

  const onAddQuantity = () => {
    onStackOpenModal(ModalEnum.QUANTITY_ADD, {
      id: data?.id || '',
      ...(data?.json ? data?.json : {}),
      risk,
      heatScenarioContextCurrent: heatScenarioContext(data),
      type: hasQuality,
      onCreate: (value) =>
        handleSelect({ json: value, probabilityAfter: undefined }),
    } as typeof initialQuantityState);
  };

  const onAddActivity = () => {
    if(annex11 || annex12){setNeutralizationOpen(true);return;}
    onStackOpenModal(ModalEnum.ACTIVITY_ADD, {
      ...(data?.activities ? data?.activities : {}),
      exposure: data?.exposure,
      epis: data?.epis || [],
      occupationalRiskData: data,
      risk,
      onCreate: (value, exposure?: string | null) =>
        handleSelect({
          activities: value,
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
      {neutralizationOpen&&<Annex11NeutralizationDialog annex={annex12?12:11} row={data} workspaceId={planWorkspaceId} onClose={()=>setNeutralizationOpen(false)} readOnly={data?.canEditOnThisEntity===false||!data?.id}/>}
      <SelectedNumber
            selectedTooltip={heatTip}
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
        selectedNumber={data?.isQuantity ? quantitative?.probability ?? undefined : data?.probability}
        disabledGtEqual={7}
        disabledNumbers={disabledNumbers}
        getDisabledReason={(number) =>
          data?.isQuantity
            ? quantitative?.reason || 'A probabilidade depende do resultado quantitativo; confira a medição e a severidade.'
            : disabledNumbers.includes(number)
              ? CURRENT_PROBABILITY_LOCKED_REASON
              : undefined
        }
        handleHelp={() => handleHelp && handleHelp(dataSelect)}
      />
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
      {data?.isQuantity && <STooltip arrow title={heatTip}><span tabIndex={heatTip ? 0 : undefined} style={{cursor: heatTip ? "help" : undefined}}><SText fontSize={10} color="text.secondary" sx={{maxWidth:180}}>{quantitative?.probability && quantitative.probability <= 5 ? `P${quantitative.probability} — determinada pelo resultado quantitativo` : quantitative?.reason || 'Probabilidade quantitativa pendente de correspondência.'}</SText></span></STooltip>}
      {probabilityCaption ? (
        <SText
          fontSize={10}
          color="text.secondary"
          sx={{ lineHeight: 1.3, maxWidth: 150, mt: 0.5 }}
        >
          {probabilityCaption}
        </SText>
      ) : null}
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
        <STagButton
          active={data?.isQuantity}
          onClick={onAddQuantity}
          text={data?.isQuantity ? 'Quantitativo' : 'Medição'}
          mt={4}
          bg={data?.isQuantity ? 'gray.500' : undefined}
        />
      )}
      {(annex11 || annex12 || hasActivity) && (
        <SActionButton
          appearance="glass"
          size="small"
          onClick={onAddActivity}
          aria-label="Enquadramento"
          title={
            selectedActivity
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
