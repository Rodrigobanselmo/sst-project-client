import CloseIcon from '@mui/icons-material/Close';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { useState } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import RestoreOutlinedIcon from '@mui/icons-material/RestoreOutlined';
import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';

import { useSstAccess } from './access';
import { sstGet } from './api';
import { StructuralRevisionDialog } from './StructuralRevisionDialog';
import type { StructuralTable } from './structural-review-model';

type ArchivedSource = {
  id: string;
  name: string;
  archivedOn: string;
  workspaceId?: string;
};
export function StructuralArchivedButton({
  companyId,
  table,
  workspaceId,
  label = 'Consultar cadastros encerrados',
  disabled = false,
  open: controlledOpen,
  onClose,
  hideTrigger = false,
  fullWidth = false,
  iconOnly = false,
  compact = false,
  command = false,
  readOnly = false,
}: {
  open?: boolean;
  onClose?: () => void;
  hideTrigger?: boolean;
  compact?: boolean;
  command?: boolean;
  readOnly?: boolean;
  companyId: string;
  table: StructuralTable;
  workspaceId?: string;
  label?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  iconOnly?: boolean;
}) {
  const access = useSstAccess();
  const [internalOpen, setOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const close = () => {
    setOpen(false);
    onClose?.();
  };
  const [cursor, setCursor] = useState<string>();
  const [selected, setSelected] = useState<ArchivedSource>();
  const list = useQuery<{
    items: ArchivedSource[];
    nextCursor: string | null;
    archiveReadOnly?: true;
  }>(
    ['sst-structural-archived', companyId, table, workspaceId, cursor],
    () =>
      sstGet(
        companyId,
        `/sst-operational/structure/archived?table=${table}${workspaceId ? `&workspaceId=${encodeURIComponent(workspaceId)}` : ''}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
      ),
    {
      enabled: open && access.canReadStructure(table) && !!companyId,
      retry: false,
      keepPreviousData: true,
    },
  );
  if (!access.canReadStructure(table) || !companyId) return null;
  const response =
    list.isError && axios.isAxiosError(list.error)
      ? list.error.response
      : undefined;
  const accessDenied = response?.status === 403;
  const accessMessage: unknown = response?.data?.message;
  const openArchived = () => {
    setOpen(true);
    setCursor(undefined);
  };

  return (
    <>
      {!hideTrigger &&
        (iconOnly ? (
          <Tooltip title={label}>
            <Box
              component="span"
              sx={{ display: 'inline-flex', flexShrink: 0 }}
            >
              <IconButton
                type="button"
                aria-label={label}
                aria-haspopup="dialog"
                disabled={disabled}
                onClick={openArchived}
                sx={{ color: 'text.secondary', width: 40, height: 40 }}
              >
                <RestoreOutlinedIcon fontSize="small" />
              </IconButton>
            </Box>
          </Tooltip>
        ) : (
          <SActionButton
            type="button"
            appearance={command ? 'command' : 'glass'}
            startIcon={command ? <RestoreOutlinedIcon /> : undefined}
            sx={compact ? { fontSize: 11, minHeight: 28, px: 4 } : undefined}
            size={compact ? 'small' : 'medium'}
            fullWidth={fullWidth}
            disabled={disabled}
            onClick={openArchived}
          >
            {label}
          </SActionButton>
        ))}
      <Dialog
        open={open}
        onClose={close}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            maxHeight: 'calc(100% - 32px)',
            color: 'text.primary',
            '& .MuiTypography-root': { color: 'text.primary' },
            '& .MuiAlert-root .MuiTypography-root': { color: 'inherit' },
          },
        }}
        aria-labelledby={`archived-${table}-title`}
      >
        <DialogTitle
          id={`archived-${table}-title`}
          sx={{
            p: '24px',
            pb: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            color: 'text.primary',
            fontSize: 20,
            fontWeight: 400,
          }}
        >
          <RestoreOutlinedIcon />
          <Box component="span" sx={{ flex: 1 }}>
            {label}
          </Box>
          <SActionButton
            appearance="glass"
            sx={{ minWidth: 32, width: 32, p: 0 }}
            aria-label="Fechar"
            onClick={close}
          >
            <CloseIcon />
          </SActionButton>
        </DialogTitle>
        <DialogContent sx={{ px: '24px', py: '8px' }}>
          <Stack spacing={8} useFlexGap>
            {!list.isError && (
              <Alert severity="info">
                {readOnly
                  ? 'Consulta dos cadastros encerrados e de seus períodos preservados. Nenhuma restauração será realizada por esta consulta.'
                  : 'Cadastros encerrados conservam sua identidade e seus períodos. Uma restauração precisa de nova data de início; os períodos antigos não são reabertos.'}
              </Alert>
            )}
            {list.isError && (
              <Alert severity={accessDenied ? 'warning' : 'error'}>
                {accessDenied ? (
                  typeof accessMessage === 'string' && accessMessage.trim() ? (
                    accessMessage
                  ) : (
                    'Sua sessão não tem acesso à consulta nesta empresa.'
                  )
                ) : (
                  <>
                    Não foi possível consultar os cadastros encerrados.{' '}
                    <SActionButton onClick={() => list.refetch()}>
                      Tentar novamente
                    </SActionButton>
                  </>
                )}
              </Alert>
            )}
            {list.isLoading && (
              <Typography>Consultando cadastros encerrados…</Typography>
            )}
            {!list.isError && list.data && (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Cadastro</TableCell>
                      <TableCell>Encerrado desde</TableCell>
                      {!readOnly && <TableCell>Revisão</TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {list.data?.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>
                          {item.archivedOn
                            ?.slice(0, 10)
                            .split('-')
                            .reverse()
                            .join('/') || '—'}
                        </TableCell>
                        {!readOnly && (
                          <TableCell>
                            {!list.data.archiveReadOnly &&
                              access.canUpdateStructure(table) && (
                                <SActionButton
                                  disabled={list.isFetching || list.isError}
                                  onClick={() => setSelected(item)}
                                >
                                  Revisar restauração
                                </SActionButton>
                              )}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                    {list.data && !list.data.items.length && (
                      <TableRow>
                        <TableCell colSpan={readOnly ? 2 : 3}>
                          Nenhum cadastro encerrado nesta consulta.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </Box>
            )}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={8}
              useFlexGap
            >
              {cursor && (
                <SActionButton
                  appearance="brand-light"
                  disabled={list.isFetching}
                  onClick={() => setCursor(undefined)}
                >
                  Voltar à primeira página
                </SActionButton>
              )}
              {!list.isError && list.data?.nextCursor && (
                <SActionButton
                  disabled={list.isFetching}
                  onClick={() => setCursor(list.data?.nextCursor || undefined)}
                >
                  Próximos cadastros encerrados
                </SActionButton>
              )}
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: '24px' }}>
          <SModalButtons
            mt={0}
            buttons={[
              {
                text: 'Fechar',
                appearance: 'glass',
                onClick: close,
              },
            ]}
          />
        </DialogActions>
        {selected &&
          !readOnly &&
          !list.data?.archiveReadOnly &&
          access.canUpdateStructure(table) && (
            <StructuralRevisionDialog
              companyId={companyId}
              target={{ table, id: selected.id }}
              action="RESTORE"
              onClose={() => setSelected(undefined)}
              onApplied={() => {
                setSelected(undefined);
                void list.refetch();
              }}
            />
          )}
      </Dialog>
    </>
  );
}
