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
      {isBenzeneRisk(data.risk) ? (
        <BenzeneActivityWizard {...props} />
      ) : isAnnex13ActivityRisk(data.risk) ? (
        <Annex13ActivityWizard {...props} />
      ) : isBiologicalActivityRisk(data.risk) ? (
        <BiologicalActivityWizard {...props} />
      ) : isElectricalPericulosidadeRisk(data.risk) ? (
        <ElectricityActivityWizard {...props} />
      ) : (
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
