import React from 'react';

import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

import { ModalEnum } from 'core/enums/modal.enums';
import { useDuplicateRiskFactor } from 'core/hooks/useDuplicateRiskFactor';

import { ModalAddGenerateSource } from '../ModalAddGenerateSource';
import { ModalAddRecMed } from '../ModalAddRecMed';
import { RiskEditorFields } from './components/RiskEditorFields/RiskEditorFields';
import { riskEditorSurfaceSx } from './components/RiskEditorFields/risk-editor.styles';
import { useAddRisk } from './hooks/useAddRisk';

export const ModalAddRisk = () => {
  const props = useAddRisk({ listenRiskAddSession: true });
  const { requestLocalCompanyCopy, canDuplicateRiskFactor } =
    useDuplicateRiskFactor();

  const {
    registerModal,
    onCloseUnsaved,
    onSubmit,
    onInvalidSubmit,
    loading,
    riskData,
    setRiskData,
    handleSubmit,
    isCatalogReadOnly,
  } = props;

  const isDuplicateDraft = Boolean(riskData?.isDuplicateDraft);

  const buttons = [
    {},
    {
      text: riskData?.id ? 'Salvar' : 'Criar',
      variant: 'contained',
      type: 'submit',
      disabled: isCatalogReadOnly,
      onClick: () => setRiskData({ ...riskData, hasSubmit: true }),
    },
  ] as IModalButton[];

  return (
    <SModal
      {...registerModal(ModalEnum.RISK_ADD)}
      keepMounted={false}
      onClose={onCloseUnsaved}
    >
      <SModalPaper
        center
        sx={riskEditorSurfaceSx}
        p={8}
        component="form"
        onSubmit={(handleSubmit as any)(onSubmit, onInvalidSubmit)}
      >
        <SModalHeader
          tag={riskData?.id ? 'edit' : 'add'}
          tagSx={{ borderRadius: '999px' }}
          onClose={onCloseUnsaved}
          title={
            isDuplicateDraft ? 'Duplicar fator de risco' : 'Fator de risco'
          }
        />
        <RiskEditorFields
          {...props}
          canCopyToCompany={canDuplicateRiskFactor}
          onCopyToCompany={() => {
            if (!riskData?.id) return;
            requestLocalCompanyCopy(riskData as any);
          }}
        />

        <SModalButtons
          loading={loading}
          onClose={onCloseUnsaved}
          buttons={buttons}
        />
      </SModalPaper>
    </SModal>
  );
};
export const StackModalAddRisk = () => {
  return (
    <>
      <ModalAddRisk />
      <ModalAddGenerateSource />
      <ModalAddRecMed />
    </>
  );
};
