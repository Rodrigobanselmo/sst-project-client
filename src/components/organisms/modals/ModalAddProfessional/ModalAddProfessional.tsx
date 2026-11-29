import React from 'react';

import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

import { ModalEnum } from 'core/enums/modal.enums';

import { ModalAddCouncil } from '../ModalAddCouncil';
import { ModalProfessionalStep } from './components/ModalProfessionalStep';
import { useEditProfessionals } from './hooks/useEditProfessionals';

export const ModalAddProfessional = () => {
  const props = useEditProfessionals();
  const {
    onSubmit,
    registerModal,
    handleSubmit,
    onCloseUnsaved,
    professionalData,
    loading,
  } = props;

  const buttons = [
    {},
    {
      text: professionalData.id ? 'Salvar' : 'Cadastrar',
      variant: 'contained',
      type: 'submit',
      onClick: () => {},
    },
  ] as IModalButton[];

  return (
    <>
      <SModal
        {...registerModal(ModalEnum.PROFESSIONALS_ADD)}
        keepMounted={false}
        onClose={onCloseUnsaved}
      >
        <SModalPaper
          p={8}
          sx={{
            width: 'min(960px, calc(100vw - 32px))',
            boxSizing: 'border-box',
            borderRadius: '24px',
            color: 'text.primary',
            '& .MuiFormControlLabel-label': { color: 'text.primary' },
            '& .MuiOutlinedInput-root': { borderRadius: '20px' },
            '& .MuiButton-root': {
              borderRadius: '999px',
              textTransform: 'none',
            },
            '& .MuiAlert-root': { borderRadius: '16px' },
            '& .MuiInputBase-root .MuiInputBase-input.Mui-disabled, & .MuiInputBase-root.Mui-disabled .MuiSelect-select':
              {
                WebkitTextFillColor: (theme) =>
                  `${theme.palette.text.secondary} !important`,
                color: 'text.secondary',
                opacity: 1,
              },
            '@media (max-width: 600px)': {
              '& .MuiFormControl-root': {
                minWidth: '0 !important',
                width: '100%',
              },
            },
          }}
          center
          component="form"
          onSubmit={(handleSubmit as any)(onSubmit)}
        >
          <SModalHeader
            sx={{
              '& > div:first-of-type > div:first-of-type': {
                borderRadius: '999px',
              },
            }}
            tag={professionalData.id ? 'edit' : 'add'}
            onClose={onCloseUnsaved}
            title={'Profissional'}
          />

          <ModalProfessionalStep {...props} />

          <SModalButtons
            loading={loading}
            onClose={onCloseUnsaved}
            buttons={buttons}
          />
        </SModalPaper>
      </SModal>
      <ModalAddCouncil />
    </>
  );
};
