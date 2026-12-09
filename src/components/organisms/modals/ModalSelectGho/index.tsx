import {
  ImportRiskModalHeader,
  importRiskModalSx,
} from '../ModalCopyRiskSelect/ImportRiskModalHeader';
import React, { FC, useState } from 'react';

import { Box, Checkbox } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import SFlex from 'components/atoms/SFlex';
import { STableRow } from 'components/atoms/STable';
import SText from 'components/atoms/SText';
import SModal, {
  SModalButtons,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';
import { GhoAllTable } from 'components/organisms/tables/GhoAllTable';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { IWorkspace } from 'core/interfaces/api/ICompany';
import { IGho } from 'core/interfaces/api/IGho';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';

export const initialGhoSelectState = {
  onSelect: (gho: IGho | IGho[]) => {},
  title: 'Selecione o grupo de riscos',
  companyId: '',
  multiple: false,
  selected: [] as IGho[],
  onCloseWithoutSelect: () => {},
  /** Quando definido, restringe a listagem a grupos vinculados a este estabelecimento. */
  workspaceIdFilter: undefined as string | undefined,
  /** PGR/SST de origem: usado para listar apenas homogêneos com fatores de risco ativos nesse sistema. */
  riskFactorGroupDataId: undefined as string | undefined,
  /** Importar GSE: lista só GSE técnico (type = null). */
  technicalGseOnly: false as boolean,
};

export const ModalSelectGho: FC = () => {
  const { registerModal, getModalData, findModalData } = useRegisterModal();
  const { onCloseModal, onOpenModal } = useModal();
  const { data: company } = useQueryCompany();
  const [selectData, setSelectData] = useState(initialGhoSelectState);

  const incomingEntry = getModalData(
    ModalEnum.HOMOGENEOUS_SELECT,
  ) as typeof initialGhoSelectState;
  const entryPayload = Object.keys(incomingEntry ?? {}).length
    ? incomingEntry
    : null;
  const [previousEntry, setPreviousEntry] = useState<unknown>(null);
  if (entryPayload !== previousEntry) {
    setPreviousEntry(entryPayload);
    if (entryPayload && !(entryPayload as any).passBack) {
      setSelectData({ ...initialGhoSelectState, ...entryPayload });
    }
  }

  const stackPayload = findModalData<typeof initialGhoSelectState>(
    ModalEnum.HOMOGENEOUS_SELECT,
  );
  const riskFactorGroupDataIdForList =
    stackPayload.riskFactorGroupDataId || selectData.riskFactorGroupDataId;
  const companyIdForList = stackPayload.companyId || selectData.companyId;

  const onCloseNoSelect = () => {
    selectData.onCloseWithoutSelect?.();
    onCloseModal(ModalEnum.HOMOGENEOUS_SELECT);
  };

  const handleSelect = (gho?: IGho) => {
    if (selectData.multiple && gho) {
      setSelectData((oldData) => {
        const filtered = oldData.selected.filter((w) => w.id != gho.id);

        if (filtered.length !== oldData.selected.length)
          return { ...oldData, selected: filtered };

        return { ...oldData, selected: [gho, ...oldData.selected] };
      });
      return;
    }

    onCloseModal(ModalEnum.HOMOGENEOUS_SELECT);
    selectData.onSelect(gho || selectData.selected);
  };

  const handleAddMissingData = () => {
    onOpenModal(ModalEnum.WORKSPACE_ADD);
  };

  const buttons = [{}] as IModalButton[];

  if (selectData.multiple) {
    buttons.push({
      onClick: () => {
        onCloseModal(ModalEnum.HOMOGENEOUS_SELECT);
        selectData.onSelect(selectData.selected);
      },
    });
  }

  return (
    <SModal
      {...registerModal(ModalEnum.HOMOGENEOUS_SELECT)}
      keepMounted={false}
      onClose={onCloseNoSelect}
    >
      <SModalPaper center p={8} sx={importRiskModalSx}>
        <ImportRiskModalHeader onClose={onCloseNoSelect} title=" " />

        <Box mt={8} mb={20}>
          {company.workspace && company.workspace.length > 0 ? (
            <SFlex direction="column" gap={5}>
              <SText color="text.primary" mt={-4} mr={40}>
                {selectData.title}
              </SText>
              <GhoAllTable
                companyId={companyIdForList}
                workspaceIdFilter={
                  stackPayload.workspaceIdFilter ||
                  selectData.workspaceIdFilter ||
                  undefined
                }
                technicalGseOnly={
                  !!(
                    stackPayload.technicalGseOnly || selectData.technicalGseOnly
                  )
                }
                originListQuery={
                  riskFactorGroupDataIdForList
                    ? {
                        onlyWithActiveRisks: true,
                        riskFactorGroupDataId: riskFactorGroupDataIdForList,
                      }
                    : undefined
                }
                onSelectData={handleSelect}
                selectedData={
                  selectData.selected.length > 0
                    ? selectData.selected
                    : undefined
                }
              />
            </SFlex>
          ) : (
            <>
              <SText color="text.primary" mt={-4} maxWidth="400px">
                Nenhum estabelecimento cadastrado, por favor cadastre antes de
                gerar um novo documento
              </SText>
              <SActionButton
                onClick={handleAddMissingData}
                appearance="brand-heavy"
                sx={{ mt: 5 }}
              >
                Cadastrar Estabelecimento
              </SActionButton>
            </>
          )}
        </Box>
        <SModalButtons onClose={onCloseNoSelect} buttons={buttons} />
      </SModalPaper>
    </SModal>
  );
};
