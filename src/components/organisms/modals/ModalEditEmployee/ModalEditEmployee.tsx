import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  employeeModalSx,
  employeeModalHeaderSx,
} from './employee-modal.styles';
import { EmployeeExposureGroups } from '@v2/features/sst-operational/EmployeeExposureGroups';
import { HistoryView } from '@v2/features/sst-operational/HistoryView';
import { useSstAccess } from '@v2/features/sst-operational/access';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';

import { SDatePicker } from 'components/atoms/SDatePicker/SDatePicker';
import SModal, { SModalHeader, SModalPaper } from 'components/molecules/SModal';
import { Wizard } from 'components/organisms/main/Wizard';
import WizardTabs from 'components/organisms/main/Wizard/components/WizardTabs/WizardTabs';

import { employeeSchema } from 'core/utils/schemas/employee.schema';

import { ModalAddEmployeeHistoryExam } from '../ModalAddEmployeeHistoryExam/ModalAddEmployeeHistoryExam';
import { ModalAddEmployeeHistoryHier } from '../ModalAddEmployeeHistoryHier/ModalAddEmployeeHistoryHier';
import { ModalAddExamSchedule } from '../ModalAddExamSchedule/ModalAddExamSchedule';
import { ModalTransferEmployeeHierarchy } from '../ModalTransferEmployeeHierarchy/ModalTransferEmployeeHierarchy';
import { DataModalCompanyStep } from './components/1-data';
import { HierarchyHistoryStep } from './components/2-hierarchy';
import { ExamHistoryStep } from './components/3-exam';
import { useEditEmployee } from './hooks/useEditEmployee';

/**
 * @deprecated
 * This method is deprecated and has been replaced by newMethod()
 */
export const ModalEditEmployee = () => {
  const props = useEditEmployee();
  const isEdit = props.isEdit;
  const [historyOpen, setHistoryOpen] = useState(false);
  const historyAccess = useSstAccess();

  return (
    <SModal
      {...props.registerModal(props.modalName)}
      keepMounted={false}
      onClose={() => props.onCloseUnsaved()}
    >
      <SModalPaper
        overflow="hidden"
        sx={{
          ...employeeModalSx,
          width: ['95vw', 600, 1200],
          maxWidth: 1200,
          minHeight: ['100%', 550],
          display: 'flex',
          flexDirection: 'column',
        }}
        p={8}
        center
        // semiFullScreen
      >
        <SModalHeader
          sx={employeeModalHeaderSx}
          tag={props.data.id ? 'edit' : 'add'}
          onClose={props.onCloseUnsaved}
          title={'Funcionário'}
        />
        {isEdit && historyAccess.canRead && (
          <SActionButton
            appearance="glass"
            type="button"
            onClick={() => setHistoryOpen(true)}
          >
            Consultar versões do vínculo
          </SActionButton>
        )}
        {historyOpen &&
          (props.data.companyId || historyAccess.companyId) &&
          props.data.id && (
            <HistoryView
              companyId={(props.data.companyId || historyAccess.companyId)!}
              table="Employee"
              id={String(props.data.id)}
              slot="employment"
              onClose={() => setHistoryOpen(false)}
            />
          )}
        {isEdit &&
          props.data.id &&
          (props.data.companyId || historyAccess.companyId) && (
            <EmployeeExposureGroups
              companyId={(props.data.companyId || historyAccess.companyId)!}
              employeeId={Number(props.data.id)}
            />
          )}
        <Wizard
          header={
            isEdit ? (
              <WizardTabs
                height={45}
                options={[
                  { label: 'Dados Pessoais', sx: { fontSize: 12 } },
                  { label: 'Histórico de lotação', sx: { fontSize: 12 } },
                  { label: 'Histórico de Exames', sx: { fontSize: 12 } },
                ]}
              />
            ) : null
          }
          schemas={[employeeSchema]}
        >
          <DataModalCompanyStep {...props} />
          <HierarchyHistoryStep {...props} />
          <ExamHistoryStep {...props} />
          {/* <AddressModalCompanyStep {...props} />
          <FourthModalCompanyStep {...props} />
          <BankModalCompanyStep {...props} />
          <ContactModalCompanyStep {...props} /> */}
        </Wizard>
      </SModalPaper>
    </SModal>
  );
};
/**
 * @deprecated
 * This method is deprecated and has been replaced by newMethod()
 */
export const StackModalEditEmployee = () => {
  return (
    <>
      <ModalAddExamSchedule />
      <ModalEditEmployee />
      <ModalAddEmployeeHistoryHier />
      <ModalTransferEmployeeHierarchy />
      <ModalAddEmployeeHistoryExam />
    </>
  );
};
