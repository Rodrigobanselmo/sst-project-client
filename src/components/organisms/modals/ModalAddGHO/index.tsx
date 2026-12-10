/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

import SModal, {
  SModalButtons,
  SModalHeader,
  SModalPaper,
} from 'components/molecules/SModal';
import { IModalButton } from 'components/molecules/SModal/components/SModalButtons/types';

import SDeleteIcon from 'assets/icons/SDeleteIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { useAppSelector } from 'core/hooks/useAppSelector';
import { selectCurrentModal } from 'store/reducers/modal/modalSlice';

import { ModalAutomateSubOffice } from '../ModalAutomateSubOffice';
import { ModalSelectHierarchy } from '../ModalSelectHierarchy';
import { GhoFormContent } from './components/GhoFormContent';
import { GhoEditorProvider, useGhoEditor } from './context/GhoEditorContext';

export {
  GhoEditorProvider,
  useGhoEditor,
  useGhoEditorOptional,
} from './context/GhoEditorContext';
export { GhoPageEditor } from './components/GhoPageEditor';
export { GhoGseTabContent } from './components/GhoGseTabContent';

/** Modal tradicional (organograma, grupos-homogênios, risk tool, etc.). */
export const ModalAddGhoView = () => {
  const {
    registerModal,
    onCloseUnsaved,
    onSubmit,
    loading,
    ghoData,
    setGhoData,
    control,
    handleSubmit,
    onRemove,
    onAddHierarchy,
    hierarchies,
    ghoQuery,
    setValue,
    loadingQuery,
    createWorkspaceError,
    clearCreateWorkspaceError,
  } = useGhoEditor();

  const modalProps = registerModal(ModalEnum.GHO_ADD);
  const currentModal = useAppSelector(selectCurrentModal);
  const topModal = currentModal[currentModal.length - 1];
  const ghoEntry = [...currentModal]
    .reverse()
    .find((modal) => modal.name === ModalEnum.GHO_ADD);
  const payloadLayout = ghoEntry?.data?.layout as string | undefined;

  // O overlay só existe para o editor modal no topo da pilha.
  // Editor de página e sessão encoberta por outro modal não podem aparecer
  // como "Adicionar GSE" ao trocar de etapa.
  if (!modalProps.open || topModal?.name !== ModalEnum.GHO_ADD) return null;
  if (payloadLayout === 'page' || ghoData.layout === 'page') return null;

  const formContentProps = {
    layout: ghoData.layout,
    ghoData,
    ghoQuery,
    setGhoData,
    control,
    setValue,
    handleSubmit,
    onSubmit,
    onCloseUnsaved,
    onRemove,
    onAddHierarchy,
    hierarchies: hierarchies as any,
    loadingQuery,
    loading,
    createWorkspaceError,
    onWorkspaceEdited: clearCreateWorkspaceError,
  };

  const buttons = [
    {},
    {
      text: ghoData.id ? 'Salvar' : 'Criar',
      variant: 'contained',
      type: 'submit',
      onClick: () => setGhoData({ ...ghoData }),
    },
  ] as IModalButton[];

  return (
    <SModal {...modalProps} keepMounted={false} onClose={onCloseUnsaved}>
      <SModalPaper
        p={8}
        component="form"
        onSubmit={(handleSubmit as any)(onSubmit)}
        sx={{ width: 1000, maxWidth: '95vw' }}
      >
        <SModalHeader
          tag={ghoData.id ? 'edit' : 'add'}
          tagSx={{ borderRadius: '999px' }}
          onClose={onCloseUnsaved}
          title={ghoData.id ? 'Editar GSE' : 'Grupo similar de exposição'}
          secondIcon={ghoData?.id ? SDeleteIcon : undefined}
          secondIconClick={onRemove}
        />

        <GhoFormContent {...formContentProps} />

        <SModalButtons
          loading={loading}
          onClose={onCloseUnsaved}
          buttons={buttons}
        />
      </SModalPaper>
    </SModal>
  );
};

/** Compat: monta provider + view (páginas que usam só `<ModalAddGho />`). */
export const ModalAddGho = () => (
  <GhoEditorProvider>
    <ModalAddGhoView />
  </GhoEditorProvider>
);

type StackModalAddGhoProps = {
  /** Evita duplicar `ModalSelectHierarchy` quando a página já o monta (ex.: `/novo/sst`). */
  includeHierarchySelect?: boolean;
  /** Provider já existe no ancestral (ex.: bloco SST em `/novo/sst`). */
  embedInParentProvider?: boolean;
};

export const StackModalAddGho = ({
  includeHierarchySelect = true,
  embedInParentProvider = false,
}: StackModalAddGhoProps = {}) => {
  const stack = (
    <>
      <ModalAddGhoView />
      {includeHierarchySelect && <ModalSelectHierarchy />}
      <ModalAutomateSubOffice />
    </>
  );

  if (embedInParentProvider) return stack;

  return <GhoEditorProvider>{stack}</GhoEditorProvider>;
};
