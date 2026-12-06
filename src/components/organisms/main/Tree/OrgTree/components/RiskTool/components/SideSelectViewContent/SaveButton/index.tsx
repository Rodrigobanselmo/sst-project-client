/* eslint-disable quotes */
import React, { FC } from 'react';

import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { selectRiskDataSave } from 'store/reducers/hierarchy/riskAddSlice';

import { useAppSelector } from 'core/hooks/useAppSelector';
import { usePreventAction } from 'core/hooks/usePreventAction';

export const SaveButton: FC = () => {
  const saveState = useAppSelector(selectRiskDataSave);
  const { preventDelete } = usePreventAction();
  const save = () => {
    document.getElementById('save-button-gho-select')?.click();
  };

  const onDelete = () => {
    preventDelete(
      () => document.getElementById('delete-button-gho-select')?.click(),
      "Ao clicar no botão 'Deletar', você excluirá todos os dados referentes aos risco selecionados para os grupos homogênios ativos. Deseja continuar?",
      { inputConfirm: true },
    );
  };

  return (
    <>
      <SActionButton
        onClick={onDelete}
        style={{ height: '30px' }}
        loading={saveState.isSaving}
      >
        Limpar dados
      </SActionButton>
      <SActionButton
        onClick={save}
        appearance="brand-heavy"
        size="small"
        loading={saveState.isSaving}
      >
        Adicionar
      </SActionButton>
    </>
  );
};
