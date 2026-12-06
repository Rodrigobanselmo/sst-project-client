import {
  documentVersionModalSx,
  documentVersionTagSx,
} from '../constants/modal-presentation';
/* eslint-disable @typescript-eslint/no-explicit-any */

import SModal, { SModalHeader, SModalPaper } from 'components/molecules/SModal';
import { Wizard } from 'components/organisms/main/Wizard';

import { documentDataSchema } from 'core/utils/schemas/docuementData.schema';

import { documentVersionWizardDefaultValues } from '../constants/wizard-defaults';
import { MainModalStep } from '../components/1-main';
import { usePERICULOSIDADEHandleModal } from '../hooks/usePERICULOSIDADEHandleActions';

export const ModalAddDocPERICULOSIDADEVersion = () => {
  const props = usePERICULOSIDADEHandleModal();

  return (
    <SModal
      {...props.registerModal(props.modalName)}
      keepMounted={false}
      onClose={props.onCloseUnsaved}
    >
      <SModalPaper
        sx={documentVersionModalSx}
        width={['100%', '100%', '100%', 900]}
        p={8}
        center
      >
        <SModalHeader
          tag={'version'}
          tagSx={documentVersionTagSx}
          onClose={props.onCloseUnsaved}
          title={`Documento Periculosidade - ${props?.data?.workspaceName}${
            props?.data?.regenerateVersionId ? ' - Editar revisão' : ''
          }`}
        />
        <Wizard
          schemas={[documentDataSchema]}
          defaultValues={documentVersionWizardDefaultValues}
        >
          <MainModalStep {...props.props} />
        </Wizard>
      </SModalPaper>
    </SModal>
  );
};
