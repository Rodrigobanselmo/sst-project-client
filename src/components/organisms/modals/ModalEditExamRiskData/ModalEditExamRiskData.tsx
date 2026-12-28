import { roundedModalSurfaceSx } from 'components/molecules/SModal/rounded-modal.styles';
import React from 'react';

import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

import { ModalEnum } from 'core/enums/modal.enums';

import { ModalExamStep } from './components/ModalExamStep/ModalExamStep';
import { useEditExams } from './hooks/useEditExams';

export const ModalEditExamRiskData = () => {
  const props = useEditExams();
  const {
    onSubmit,
    registerModal,
    handleSubmit,
    onCloseUnsaved,
    loading,
    isEdit,
  } = props;

  const buttons = [
    {},
    {
      text: isEdit ? 'Salvar' : 'Adicionar',
      variant: 'contained',
      type: 'submit',
      onClick: () => {},
    },
  ] as IModalButton[];

  return (
    <SModal
      {...registerModal(ModalEnum.EXAM_RISK_DATA)}
      keepMounted={false}
      onClose={onCloseUnsaved}
    >
      <SModalPaper
        sx={{
          ...roundedModalSurfaceSx,
          width: 'min(840px, calc(100vw - 32px))',
          maxHeight: 'calc(100dvh - 32px)',
          overflowY: 'auto',
          color: 'text.main',
          '& .MuiInputBase-root': { borderRadius: '999px', color: 'text.main' },
          '& .MuiInputLabel-root, & .MuiFormLabel-root, & .MuiFormControlLabel-label':
            { color: 'text.main' },
          '& [data-field-label], & .MuiTypography-root[id$="-label"]': {
            color: 'text.main',
          },
          '& .MuiSelect-select': {
            borderRadius: '999px',
            color: 'text.main',
            backgroundColor: 'background.paper',
          },
          '& .MuiSelect-select span': { color: 'text.main' },
          '& .MuiInputBase-root input.MuiSelect-nativeInput': {
            opacity: 0,
            borderRadius: 'inherit',
          },
          '& fieldset': { borderRadius: 'inherit' },
          '& .MuiInputBase-input::placeholder': {
            color: 'text.secondary',
            opacity: 1,
          },
        }}
        p={8}
        center
        component="form"
        onSubmit={(handleSubmit as any)(onSubmit)}
      >
        <SModalHeader
          tag={isEdit ? 'edit' : 'add'}
          tagSx={{ borderRadius: '999px' }}
          onClose={onCloseUnsaved}
          title={isEdit ? 'Editar exame' : 'Adicionar exame'}
        />

        <ModalExamStep {...props} />

        <SModalButtons
          loading={loading}
          onClose={onCloseUnsaved}
          buttons={buttons}
        />
      </SModalPaper>
    </SModal>
  );
};
