import { Box } from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { RemoveDoubleClickButton } from 'components/organisms/documentModel/DocumentModelContent/TypeSectionItem/RemoveDoubleClickButton';
import { DocumentEditorV2HeaderControls } from 'components/organisms/documentModel/editor-v2/integration/DocumentEditorV2HeaderControls';
import { useDocumentEditorV2Session } from 'components/organisms/documentModel/editor-v2/integration/DocumentEditorV2Session';
import { resolveOfficialSaveButtonsDisabled } from 'components/organisms/documentModel/editor-v2/integration/document-editor-v2-session';
import { selectDocumentSelectItem } from 'store/reducers/document/documentSlice';

import { SDownloadIcon } from 'assets/icons/SDownloadIcon';
import { SSaveIcon } from 'assets/icons/SSaveIcon';
import { documentModelDestructiveButtonSx } from 'components/organisms/tables/DocumentModelTable/document-model-presentation-theme';

import { useAppSelector } from 'core/hooks/useAppSelector';

import { IUseViewDocumentModel } from '../../hooks/useViewDocumentModel';

export const TopButtons = ({
  onSubmit,
  onSubmitAndExit,
  downlandLoading,
  onDownloadPreview,
  saveLoading,
  saveAndExitLoading,
  saveBusy,
  isDirty,
  handleDeleteActualItems,
}: IUseViewDocumentModel & { handleDeleteActualItems?: () => void }) => {
  const selectItem = useAppSelector(selectDocumentSelectItem);
  const v2Session = useDocumentEditorV2Session();
  const officialSaveBlocked = v2Session.shouldBlockOfficialSave;
  const officialSaveDisabled = resolveOfficialSaveButtonsDisabled({
    hasSelection: Boolean(selectItem),
    saveBusy,
    surface: v2Session.visibleSurface,
    v2LocalDirty: v2Session.v2LocalDirty,
    saveEnabled: v2Session.canPersistV2,
  });
  const unsaved = isDirty || (v2Session.canPersistV2 && v2Session.v2LocalDirty);
  const v2ChromeVisible =
    v2Session.flagEnabled && v2Session.visibleSurface === 'v2';
  return (
    <Box
      zIndex={100}
      position="sticky"
      top={0}
      p={8}
      px={8}
      mb={v2ChromeVisible ? 0 : -20}
      sx={{
        backgroundColor: 'background.paper',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <SToolbarBar sx={{ width: '100%', justifyContent: 'space-between' }}>
        <DocumentEditorV2HeaderControls />
        {unsaved && (
          <Box role="status" sx={{ color: 'text.secondary', fontSize: 12 }}>
            Alterações não salvas
          </Box>
        )}
        <SFlex
          justifyContent={'end'}
          alignItems="center"
          flexWrap="wrap"
          gap={4}
        >
          <SFlex justifyContent={'end'} alignItems="center" mr={2}>
            <RemoveDoubleClickButton
              onHandleDeletion={() => handleDeleteActualItems?.()}
              disabled={!selectItem || saveBusy}
              outline
              active={false}
              borderActive="error"
              iconProps={{ sx: { color: 'inherit' } }}
              textProps={{ sx: { color: 'inherit' } }}
              sx={documentModelDestructiveButtonSx}
            />
          </SFlex>
          <SActionButton
            appearance="glass"
            startIcon={<SDownloadIcon />}
            loading={downlandLoading}
            disabled={!selectItem || saveBusy}
            onClick={() => onDownloadPreview()}
          >
            Baixar
          </SActionButton>
          <SActionButton
            appearance="brand-heavy"
            startIcon={<SSaveIcon />}
            disabled={officialSaveDisabled}
            onClick={() => {
              if (officialSaveBlocked) {
                v2Session.reportBlockedSave();
                return;
              }
              onSubmit();
            }}
            loading={saveLoading}
          >
            Salvar
          </SActionButton>
          <SActionButton
            appearance="brand-light"
            startIcon={<SSaveIcon />}
            disabled={officialSaveDisabled}
            onClick={() => {
              if (officialSaveBlocked) {
                v2Session.reportBlockedSave();
                return;
              }
              onSubmitAndExit();
            }}
            loading={saveAndExitLoading}
          >
            Salvar e sair
          </SActionButton>
        </SFlex>
      </SToolbarBar>
    </Box>
  );
};
