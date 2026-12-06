import { documentVersionModalSx } from '../../../constants/modal-presentation';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';

import { SButton } from 'components/atoms/SButton';

import { SelectGroup } from '../../last-version/SelectGroup';
import { DocumentFilterSelection } from '../../last-version/document-filter.types';

type DocumentFiltersModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: (selection: DocumentFilterSelection) => void;
  companyId: string;
  workspaceId: string;
  selection: DocumentFilterSelection;
};

export const DocumentFiltersModal = ({
  open,
  onClose,
  onConfirm,
  companyId,
  workspaceId,
  selection,
}: DocumentFiltersModalProps) => {
  const [draft, setDraft] = useState<DocumentFilterSelection>(selection);

  useEffect(() => {
    if (open) {
      setDraft(selection);
    }
  }, [open, selection]);

  const handleConfirm = () => {
    onConfirm(draft);
    onClose();
  };

  return (
    <Dialog
      PaperProps={{ sx: documentVersionModalSx }}
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>Selecionar filtros</DialogTitle>
      <DialogContent>
        <SelectGroup
          companyId={companyId}
          workspaceId={workspaceId}
          selecteds={draft.selecteds}
          onSelectedsChange={(selecteds) =>
            setDraft((current) => ({ ...current, selecteds }))
          }
          viewDataType={draft.viewDataType}
          onViewDataTypeChange={(viewDataType) =>
            setDraft((current) => ({ ...current, viewDataType }))
          }
        />
      </DialogContent>
      <SModalButtons sx={{ px: 8, pb: 6, gap: 4 }} mt={4}>
        <SActionButton onClick={onClose}>Fechar</SActionButton>
        <SActionButton appearance="brand-heavy" onClick={handleConfirm}>
          Confirmar
        </SActionButton>
      </SModalButtons>
    </Dialog>
  );
};
