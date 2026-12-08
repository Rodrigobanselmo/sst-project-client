import { useConfirmationModal } from '@v2/components/organisms/SModal/hooks/useConfirmationModal';
import { FormsNavigation } from '../../../FormsNavigation';
import { FormCatalogPicker } from '../../../FormCatalogPicker';
import { useFormCatalogSelection } from '../../../useFormCatalogSelection';
import { FORM_TAB_ENUM } from '@v2/constants/pages/routes';
import Add from '@mui/icons-material/Add';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from '@v2/components/organisms/SModal/components/SModalButtons/SModalButtons';
import { STablePagination } from '@v2/components/organisms/STable/addons/addons-table/STablePagination/STablePagination';
import { outlinedMaterialTableSx } from '@v2/components/organisms/STable/common/outlined-table.styles';
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  FormStructure,
  useDeleteFormStructure,
  useFormStructures,
  useSaveFormStructure,
} from '@v2/services/forms/form-structures/form-structures.service';
import { useState } from 'react';
import { FormStructureDialog } from './FormStructureDialog';

export function FormStructuresContent({ companyId }: { companyId: string }) {
  const structures = useFormStructures(companyId);
  const save = useSaveFormStructure(companyId);
  const remove = useDeleteFormStructure(companyId);
  const [deleteTarget, setDeleteTarget] = useState<FormStructure | null>(null);
  const [structureId, setStructureId] = useFormCatalogSelection('structureId');
  const [createOpen, setCreateOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const { showConfirmation } = useConfirmationModal();
  const switchStructure = async (id: string | null) => {
    if (
      dirty &&
      !(await showConfirmation({
        title: 'Sair da estrutura',
        message: 'Há alterações não salvas. Deseja descartá-las?',
        confirmText: 'Descartar alterações',
        cancelText: 'Continuar editando',
        variant: 'warning',
      }))
    )
      return;
    setDirty(false);
    setStructureId(id);
  };
  const selection = createOpen
    ? 'new'
    : (structures.data?.find((item) => item.id === structureId) ?? null);
  const setSelection = (item: FormStructure | 'new' | null) => {
    setCreateOpen(item === 'new');
    if (item !== 'new') setStructureId(item?.id ?? null);
  };
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const pageCount = Math.max(
    1,
    Math.ceil((structures.data?.length ?? 0) / pageSize),
  );
  const activePage = Math.min(page, pageCount);
  const current = selection === 'new' ? undefined : (selection ?? undefined);

  if (structureId)
    return (
      <>
        <FormsNavigation
          companyId={companyId}
          activeTab={FORM_TAB_ENUM.STRUCTURES}
        >
          <FormCatalogPicker
            companyId={companyId}
            kind="structure"
            label="Estrutura de escalas e dimensões"
            current={{ id: structureId, name: current?.name || 'Estrutura' }}
            items={structures.data}
            onChange={switchStructure}
          />
        </FormsNavigation>
        {current ? (
          <FormStructureDialog
            key={current.id}
            inline
            onDirtyChange={setDirty}
            initial={current}
            readOnly={current.system}
            busy={save.isPending}
            onClose={() => void switchStructure(null)}
            onSubmit={(input) =>
              save.mutate(
                { input, id: current.id },
                { onSuccess: () => setStructureId(null) },
              )
            }
          />
        ) : (
          <Alert severity={structures.isPending ? 'info' : 'error'}>
            {structures.isPending
              ? 'Carregando estrutura…'
              : 'Estrutura não encontrada.'}
          </Alert>
        )}
      </>
    );

  return (
    <>
      <FormsNavigation
        companyId={companyId}
        activeTab={FORM_TAB_ENUM.STRUCTURES}
      />
      <Stack
        gap={4}
        sx={{
          '& button': {
            borderRadius: '999px',
            boxShadow: 'none',
            textTransform: 'none',
          },
          ...outlinedMaterialTableSx,
          '&&&& .MuiPagination-root .MuiPaginationItem-root.MuiButtonBase-root':
            {
              borderRadius: '50%',
              width: 32,
              minWidth: '32px',
              maxWidth: '32px',
              height: 32,
              minHeight: '32px',
              p: 0,
            },
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          gap={4}
        >
          <Typography variant="body2" color="text.secondary">
            Estruturas reutilizáveis para organizar formulários psicossociais.
          </Typography>
          <SActionButton
            appearance="brand-heavy"
            startIcon={<Add />}
            sx={{ height: '30px', minHeight: '30px', flexShrink: 0 }}
            onClick={() => setSelection('new')}
          >
            Adicionar
          </SActionButton>
        </Stack>
        {structures.isPending && (
          <Typography color="text.secondary">Carregando estruturas…</Typography>
        )}
        {structures.isError && (
          <Alert severity="error">
            Não foi possível carregar as estruturas.
          </Alert>
        )}
        {structures.data && (
          <Paper
            elevation={0}
            sx={{
              overflowX: 'auto',
              backgroundColor: 'transparent',
              boxShadow: 'none',
            }}
          >
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nome</TableCell>
                  <TableCell>Escalas</TableCell>
                  <TableCell>Dimensões</TableCell>
                  <TableCell>Origem</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {structures.data
                  .slice((activePage - 1) * pageSize, activePage * pageSize)
                  .map((structure) => (
                    <TableRow key={structure.id}>
                      <TableCell>{structure.name}</TableCell>
                      <TableCell>{structure.scales.length}</TableCell>
                      <TableCell>
                        {structure.scales.reduce(
                          (count, scale) => count + scale.dimensions.length,
                          0,
                        )}
                      </TableCell>
                      <TableCell>
                        {structure.system ? 'Sistema' : 'Empresa'}
                      </TableCell>
                      <TableCell align="right">
                        <SActionButton
                          size="small"
                          onClick={() => setSelection(structure)}
                        >
                          {structure.system ? 'Ver estrutura' : 'Editar'}
                        </SActionButton>
                        {!structure.system && (
                          <Button
                            size="small"
                            color="error"
                            onClick={() => setDeleteTarget(structure)}
                          >
                            Excluir
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Paper>
        )}
        {structures.data && (
          <STablePagination
            total={structures.data.length}
            limit={pageSize}
            page={activePage}
            setPage={setPage}
          />
        )}
        {selection && (
          <FormStructureDialog
            initial={current}
            readOnly={current?.system}
            busy={save.isPending}
            onClose={() => setSelection(null)}
            onSubmit={(input) =>
              save.mutate(
                { input, id: current?.id },
                { onSuccess: () => setSelection(null) },
              )
            }
          />
        )}
        {deleteTarget && (
          <Dialog
            open
            fullWidth
            maxWidth="xs"
            aria-labelledby="delete-form-structure-title"
            aria-describedby="delete-form-structure-description"
            onClose={remove.isPending ? undefined : () => setDeleteTarget(null)}
          >
            <DialogTitle id="delete-form-structure-title">
              Excluir estrutura
            </DialogTitle>
            <DialogContent>
              <DialogContentText id="delete-form-structure-description">
                Excluir a estrutura “{deleteTarget.name}” do catálogo?
              </DialogContentText>
            </DialogContent>
            <SModalButtons sx={{ p: '16px' }} mt={0}>
              <SActionButton
                appearance="brand-light"
                autoFocus
                disabled={remove.isPending}
                onClick={() => setDeleteTarget(null)}
              >
                Cancelar
              </SActionButton>
              <Button
                color="error"
                variant="contained"
                disabled={remove.isPending}
                onClick={() =>
                  remove.mutate(deleteTarget.id, {
                    onSuccess: () => setDeleteTarget(null),
                  })
                }
              >
                Excluir estrutura
              </Button>
            </SModalButtons>
          </Dialog>
        )}
      </Stack>
    </>
  );
}
