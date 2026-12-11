import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { acgihBeiSurfaceSx } from '../acgih-bei-presentation.styles';
import { FC, useRef, useState } from 'react';

import {
  FileDownload as FileDownloadIcon,
  FileUpload as FileUploadIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  SaveAlt as SaveAltIcon,
} from '@mui/icons-material';
import { ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import {
  useApplyAcgihBeiIndicatorImport,
  useDownloadAcgihBeiIndicatorTemplate,
  useExportAcgihBeiIndicators,
  useImportAcgihBeiIndicatorPreview,
} from '@v2/services/medicine/acgih-bei-indicator/hooks/useAcgihBeiIndicatorMaintenance';
import type { IAcgihBeiImportPreviewResult } from '@v2/services/medicine/acgih-bei-indicator/service/acgih-bei-indicator.types';
import { SAuthShow } from 'components/molecules/SAuthShow';
import { RoleEnum } from 'project/enum/roles.enums';

import { AcgihBeiIndicatorImportPreviewModal } from './AcgihBeiIndicatorImportPreviewModal';

export const AcgihBeiIndicatorImportExportMenu: FC = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewResult, setPreviewResult] =
    useState<IAcgihBeiImportPreviewResult | null>(null);
  const [importedFile, setImportedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportMutation = useExportAcgihBeiIndicators();
  const templateMutation = useDownloadAcgihBeiIndicatorTemplate();
  const previewMutation = useImportAcgihBeiIndicatorPreview();
  const applyMutation = useApplyAcgihBeiIndicatorImport();

  const open = Boolean(anchorEl);
  const closeMenu = () => setAnchorEl(null);

  const handleExport = () => {
    closeMenu();
    exportMutation.mutate();
  };

  const handleTemplate = () => {
    closeMenu();
    templateMutation.mutate();
  };

  const handleImportClick = () => {
    closeMenu();
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setPreviewResult(null);
    setImportedFile(file);
    setPreviewOpen(true);
    previewMutation.mutate(file, {
      onSuccess: (result) => setPreviewResult(result),
      onError: () => setPreviewOpen(false),
    });
  };

  const handleApply = () => {
    if (!importedFile || applyMutation.isPending) return;
    applyMutation.mutate(importedFile, {
      onSuccess: () => {
        setPreviewOpen(false);
        setPreviewResult(null);
        setImportedFile(null);
      },
    });
  };

  const handleClosePreview = () => {
    if (applyMutation.isPending) return;
    setPreviewOpen(false);
    setImportedFile(null);
  };

  return (
    <SAuthShow roles={[RoleEnum.MASTER]}>
      <SActionButton
        appearance="command"
        startIcon={<FileDownloadIcon />}
        onClick={(e) => setAnchorEl(e.currentTarget)}
        endIcon={<KeyboardArrowDownIcon />}
      >
        Excel (curadoria)
      </SActionButton>

      <Menu
        sx={{
          ...acgihBeiSurfaceSx,
          '& .MuiMenuItem-root, & .MuiListItemText-primary, & .MuiListItemIcon-root':
            { color: 'text.primary' },
        }}
        anchorEl={anchorEl}
        open={open}
        onClose={closeMenu}
      >
        <MenuItem onClick={handleExport} disabled={exportMutation.isPending}>
          <ListItemIcon>
            <SaveAltIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Exportar Excel</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={handleTemplate}
          disabled={templateMutation.isPending}
        >
          <ListItemIcon>
            <FileDownloadIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Baixar modelo</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleImportClick}>
          <ListItemIcon>
            <FileUploadIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Importar Excel</ListItemText>
        </MenuItem>
      </Menu>

      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx"
        hidden
        onChange={handleFileChange}
      />

      <AcgihBeiIndicatorImportPreviewModal
        open={previewOpen}
        isLoading={previewMutation.isPending}
        result={previewResult}
        onClose={handleClosePreview}
        onApply={handleApply}
        isApplying={applyMutation.isPending}
      />
    </SAuthShow>
  );
};
