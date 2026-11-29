import React, { FC, useState } from 'react';

import { Typography } from '@mui/material';
import { SInput } from 'components/atoms/SInput';

import SText from '../../../components/atoms/SText';
import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from '../../../components/molecules/SModal';
import { IModalButton } from '../../../components/molecules/SModal/components/SModalButtons/types';
import { useAppDispatch } from '../../../core/hooks/useAppDispatch';
import { useAppSelector } from '../../../core/hooks/useAppSelector';
import { useGlobalModal } from '../../../core/hooks/useGlobalModal';
import {
  selectModalData,
  selectModalGlobal,
  setModalAction,
  setModalGlobal,
} from '../../../store/reducers/modal/modalSlice';

const DefaultModal: FC = () => {
  const dispatch = useAppDispatch();
  const modalData = useAppSelector(selectModalData);
  const globalModal = useAppSelector(selectModalGlobal);
  const { onCloseGlobalModal } = useGlobalModal();
  const [inputConfirmText, setInputConfirmText] = useState('');
  const requiredConfirmWord = modalData.inputConfirmWord || 'deletar';

  const onConfirm = () => {
    dispatch(setModalAction(true));
    onCloseGlobalModal();
    setInputConfirmText('');
  };

  const buttons = [
    {
      text: modalData.confirmText,
      onClick: onConfirm,
      variant: 'contained',
      disabled: modalData.inputConfirm
        ? !(inputConfirmText == requiredConfirmWord)
        : false,
    } as IModalButton,
  ];

  if (modalData.confirmCancel)
    buttons.push({
      text: modalData.confirmCancel,
      variant: 'outlined',
    } as IModalButton);

  return (
    <SModal open={globalModal} onClose={() => dispatch(setModalGlobal(false))}>
      <SModalPaper
        center
        sx={{
          borderRadius: '24px',
          width: 'min(520px, calc(100vw - 32px))',
          boxSizing: 'border-box',
          border: '1px solid',
          borderColor: 'divider',
          '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
          '& .MuiOutlinedInput-root': { borderRadius: '20px' },
        }}
      >
        <SModalHeader
          sx={{
            '& > div:first-of-type > div:first-of-type': {
              borderRadius: '999px',
            },
          }}
          tag={modalData.tag || 'none'}
          onClose={onCloseGlobalModal}
          title={modalData.title}
        />
        <SText color="text.primary" maxWidth="450px" whiteSpace="pre-line">
          {modalData.text}
        </SText>

        {modalData.inputConfirm && (
          <>
            <Typography fontSize={14} color={'grey.500'} mb={5} mt={10}>
              Escreva <b>{requiredConfirmWord}</b> para continuar
            </Typography>
            <SInput
              value={inputConfirmText}
              onChange={(e) => setInputConfirmText(e.target.value)}
              fullWidth
              placeholder={requiredConfirmWord}
            />
          </>
        )}
        <SModalButtons
          flexWrap="wrap"
          onClose={onCloseGlobalModal}
          buttons={buttons.reverse()}
        />
      </SModalPaper>
    </SModal>
  );
};

export default DefaultModal;
