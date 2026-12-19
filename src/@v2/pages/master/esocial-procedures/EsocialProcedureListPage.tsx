import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import {
  esocialProcedureSurfaceSx,
  esocialProcedureDialogSx,
} from './esocial-procedure-presentation.styles';
import { FC, useState } from 'react';

import {
  Box,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { persistKeys } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { useFetchBrowseEsocialProcedures } from '@v2/services/medicine/esocial-procedure/hooks/useFetchBrowseEsocialProcedures';
import { useMutateDeleteEsocialProcedure } from '@v2/services/medicine/esocial-procedure/hooks/useMutateEsocialProcedure';
import {
  EsocialProcedureStatusEnum,
  EsocialProcedureTypeEnum,
  IEsocialProcedureItem,
} from '@v2/services/medicine/esocial-procedure/service/esocial-procedure.types';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SToolbarFilterSelect } from '@v2/components/atoms/SToolbarBar/SToolbarFilterSelect';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { SAuthShow } from 'components/molecules/SAuthShow';
import { RoleEnum } from 'project/enum/roles.enums';

import {
  esocialProcedureStatusLabels,
  esocialProcedureTypeLabels,
} from './esocial-procedure-labels';
import { EsocialProcedureFormModal } from './components/EsocialProcedureFormModal';
import { EsocialProcedureImportExportMenu } from './components/EsocialProcedureImportExportMenu';
import { EsocialProcedureTable } from './components/EsocialProcedureTable';

const ALL = 'ALL';

export const EsocialProcedureListPage: FC = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<EsocialProcedureStatusEnum | typeof ALL>(
    ALL,
  );
  const [technicalType, setTechnicalType] = useState<
    EsocialProcedureTypeEnum | typeof ALL
  >(ALL);
  const [onlyRelevant, setOnlyRelevant] = useState(false);
  const [onlyCurated, setOnlyCurated] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IEsocialProcedureItem | null>(null);
  const [toDelete, setToDelete] = useState<IEsocialProcedureItem | null>(null);

  const { pageLimit, pageSizeOptions, createPageSizeChangeHandler } =
    useTablePageLimit(undefined, persistKeys.LIMIT_ESOCIAL_PROCEDURES);

  const onPageSizeChange = createPageSizeChangeHandler((patch) => {
    if (patch.page) setPage(patch.page);
  });

  const { data, isLoading } = useFetchBrowseEsocialProcedures({
    page,
    limit: pageLimit,
    search: search.trim() || undefined,
    status: status === ALL ? undefined : status,
    technicalType: technicalType === ALL ? undefined : technicalType,
    // Envia apenas `true`; a API parseia boolean implicitamente e "false"
    // seria ambíguo. Filtro tri-state evitado de propósito nesta fase.
    isOccupationalRelevant: onlyRelevant ? true : undefined,
    onlyCurated: onlyCurated ? true : undefined,
  });

  const deleteMutation = useMutateDeleteEsocialProcedure();

  const handleEdit = (item: IEsocialProcedureItem) => {
    setEditing(item);
    setFormOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!toDelete?.curation) return;
    deleteMutation.mutate(
      { id: toDelete.curation.id },
      { onSuccess: () => setToDelete(null) },
    );
  };

  return (
    <SAuthShow roles={[RoleEnum.MASTER]}>
      <Box
        display="flex"
        flexDirection="column"
        gap={6}
        sx={esocialProcedureSurfaceSx}
      >
        <Box sx={{ width: '100%', textAlign: 'right' }}>
          <Typography variant="body2" color="text.secondary">
            Curadoria da Tabela 27 do eSocial para identificar procedimentos
            ocupacionais relevantes e sua classificação técnica. Esta base não
            altera XML, S-2220/S-2240 ou empresas automaticamente.
          </Typography>
        </Box>

        <Typography variant="caption" color="text.secondary">
          Em breve: elegibilidade por fator de risco. Base curada para análise
          futura.
        </Typography>

        <Paper
          elevation={0}
          sx={{
            p: 0,
            bgcolor: 'transparent',
            backgroundImage: 'none',
            boxShadow: 'none',
          }}
        >
          <SToolbarBar
            mb={6}
            search={
              <TextField
                placeholder="Buscar (código ou nome)"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                size="small"
                inputProps={{ 'aria-label': 'Buscar (código ou nome)' }}
                sx={toolbarSearchFieldSx}
              />
            }
          >
            <SToolbarFilterSelect
              label="Status"
              value={status}
              allValue={ALL}
              allLabel="Todos"
              options={Object.values(EsocialProcedureStatusEnum).map(
                (value) => ({
                  value,
                  label: esocialProcedureStatusLabels[value],
                }),
              )}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
            />
            <SToolbarFilterSelect
              label="Tipo técnico"
              value={technicalType}
              allValue={ALL}
              allLabel="Todos"
              options={Object.values(EsocialProcedureTypeEnum).map((value) => ({
                value,
                label: esocialProcedureTypeLabels[value],
              }))}
              onChange={(value) => {
                setTechnicalType(value);
                setPage(1);
              }}
            />
            <SActionButton
              appearance="command"
              aria-pressed={onlyRelevant}
              sx={{ color: onlyRelevant ? 'primary.main' : 'text.primary' }}
              onClick={() => {
                setOnlyRelevant((current) => !current);
                setPage(1);
              }}
            >
              Somente relevantes
            </SActionButton>
            <SActionButton
              appearance="command"
              aria-pressed={onlyCurated}
              sx={{ color: onlyCurated ? 'primary.main' : 'text.primary' }}
              onClick={() => {
                setOnlyCurated((current) => !current);
                setPage(1);
              }}
            >
              Somente curados
            </SActionButton>
            <Box
              sx={{
                ml: { xs: 0, md: 'auto' },
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <EsocialProcedureImportExportMenu />
            </Box>
          </SToolbarBar>

          <EsocialProcedureTable
            data={data?.data ?? []}
            isLoading={isLoading}
            pagination={{
              total: data?.count ?? 0,
              limit: pageLimit,
              page,
            }}
            setPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSizeChange={onPageSizeChange}
            onEdit={handleEdit}
            onDelete={setToDelete}
          />
        </Paper>
      </Box>

      <EsocialProcedureFormModal
        open={formOpen}
        item={editing}
        onClose={() => setFormOpen(false)}
      />

      <Dialog
        sx={esocialProcedureDialogSx}
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
      >
        <DialogTitle>Remover curadoria</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tem certeza que deseja remover a curadoria deste procedimento? Esta
            ação faz soft delete apenas da camada SimpleSST. A Tabela 27 oficial
            do eSocial não é afetada.
          </DialogContentText>
        </DialogContent>
        <SModalButtons
          mt={0}
          p={6}
          buttons={[
            {
              text: 'Cancelar',
              onClick: () => setToDelete(null),
              disabled: deleteMutation.isPending,
            },
            {
              text: 'Remover',
              color: 'error',
              onClick: handleConfirmDelete,
              disabled: deleteMutation.isPending,
            },
          ]}
        />
      </Dialog>
    </SAuthShow>
  );
};
