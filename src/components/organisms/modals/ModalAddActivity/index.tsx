import { isPhysicalQuantitativeNr15Risk, requestsNr15Editor } from 'core/utils/nr15-editor-scope';
import { Nr15QuantitativeWizard } from './components/Nr15QuantitativeWizard';
import {isAnnex8Risk} from 'core/utils/annex8-assessment';
import {Annex8ActivityWizard} from './components/Annex8ActivityWizard';
import {isNr15ActivityRisk} from 'core/utils/nr15-activity-review';
import {Nr15ActivityWizard} from './components/Nr15ActivityWizard';
import {isRadiationReviewRisk} from 'core/utils/radiation-review';
import {isAnnex6Risk} from 'core/utils/annex6-review';
import {isAnnex5Risk} from 'core/utils/annex5-review';
import {isAnnex3Risk} from 'core/utils/annex3-review';
import {isAnnex2Risk} from 'core/utils/annex2-review';
import {Annex1ActivityWizard} from './components/Annex1ActivityWizard';
import {isAnnex1Risk} from 'core/utils/annex1-review';
import { ElectricityActivityWizard } from './components/ElectricityActivityWizard';
import { isElectricalPericulosidadeRisk } from 'core/utils/electricity-conditions';
import { isBenzeneRisk } from 'core/utils/benzene-assessment';
import { isAnnex13ActivityRisk } from './components/annex13-wizard-flow';
import { Annex13ActivityWizard } from './components/Annex13ActivityWizard';
import { BiologicalActivityWizard } from './components/BiologicalActivityWizard';
import { isBiologicalActivityRisk } from './components/biological-wizard-flow';
import { BenzeneActivityWizard } from './components/BenzeneActivityWizard';
import { Alert } from '@mui/material';
/* eslint-disable @typescript-eslint/no-empty-function */
/* eslint-disable @typescript-eslint/no-explicit-any */

import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

import { ActivityForm } from './components/ActivityForm';
import { useModalAddActivity } from './hooks/useModalAddActivity';

export const ModalAddActivity = () => {
  const props = useModalAddActivity();
  const {
    onSubmit,
    registerModal,
    handleSubmit,
    onCloseUnsaved,
    loading,
    modalName,
    data,
  } = props;

  const buttons = [
    {},
    {
      text: 'Salvar',
      variant: 'contained',
      type: 'submit',
      disabled:
        !props.isDirty ||
        !props.radiationDateValid ||
        !props.motorcycleDateValid ||
        !props.trafficAgentDateValid,
      onClick: () => {},
    },
  ] as IModalButton[];

  return (
    <SModal
      {...registerModal(modalName)}
      keepMounted={false}
      onClose={onCloseUnsaved}
    >
      {requestsNr15Editor(data) && isPhysicalQuantitativeNr15Risk(data.risk) ? (<Nr15QuantitativeWizard {...props} />) : isAnnex8Risk(data.risk) ? (<Annex8ActivityWizard {...props}/>) : isBenzeneRisk(data.risk) ? (
        <BenzeneActivityWizard {...props} />
      ) : isAnnex13ActivityRisk(data.risk) ? (
        <Annex13ActivityWizard {...props} />
      ) : isBiologicalActivityRisk(data.risk) ? (
        <BiologicalActivityWizard {...props} />
      ) : (isAnnex1Risk(data.risk) || isAnnex2Risk(data.risk) || isAnnex3Risk(data.risk) || isAnnex5Risk(data.risk) || isAnnex6Risk(data.risk) || isRadiationReviewRisk(data.risk)) ? (
        <Annex1ActivityWizard {...props} />
      ) : isElectricalPericulosidadeRisk(data.risk) ? (
        <ElectricityActivityWizard {...props} />
      ) : isNr15ActivityRisk(data.risk) ? (isPhysicalQuantitativeNr15Risk(data.risk) ? <Nr15QuantitativeWizard {...props} /> : <Nr15ActivityWizard {...props}/>) : (
        <SModalPaper
          p={8}
          center
          component="form"
          sx={{
            width: 'min(960px, calc(100vw - 24px))',
            maxWidth: 'calc(100vw - 24px)',
            borderRadius: '24px',
          }}
          onSubmit={(handleSubmit as any)(onSubmit)}
        >
          <SModalHeader
            tag={'add'}
            tagSx={{ borderRadius: '999px' }}
            onClose={onCloseUnsaved}
            title={'Adicionar atividade'}
          />

          {props.submitError && (
            <Alert severity="error" sx={{ mt: 6 }}>
              {props.submitError}
            </Alert>
          )}
          <ActivityForm {...props} />

          <SModalButtons
            loading={loading}
            onClose={onCloseUnsaved}
            buttons={buttons}
          />
        </SModalPaper>
      )}
    </SModal>
  );
};
