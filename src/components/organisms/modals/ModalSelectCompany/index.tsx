import { userModalSx } from '../ModalAddUsers/userModal.styles';
import { teamSurfaceSx } from 'components/organisms/tables/UsersTable/team-presentation.styles';
import React, { FC, useEffect, useState } from 'react';

import { Box } from '@mui/material';
import SText from 'components/atoms/SText';
import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { CompaniesTable } from 'components/organisms/tables/CompaniesTable';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { ICompany } from 'core/interfaces/api/ICompany';
import {
  IQueryCompanies,
  IQueryCompaniesTypes,
} from 'core/services/hooks/queries/useQueryCompanies';

export const initialCompanySelectState = {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onSelect: (company: ICompany | ICompany[]) => {},
  title: 'Selecione a empresa',
  multiple: false,
  userManagement: false,
  selected: [] as ICompany[],
  query: {} as IQueryCompanies,
  onCloseWithoutSelect: () => {},
  type: '' as IQueryCompaniesTypes,
};

const modalName = ModalEnum.COMPANY_SELECT;

export const ModalSelectCompany: FC = () => {
  const { registerModal, getModalData } = useRegisterModal();
  const { onCloseModal } = useModal();
  const [selectData, setSelectData] = useState(initialCompanySelectState);

  useEffect(() => {
    const initialData = getModalData(
      modalName,
    ) as typeof initialCompanySelectState;

    // eslint-disable-next-line prettier/prettier
    if (
      initialData &&
      Object.keys(initialData)?.length &&
      !(initialData as any).passBack
    ) {
      setSelectData((oldData) => {
        const newData = {
          ...oldData,
          ...initialData,
        };

        return newData;
      });
    }
  }, [getModalData]);

  const onCloseNoSelect = () => {
    setSelectData(initialCompanySelectState);
    selectData.onCloseWithoutSelect?.();
    onCloseModal(modalName);
  };

  const handleSelect = (company?: ICompany) => {
    if (selectData.multiple && company) {
      setSelectData((oldData) => {
        const filtered = oldData.selected.filter((w) => w.id != company.id);

        if (filtered.length !== oldData.selected.length)
          return { ...oldData, selected: filtered };

        return { ...oldData, selected: [company, ...oldData.selected] };
      });
      return;
    }
    onCloseModal(modalName);
    setSelectData(initialCompanySelectState);
    selectData.onSelect(company || selectData.selected);
  };

  const buttons = [{}] as IModalButton[];

  if (selectData.multiple) {
    buttons.push({
      onClick: () => {
        setSelectData(initialCompanySelectState);
        onCloseModal(modalName);
        selectData.onSelect(selectData.selected);
      },
    });
  }

  return (
    <SModal
      {...registerModal(modalName)}
      keepMounted={false}
      onClose={onCloseNoSelect}
      sx={{ zIndex: 5000 }}
    >
      <SModalPaper
        sx={
          selectData.userManagement
            ? {
                ...teamSurfaceSx,
                ...userModalSx,
                width: 'min(1100px, calc(100vw - 32px))',
                minWidth: '0 !important',
              }
            : { minWidth: ['95%', '95%', 1000] }
        }
        center
        p={8}
      >
        <SModalHeader
          tag={'select'}
          tagSx={{ borderRadius: '999px' }}
          onClose={onCloseNoSelect}
          title={selectData.title}
          // title={' '}
        />

        {/* <SText>{selectData.title}</SText> */}
        <Box
          minWidth={selectData.userManagement ? 0 : ['100%', 600, 800]}
          mt={8}
        >
          <CompaniesTable
            userManagementPresentation={selectData.userManagement}
            {...(selectData.multiple
              ? { selectedData: selectData.selected }
              : {})}
            query={selectData.query}
            onSelectData={handleSelect}
            rowsPerPage={6}
            type={selectData.type}
          />
        </Box>
        <SModalButtons onClose={onCloseNoSelect} buttons={buttons} />
      </SModalPaper>
    </SModal>
  );
};
