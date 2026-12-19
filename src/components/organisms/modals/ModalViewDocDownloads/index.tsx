/* eslint-disable @typescript-eslint/no-empty-function */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

import { ModalContentDoc } from './components/ModalContent';
import { useModalViewDocDownload } from './hooks/useModalViewDocDownload';

export const ModalViewDocDownload = () => {
  const props = useModalViewDocDownload();
  const { registerModal, onClose, modalName } = props;

  const buttons = [{}] as IModalButton[];

  return (
    <>
      <SModal
        {...registerModal(modalName)}
        keepMounted={false}
        onClose={onClose}
      >
        <SModalPaper p={8} center sx={{
          borderRadius: '24px',
          width: 'min(560px, calc(100vw - 32px))',
          minWidth: 'min(560px, calc(100vw - 32px))',
          maxWidth: 'min(560px, calc(100vw - 32px))',
          maxHeight: 'calc(100dvh - 32px)',
          my: '16px',
          '& .MuiOutlinedInput-root, & .MuiOutlinedInput-notchedOutline': { borderRadius: '999px' },
          '& button': { borderRadius: '999px' },
        }}>
          <SModalHeader
            tag={'edit'}
            sx={{
              '& > div:first-of-type': { flexWrap: 'wrap', rowGap: 3, minWidth: 0 },
              '& > div:first-of-type > div:first-of-type': { borderRadius: '999px', py: 1, flexShrink: 0 },
            }}
            onClose={onClose}
            title={'Baixar Arquivos'}
          />

          <ModalContentDoc {...props} />

          <SModalButtons onClose={onClose} buttons={buttons} />
        </SModalPaper>
      </SModal>
    </>
  );
};
