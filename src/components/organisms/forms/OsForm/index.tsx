import React from 'react';
import { Alert, Box, BoxProps, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import SSaveIcon from 'assets/icons/SSaveIcon';
import { EmployeeSelect } from 'components/organisms/tagSelects/EmployeeSelect';
import dynamic from 'next/dynamic';
import UploadOutlined from '@mui/icons-material/UploadOutlined';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import { IEmployee } from 'core/interfaces/api/IEmployee';
import { osList, romansNumbers, useOSForm } from './hooks/useOSForm';

const DraftEditor = dynamic(
  () =>
    import('components/molecules/form/draft-editor/DraftEditor').then(
      (mod) => mod.DraftEditor,
    ),
  { ssr: false },
);

export const OsForm = ({
  onClose,
  ...props
}: BoxProps & { onClose?: () => void }) => {
  const {
    onSave,
    loading,
    isError,
    importedFrom,
    data,
    setData,
    onCopy,
    onImportSystemModel,
    onDownloadOS,
    companyId,
  } = useOSForm();
  const empty = !osList.some(({ field }) =>
    (data as any)[field]?.blocks?.some((block: { text?: string }) =>
      block.text?.trim(),
    ),
  );
  return (
    <Box {...props}>
      <SToolbarBar sx={{ width: '100%', mb: 6 }}>
        <SActionButton
          appearance="command"
          onClick={onImportSystemModel}
          loading={loading}
          startIcon={<UploadOutlined />}
        >
          Importar padrão do sistema
        </SActionButton>
        <SActionButton
          appearance="command"
          onClick={onCopy}
          loading={loading}
          startIcon={<UploadOutlined />}
        >
          Importar de outra empresa
        </SActionButton>
        <EmployeeSelect
          maxPerPage={5}
          addButton={false}
          selectedEmployees={[]}
          multiple={false}
          queryEmployee={{ companyId }}
          handleSelect={(employee: IEmployee) => {
            if (employee?.id) onDownloadOS(employee.id, companyId);
          }}
          text="Gerar OS (selecionar funcionário)"
          renderButton={({ onClick, text }) => (
            <SActionButton
              appearance="brand-icon"
              disabled={loading || isError}
              startIcon={<BadgeOutlined />}
              onClick={(event) => onClick(event as any)}
            >
              {text}
            </SActionButton>
          )}
        />
        <Box sx={{ ml: 'auto', display: 'flex', gap: 4 }}>
          {onClose && (
            <SActionButton appearance="command" onClick={onClose}>
              Fechar
            </SActionButton>
          )}
          <SActionButton
            appearance="brand-icon"
            startIcon={<SSaveIcon />}
            onClick={onSave}
            loading={loading}
            disabled={loading || isError}
          >
            Salvar
          </SActionButton>
        </Box>
      </SToolbarBar>
      <Typography color="text.secondary" fontSize={13} mb={6}>
        Revise as orientações da empresa antes de salvar. A OS de cada
        funcionário inclui seus dados e riscos cadastrados.
      </Typography>
      {isError && (
        <Alert severity="error" sx={{ mb: 6 }}>
          Não foi possível carregar a OS. Feche e tente novamente antes de
          editar.
        </Alert>
      )}
      {!loading && !isError && empty && (
        <Alert severity="info" sx={{ mb: 6 }}>
          Esta empresa ainda não possui conteúdo de OS. Preencha as seções ou
          importe o padrão do sistema ou o modelo de outra empresa.
        </Alert>
      )}
      {importedFrom && (
        <Alert severity="info" sx={{ mb: 6 }}>
          Conteúdo importado de {importedFrom} para revisão. As alterações só
          serão aplicadas ao salvar.
        </Alert>
      )}
      <Box
        sx={{
          '&& .wrapper_content, && .editor_content, && .rdw-editor-toolbar': {
            bgcolor: 'transparent',
            color: 'text.primary',
            border: 0,
            boxShadow: 'none',
          },
          '&& .wrapper_content': { borderRadius: 0, p: 0 },
          '&& .editor_content': {
            minHeight: '150px',
            maxHeight: '300px',
            overflow: 'auto',
          },
          '&& .public-DraftEditorPlaceholder-root': { color: 'text.secondary' },
          '&& .rdw-option-wrapper, && .rdw-dropdown-wrapper': {
            bgcolor: 'background.default',
            borderColor: 'divider',
            color: 'text.primary',
          },
          '& .rdw-option-wrapper img': {
            filter: (theme) =>
              theme.palette.mode === 'dark' ? 'invert(1)' : 'none',
          },
          '& .rdw-option-active': {
            outline: '1px solid',
            outlineColor: 'primary.main',
            boxShadow: 'none',
          },
        }}
      >
        {osList.map((section, index) => (
          <Box key={section.field} sx={{ mb: 8 }}>
            <DraftEditor
              size="xs"
              isJson
              document1
              toolbarOpen
              readOnly={loading || isError}
              textProps={{ color: 'text.primary', fontWeight: 600 }}
              label={`${romansNumbers[index]} — ${section.label}`}
              placeholder="Descreva as orientações desta seção…"
              defaultValue={(data as any)[section.field] || ''}
              onChange={(value) =>
                setData((current) => ({
                  ...current,
                  [section.field]: value ? JSON.parse(value) : null,
                }))
              }
            />
          </Box>
        ))}
      </Box>
    </Box>
  );
};
