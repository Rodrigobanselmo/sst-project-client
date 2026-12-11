import {
  acgihBeiSurfaceSx,
  acgihBeiDialogSx,
} from './acgih-bei-presentation.styles';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { FC, useEffect, useState } from 'react';

import AddIcon from '@mui/icons-material/Add';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import {
  Box,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/router';
import { persistKeys } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { useFetchBrowseAcgihBeiIndicators } from '@v2/services/medicine/acgih-bei-indicator/hooks/useFetchBrowseAcgihBeiIndicators';
import { useMutateDeleteAcgihBeiIndicator } from '@v2/services/medicine/acgih-bei-indicator/hooks/useMutateAcgihBeiIndicator';
import { getAcgihBeiIndicatorById } from '@v2/services/medicine/acgih-bei-indicator/service/acgih-bei-indicator.service';
import {
  AcgihBeiIndicatorConfidenceEnum,
  AcgihBeiIndicatorStatusEnum,
  IAcgihBeiIndicator,
} from '@v2/services/medicine/acgih-bei-indicator/service/acgih-bei-indicator.types';
import { SAuthShow } from 'components/molecules/SAuthShow';
import { RoutesEnum } from 'core/enums/routes.enums';
import { RoleEnum } from 'project/enum/roles.enums';

import {
  acgihBeiConfidenceLabels,
  acgihBeiStatusLabels,
} from './acgih-bei-indicator-labels';
import { AcgihBeiIndicatorFormModal } from './components/AcgihBeiIndicatorFormModal';
import { AcgihBeiIndicatorImportExportMenu } from './components/AcgihBeiIndicatorImportExportMenu';
import { AcgihBeiIndicatorTable } from './components/AcgihBeiIndicatorTable';

const ALL = 'ALL';

export const AcgihBeiIndicatorListPage: FC = () => {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [biologicalMatrix, setBiologicalMatrix] = useState('');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<
    AcgihBeiIndicatorStatusEnum | typeof ALL
  >(ALL);
  const [confidence, setConfidence] = useState<
    AcgihBeiIndicatorConfidenceEnum | typeof ALL
  >(ALL);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IAcgihBeiIndicator | null>(null);
  const [toDelete, setToDelete] = useState<IAcgihBeiIndicator | null>(null);

  const { pageLimit, pageSizeOptions, createPageSizeChangeHandler } =
    useTablePageLimit(undefined, persistKeys.LIMIT_ACGIH_BEI_INDICATORS);

  const onPageSizeChange = createPageSizeChangeHandler((patch) => {
    if (patch.page) setPage(patch.page);
  });

  const { data, isLoading } = useFetchBrowseAcgihBeiIndicators({
    page,
    limit: pageLimit,
    search: search.trim() || undefined,
    biologicalMatrix: biologicalMatrix.trim() || undefined,
    status: status === ALL ? undefined : status,
    confidence: confidence === ALL ? undefined : confidence,
  });

  const deleteMutation = useMutateDeleteAcgihBeiIndicator();

  const handleCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEdit = (item: IAcgihBeiIndicator) => {
    setEditing(item);
    setFormOpen(true);
  };

  useEffect(() => {
    const id = router.query.id;
    if (typeof id !== 'string' || !id.trim()) return;

    let cancelled = false;
    getAcgihBeiIndicatorById(id.trim())
      .then((indicator) => {
        if (cancelled) return;
        setEditing(indicator);
        setFormOpen(true);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [router.query.id]);

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    deleteMutation.mutate(
      { id: toDelete.id },
      { onSuccess: () => setToDelete(null) },
    );
  };

  // Filtros rápidos de curadoria (reaproveitam os filtros server-side já existentes).
  const draftActive = status === AcgihBeiIndicatorStatusEnum.DRAFT;
  const lowConfidenceActive =
    confidence === AcgihBeiIndicatorConfidenceEnum.LOW;

  const toggleDraft = () => {
    setStatus(draftActive ? ALL : AcgihBeiIndicatorStatusEnum.DRAFT);
    setPage(1);
  };

  const toggleLowConfidence = () => {
    setConfidence(
      lowConfidenceActive ? ALL : AcgihBeiIndicatorConfidenceEnum.LOW,
    );
    setPage(1);
  };

  return (
    <SAuthShow roles={[RoleEnum.MASTER]}>
      <Box display="flex" flexDirection="column" gap={6} sx={acgihBeiSurfaceSx}>
        <Box
          display="flex"
          flexDirection="column"
          alignItems="flex-end"
          gap={2}
          flexWrap="wrap"
        >
          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="right"
            >
              Base técnica de referência internacional ACGIH/BEI. Lista isolada
              e curável; não altera NR-7, Tabela 27/eSocial, XML, S-2220/S-2240,
              ExamToRisk, empresas nem a Biblioteca Risco × Exame
              automaticamente. A cobertura e as divergências em relação à NR-7 e
              às regras ficam na análise de elegibilidade.
            </Typography>
            <SActionButton
              appearance="command"
              size="small"
              endIcon={<ArrowForwardIcon />}
              onClick={() =>
                router.push(RoutesEnum.DATABASE_ACGIH_BEI_COMPARISON)
              }
              sx={{ px: 0, mt: 0.5 }}
            >
              Ver análise de elegibilidade (ACGIH/BEI × NR-7 × Regras)
            </SActionButton>
          </Box>
          <Box display="flex" gap={1} alignItems="center" flexWrap="wrap">
            <AcgihBeiIndicatorImportExportMenu />
            <SActionButton
              appearance="command"
              startIcon={<AddIcon />}
              onClick={handleCreate}
            >
              Novo indicador
            </SActionButton>
          </Box>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 0,
            bgcolor: 'transparent',
            backgroundImage: 'none',
            boxShadow: 'none',
          }}
        >
          <Box
            display="flex"
            gap={1}
            flexWrap="wrap"
            mb={2}
            alignItems="center"
          >
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mr: 0.5 }}
            >
              Filtros rápidos:
            </Typography>
            <SActionButton
              size="small"
              appearance="command"
              startIcon={<FilterAltOutlinedIcon />}
              aria-pressed={draftActive}
              sx={{ color: draftActive ? 'primary.main' : 'text.primary' }}
              onClick={toggleDraft}
            >
              Rascunhos
            </SActionButton>
            <SActionButton
              size="small"
              appearance="command"
              startIcon={<FilterAltOutlinedIcon />}
              aria-pressed={lowConfidenceActive}
              sx={{
                color: lowConfidenceActive ? 'primary.main' : 'text.primary',
              }}
              onClick={toggleLowConfidence}
            >
              Baixa confiança
            </SActionButton>
          </Box>

          <Box
            display="flex"
            gap={6}
            flexWrap="wrap"
            mb={6}
            alignItems="center"
          >
            <TextField
              label="Buscar (substância, CAS ou determinante)"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              size="small"
              sx={{ minWidth: 300, flex: '2 1 300px' }}
            />
            <TextField
              label="Matriz biológica"
              value={biologicalMatrix}
              onChange={(event) => {
                setBiologicalMatrix(event.target.value);
                setPage(1);
              }}
              size="small"
              sx={{ minWidth: 180, flex: '1 1 180px' }}
            />
            <TextField
              select
              label="Status"
              value={status}
              onChange={(event) => {
                setStatus(
                  event.target.value as
                    | AcgihBeiIndicatorStatusEnum
                    | typeof ALL,
                );
                setPage(1);
              }}
              size="small"
              sx={{ minWidth: 150, flex: '1 1 150px' }}
            >
              <MenuItem value={ALL}>Todos</MenuItem>
              {Object.values(AcgihBeiIndicatorStatusEnum).map((value) => (
                <MenuItem key={value} value={value}>
                  {acgihBeiStatusLabels[value]}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Confiança"
              value={confidence}
              onChange={(event) => {
                setConfidence(
                  event.target.value as
                    | AcgihBeiIndicatorConfidenceEnum
                    | typeof ALL,
                );
                setPage(1);
              }}
              size="small"
              sx={{ minWidth: 150, flex: '1 1 150px' }}
            >
              <MenuItem value={ALL}>Todas</MenuItem>
              {Object.values(AcgihBeiIndicatorConfidenceEnum).map((value) => (
                <MenuItem key={value} value={value}>
                  {acgihBeiConfidenceLabels[value]}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          <AcgihBeiIndicatorTable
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

      <AcgihBeiIndicatorFormModal
        open={formOpen}
        item={editing}
        onClose={() => setFormOpen(false)}
      />

      <Dialog
        sx={acgihBeiDialogSx}
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
      >
        <DialogTitle>Remover indicador</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tem certeza que deseja remover este indicador ACGIH/BEI? Esta ação
            faz soft delete apenas na base técnica ACGIH/BEI e pode ser
            restaurada por uma nova importação.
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
