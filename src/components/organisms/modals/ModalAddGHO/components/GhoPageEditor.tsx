/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { CharacterizationRecordNavigation } from 'components/organisms/main/CompanyFlow/CharacterizationRecordNavigation';
import { useRouter } from 'next/router';
import { useModal } from 'core/hooks/useModal';
import { initialAddGhoState } from '../hooks/useAddGho';

import { Box } from '@mui/material';

import { ModalEnum } from 'core/enums/modal.enums';

import { useGhoEditor } from '../context/GhoEditorContext';
import { GhoFormContent } from './GhoFormContent';

/** Edição/criação de GSE inline na área principal (sem overlay full screen). */
export const GhoPageEditor = () => {
  const ghoProps = useGhoEditor();
  const router = useRouter();
  const { onOpenOrReplaceModal } = useModal();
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
    setSaveIntent,
    isDirty,
    createWorkspaceError,
    clearCreateWorkspaceError,
  } = ghoProps;

  const isOpen = registerModal(ModalEnum.GHO_ADD).open;
  if (!isOpen || ghoData.layout !== 'page') return null;

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
      }}
    >
      {ghoData.id && (
        <CharacterizationRecordNavigation
          kind="gse"
          companyId={String(router.query.companyId || '')}
          workspaceId={String(
            router.query.tabWorkspaceId || router.query.workspaceId || '',
          )}
          value={{ id: ghoData.id, name: ghoData.name || ghoQuery?.name || '' }}
          disabled={loading || loadingQuery}
          onBack={onCloseUnsaved}
          onSelect={(id) =>
            ghoProps.navigateUnsaved(() => {
              setSaveIntent('exit');
              onOpenOrReplaceModal(ModalEnum.GHO_ADD, {
                ...initialAddGhoState,
                id,
                companyId: String(router.query.companyId || ''),
                layout: 'page',
              });
            })
          }
        />
      )}
      <GhoFormContent
        key={ghoData.id || 'new'}
        layout="page"
        ghoData={ghoData}
        ghoQuery={ghoQuery}
        setGhoData={setGhoData}
        control={control}
        setValue={setValue}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        onCloseUnsaved={onCloseUnsaved}
        onRemove={onRemove}
        onAddHierarchy={onAddHierarchy}
        hierarchies={hierarchies as any}
        loadingQuery={loadingQuery}
        loading={loading}
        isDirty={isDirty}
        setSaveIntent={setSaveIntent}
        createWorkspaceError={createWorkspaceError}
        onWorkspaceEdited={clearCreateWorkspaceError}
      />
    </Box>
  );
};
