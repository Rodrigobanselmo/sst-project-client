import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { useStore } from 'react-redux';

import { Box, Chip, Typography } from '@mui/material';
import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import {
  setHierarchySearch,
  setModalIds,
} from 'store/reducers/hierarchy/hierarchySlice';

import { HierarchyEnum } from 'core/enums/hierarchy.enum';
import { ModalEnum } from 'core/enums/modal.enums';
import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { IListHierarchyQuery } from 'core/hooks/useListHierarchyQuery';
import { useModal } from 'core/hooks/useModal';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { IHierarchyChildren } from 'core/interfaces/api/IHierarchy';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { useQueryHierarchies } from 'core/services/hooks/queries/useQueryHierarchies';

import { EmptyHierarchyData } from '../empty/EmptyHierarchyData';
import { EmptyWorkspaceData } from '../empty/EmptyWorkspaceData';
import { ModalSelectHierarchyData } from './SelectData';

export const initialHierarchySelectState = {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onSelect: (hierarchies: IHierarchyChildren[], onClose?: () => void) => {},
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onSingleSelect: (hierarchy: IListHierarchyQuery) => {},
  onCloseWithoutSelect: () => {},
  hierarchiesIds: [] as string[],
  allHierarchiesIds: [] as string[],
  workspaceId: '' as string,
  workspaceIdsFilter: [] as string[],
  singleSelect: false,
  addSubOffice: false,
  lockWorkspace: true,
  selectByGHO: false,
  keepOpen: false,
  selectionHierarchy: Object.values(HierarchyEnum),
  title: '' as string,
  gseCargoSelect: false,
  /** False enquanto o GET do GSE aberto ainda não hidratou os vínculos. */
  gseCargoHydrated: false,
  gseCargoGseId: '' as string,
  /** Força abertura sempre no filtro Cargo (ex.: Elemento Caracterizável). */
  forceCargoFilter: false,
  /** Aplica metadados visuais de Setor (sem Estabelecimento) no modo de Elemento Caracterizável. */
  characterizationCargoSelect: false,
  /** Elemento em edição; não entra na lista dos outros vínculos do cargo. */
  characterizationId: '' as string,
};

const modalName = ModalEnum.HIERARCHY_SELECT;

export const ModalSelectHierarchy: FC = () => {
  const { registerModal, getModalData } = useRegisterModal();
  const { onCloseModal } = useModal();
  const { data: company } = useQueryCompany();
  const [selectData, setSelectData] = useState(initialHierarchySelectState);
  const store = useStore<any>();
  const dispatch = useAppDispatch();

  const { data, isLoading } = useQueryHierarchies();

  useEffect(() => {
    const initialData = getModalData(
      modalName,
    ) as typeof initialHierarchySelectState;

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

        if (newData.hierarchiesIds.length > 0)
          dispatch(setModalIds(newData.hierarchiesIds));

        if (company.workspace && company.workspace[0] && !newData.workspaceId) {
          newData.workspaceId = company.workspace[0].id;
        }

        return newData;
      });
    }
  }, [getModalData, company, dispatch]);

  const onCloseNoSelect = () => {
    selectData.onCloseWithoutSelect?.();
    onCloseModal(modalName);
    dispatch(setHierarchySearch(''));
    setSelectData(initialHierarchySelectState);
  };

  const handleSelect = useCallback(() => {
    const modalSelectIds = store.getState().hierarchy
      .modalSelectIds as string[];
    const hierarchies = modalSelectIds
      .map((id) => data[id.split('//')[0]])
      .filter((i) => i);

    dispatch(setHierarchySearch(''));

    selectData.onSelect(hierarchies, () => {
      setSelectData(initialHierarchySelectState);
      onCloseModal(modalName);
    });

    if (!selectData.keepOpen) {
      setSelectData(initialHierarchySelectState);
      onCloseModal(modalName);
    }
  }, [data, dispatch, onCloseModal, selectData, store]);

  const handleSingleSelect = useCallback(
    (hierarchy: IListHierarchyQuery) => {
      onCloseModal(modalName);
      dispatch(setHierarchySearch(''));
      selectData.onSingleSelect(hierarchy);
      setSelectData(initialHierarchySelectState);
    },
    [dispatch, onCloseModal, selectData],
  );

  const hasWorkspace =
    company && company.workspace && company.workspace.length > 0;

  const hasHierarchy = data && Object.keys(data).length > 0;

  const buttons = useMemo(() => {
    if (hasWorkspace && hasHierarchy)
      return [
        {},
        {
          text: selectData.characterizationCargoSelect
            ? 'Confirmar seleção'
            : 'Selecionar Ativos',
          appearance: 'brand-heavy',
          variant: 'contained',
          onClick: () => handleSelect(),
        },
      ] as IModalButton[];
    return [{}] as IModalButton[];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [company, data, handleSelect, selectData.characterizationCargoSelect]);

  const workspaceSlected = company?.workspace?.find(
    (workspace) => workspace.id === selectData.workspaceId,
  );

  return (
    <SModal
      {...registerModal(modalName)}
      keepMounted={false}
      onClose={onCloseNoSelect}
    >
      <SModalPaper
        semiFullScreen={hasWorkspace && hasHierarchy}
        center
        p={8}
        sx={
          selectData.characterizationCargoSelect
            ? {
                borderRadius: '24px',
                color: 'text.primary',
                border: '1px solid',
                borderColor: 'divider',
              }
            : undefined
        }
      >
        <SModalHeader
          tag={selectData.characterizationCargoSelect ? 'none' : 'select'}
          onClose={onCloseNoSelect}
          title={
            selectData.characterizationCargoSelect ? (
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 4,
                  pr: 6,
                }}
              >
                <Chip
                  label="Selecionar"
                  size="small"
                  variant="outlined"
                  sx={{
                    borderRadius: '999px',
                    color: 'text.secondary',
                    borderColor: 'divider',
                  }}
                />
                <Typography
                  component="h2"
                  sx={{
                    fontSize: 18,
                    fontWeight: 600,
                    color: 'text.primary',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {selectData.title || 'Selecionar cargos'}
                </Typography>
              </Box>
            ) : (
              selectData.title || ' '
            )
          }
        />
        <Box mt={8}>
          {hasWorkspace && hasHierarchy && !isLoading && workspaceSlected && (
            <ModalSelectHierarchyData
              selectedData={selectData}
              company={company}
              initWorkspaceSelected={workspaceSlected}
              handleSingleSelect={handleSingleSelect}
              setSelectData={setSelectData}
            />
          )}
          {(!hasWorkspace || !hasHierarchy) &&
            (!hasWorkspace ? <EmptyWorkspaceData /> : <EmptyHierarchyData />)}
        </Box>
        <SModalButtons onClose={onCloseNoSelect} buttons={buttons} />
      </SModalPaper>
    </SModal>
  );
};
