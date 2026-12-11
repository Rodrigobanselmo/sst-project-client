import { userModalSx } from '../ModalAddUsers/userModal.styles';
import React, { FC, useEffect, useState } from 'react';

import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { ReportAccordion } from 'components/organisms/accordions/ReportAccordion/ReportAccordion';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useRegisterModal } from 'core/hooks/useRegisterModal';

export const initialReportSelectState = {
  title: 'Relatórios',
  onSelect: (d: any) => {},
  onCloseWithoutSelect: () => {},
};

export const ModalReportSelect: FC = () => {
  const { registerModal, getModalData } = useRegisterModal();
  const { onCloseModal } = useModal();
  const [data, setData] = useState(initialReportSelectState);

  useEffect(() => {
    const initialData = getModalData(
      ModalEnum.REPORT_SELECT,
    ) as typeof initialReportSelectState;

    if (
      initialData &&
      Object.keys(initialData)?.length &&
      !(initialData as any).passBack
    ) {
      setData((oldData) => {
        const newData = {
          ...oldData,
          ...initialData,
        };

        return newData;
      });
    }
  }, [getModalData]);

  const onClose = () => {
    onCloseModal(ModalEnum.REPORT_SELECT);
    setData(initialReportSelectState);
  };

  const onCloseNoSelect = () => {
    data.onCloseWithoutSelect?.();
    onClose();
  };

  const buttons = [
    {
      variant: 'outlined',
      text: 'Fechar',
      onClick: () => onCloseNoSelect(),
    },
  ] as IModalButton[];

  return (
    <SModal
      {...registerModal(ModalEnum.REPORT_SELECT)}
      keepMounted={false}
      onClose={onCloseNoSelect}
    >
      <SModalPaper
        sx={{
          ...userModalSx,
          maxHeight: '90dvh',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: ['100%', '100%', 720],
        }}
        center
        p={8}
      >
        <SModalHeader onClose={onCloseNoSelect} title={data.title || ' '} />

        <ReportAccordion />

        <SModalButtons onClose={onCloseNoSelect} buttons={buttons} />
      </SModalPaper>
    </SModal>
  );
};
