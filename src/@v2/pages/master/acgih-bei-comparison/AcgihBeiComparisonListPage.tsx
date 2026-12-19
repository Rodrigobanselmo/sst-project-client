import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import {
  comparisonSurfaceSx,
  comparisonDialogSx,
} from './acgih-bei-comparison-presentation.styles';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { FC, useState } from 'react';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import DownloadIcon from '@mui/icons-material/Download';
import {
  Badge,
  Box,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/router';
import { persistKeys } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { useExportAcgihBeiComparison } from '@v2/services/medicine/acgih-bei-comparison/hooks/useAcgihBeiComparisonExport';
import { useFetchBrowseAcgihBeiComparison } from '@v2/services/medicine/acgih-bei-comparison/hooks/useFetchBrowseAcgihBeiComparison';
import { useMutateApplyAcgihReference } from '@v2/services/medicine/acgih-bei-comparison/hooks/useMutateApplyAcgihReference';
import {
  useMutateRemoveComparisonReview,
  useMutateUpsertComparisonReview,
} from '@v2/services/medicine/acgih-bei-comparison/hooks/useMutateComparisonReview';
import {
  AcgihBeiComparisonDecisionEnum,
  AcgihBeiComparisonStatusEnum,
  AcgihBeiOperationalStatusEnum,
  AcgihBeiSuggestedActionEnum,
  IAcgihBeiComparisonRow,
  IAcgihBeiComparisonTotals,
} from '@v2/services/medicine/acgih-bei-comparison/service/acgih-bei-comparison.types';
import { AcgihBeiIndicatorConfidenceEnum } from '@v2/services/medicine/acgih-bei-indicator/service/acgih-bei-indicator.types';
import { SAuthShow } from 'components/molecules/SAuthShow';
import { RoutesEnum } from 'core/enums/routes.enums';
import { RoleEnum } from 'project/enum/roles.enums';

import { AcgihBeiAddReferenceDialog } from './components/AcgihBeiAddReferenceDialog';
import { AcgihBeiFiltersDialog } from './components/AcgihBeiFiltersDialog';
import { AcgihBeiComparisonReviewDialog } from './components/AcgihBeiComparisonReviewDialog';
import { AcgihBeiComparisonTable } from './components/AcgihBeiComparisonTable';
import {
  ComparisonFilterState,
  countComparisonFilters,
} from './acgih-bei-comparison-filters';

const ALL = 'ALL';

const totalsConfig: Array<{
  key: keyof IAcgihBeiComparisonTotals;
  label: string;
}> = [
  { key: 'total', label: 'Total' },
  { key: 'alreadyCovered', label: 'Já coberto' },
  { key: 'divergent', label: 'Divergente' },
  { key: 'resolvedEquivalence', label: 'Resolvido (equiv.)' },
  { key: 'needsReview', label: 'Requer revisão' },
  { key: 'newCandidate', label: 'Candidato novo' },
  { key: 'lowConfidenceReview', label: 'Baixa confiança' },
];

export const AcgihBeiComparisonListPage: FC = () => {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [comparisonStatus, setComparisonStatus] = useState<
    AcgihBeiComparisonStatusEnum | typeof ALL
  >(ALL);
  // 4O.3 — filtro pelo status operacional/efetivo (Divergentes operacionais,
  // Resolvidos por equivalência).
  const [operationalStatus, setOperationalStatus] = useState<
    AcgihBeiOperationalStatusEnum | typeof ALL
  >(ALL);
  const [suggestedAction, setSuggestedAction] = useState<
    AcgihBeiSuggestedActionEnum | typeof ALL
  >(ALL);
  const [confidence, setConfidence] = useState<
    AcgihBeiIndicatorConfidenceEnum | typeof ALL
  >(ALL);
  const [reviewDecision, setReviewDecision] = useState<
    AcgihBeiComparisonDecisionEnum | typeof ALL
  >(ALL);
  const [hasReview, setHasReview] = useState<'true' | 'false' | typeof ALL>(
    ALL,
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { pageLimit, pageSizeOptions, createPageSizeChangeHandler } =
    useTablePageLimit(undefined, persistKeys.LIMIT_ACGIH_BEI_COMPARISON);

  const onPageSizeChange = createPageSizeChangeHandler((patch) => {
    if (patch.page) setPage(patch.page);
  });

  const activeFilters = {
    search: search.trim() || undefined,
    comparisonStatus: comparisonStatus === ALL ? undefined : comparisonStatus,
    operationalStatus:
      operationalStatus === ALL ? undefined : operationalStatus,
    suggestedAction: suggestedAction === ALL ? undefined : suggestedAction,
    confidence: confidence === ALL ? undefined : confidence,
    reviewDecision: reviewDecision === ALL ? undefined : reviewDecision,
    hasReview: hasReview === ALL ? undefined : hasReview,
  };

  const { data, isLoading } = useFetchBrowseAcgihBeiComparison({
    page,
    limit: pageLimit,
    ...activeFilters,
  });

  const exportMutation = useExportAcgihBeiComparison();

  const [referenceTarget, setReferenceTarget] =
    useState<IAcgihBeiComparisonRow | null>(null);
  const applyReferenceMutation = useMutateApplyAcgihReference();

  const handleConfirmReference = () => {
    if (!referenceTarget || applyReferenceMutation.isPending) return;
    applyReferenceMutation.mutate(
      { acgihBeiIndicatorId: referenceTarget.acgihBeiId },
      { onSuccess: () => setReferenceTarget(null) },
    );
  };

  // 4O.1 — decisão técnica de curadoria.
  const [reviewTarget, setReviewTarget] =
    useState<IAcgihBeiComparisonRow | null>(null);
  const [clearTarget, setClearTarget] = useState<IAcgihBeiComparisonRow | null>(
    null,
  );
  const upsertReviewMutation = useMutateUpsertComparisonReview();
  const removeReviewMutation = useMutateRemoveComparisonReview();

  const handleConfirmReview = (params: {
    decision: AcgihBeiComparisonDecisionEnum;
    technicalNote: string;
  }) => {
    if (!reviewTarget || upsertReviewMutation.isPending) return;
    upsertReviewMutation.mutate(
      { acgihBeiIndicatorId: reviewTarget.acgihBeiId, ...params },
      { onSuccess: () => setReviewTarget(null) },
    );
  };

  const handleConfirmClear = () => {
    if (!clearTarget || removeReviewMutation.isPending) return;
    removeReviewMutation.mutate(clearTarget.acgihBeiId, {
      onSuccess: () => setClearTarget(null),
    });
  };

  const comparisonFilterState: ComparisonFilterState = {
    comparisonStatus,
    operationalStatus,
    suggestedAction,
    confidence,
    reviewDecision,
    hasReview,
  };
  const activeFilterCount = countComparisonFilters(comparisonFilterState);

  const applyComparisonFilterState = (next: ComparisonFilterState) => {
    setComparisonStatus(next.comparisonStatus);
    setOperationalStatus(next.operationalStatus);
    setSuggestedAction(next.suggestedAction);
    setConfidence(next.confidence);
    setReviewDecision(next.reviewDecision);
    setHasReview(next.hasReview);
    setPage(1);
  };

  return (
    <SAuthShow roles={[RoleEnum.MASTER]}>
      <Box
        display="flex"
        flexDirection="column"
        gap={6}
        sx={comparisonSurfaceSx}
      >
        <Box
          display="flex"
          flexDirection="column"
          alignItems="flex-end"
          gap={2}
          flexWrap="wrap"
        >
          <Typography variant="body2" color="text.secondary" textAlign="right">
            Análise diagnóstica e somente leitura entre a base ACGIH/BEI, a base
            NR-7 e a Biblioteca Risco × Exame. Identifica itens já cobertos,
            divergentes, candidatos novos e sugestões de fonte complementar, sem
            criar ou alterar regras automaticamente.
          </Typography>
        </Box>

        <Box display="flex" gap={1.5} flexWrap="wrap">
          {totalsConfig.map((item) => (
            <Paper
              key={item.key}
              elevation={0}
              variant="outlined"
              sx={{
                px: 6,
                py: 4,
                minWidth: 120,
                flex: '1 1 120px',
                textAlign: 'center',
                bgcolor: 'transparent',
                boxShadow: 'none',
              }}
            >
              <Typography variant="h6">
                {data?.totals?.[item.key] ?? 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {item.label}
              </Typography>
            </Paper>
          ))}
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: 0,
            bgcolor: 'transparent',
            boxShadow: 'none',
            backgroundImage: 'none',
          }}
        >
          <SToolbarBar
            mb={6}
            search={
              <TextField
                placeholder="Buscar (substância, CAS ou determinante)"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                size="small"
                inputProps={{
                  'aria-label': 'Buscar (substância, CAS ou determinante)',
                }}
                sx={toolbarSearchFieldSx}
              />
            }
          >
            <Tooltip title="Selecionar classificação, ação sugerida, confiança, decisão técnica e recortes rápidos">
              <Badge
                color="primary"
                badgeContent={activeFilterCount}
                invisible={activeFilterCount === 0}
              >
                <SActionButton
                  appearance="command"
                  startIcon={<FilterAltOutlinedIcon />}
                  aria-pressed={activeFilterCount > 0}
                  aria-label={
                    activeFilterCount
                      ? `Filtros, ${activeFilterCount} ${
                          activeFilterCount === 1 ? 'ativo' : 'ativos'
                        }`
                      : 'Filtros'
                  }
                  onClick={() => setFiltersOpen(true)}
                >
                  {activeFilterCount
                    ? `Filtros (${activeFilterCount})`
                    : 'Filtros'}
                </SActionButton>
              </Badge>
            </Tooltip>
            <SActionButton
              appearance="command"
              startIcon={<ArrowBackIcon />}
              onClick={() =>
                router.push(RoutesEnum.DATABASE_ACGIH_BEI_INDICATORS)
              }
            >
              Voltar à base ACGIH/BEI
            </SActionButton>
            <SActionButton
              appearance="command"
              endIcon={<ArrowForwardIcon />}
              onClick={() => router.push(RoutesEnum.DATABASE_EXAM_RISK_RULES)}
            >
              Abrir Biblioteca Risco × Exame
            </SActionButton>
            <SActionButton
              appearance="command"
              startIcon={<DownloadIcon />}
              disabled={exportMutation.isPending}
              onClick={() => exportMutation.mutate(activeFilters)}
            >
              Exportar Excel
            </SActionButton>
          </SToolbarBar>

          <AcgihBeiComparisonTable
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
            onAddReference={setReferenceTarget}
            applyingId={
              applyReferenceMutation.isPending
                ? referenceTarget?.acgihBeiId
                : null
            }
            onRegisterDecision={setReviewTarget}
            onClearDecision={setClearTarget}
            clearingId={
              removeReviewMutation.isPending ? clearTarget?.acgihBeiId : null
            }
          />
        </Paper>
      </Box>

      <AcgihBeiFiltersDialog
        key={
          filtersOpen
            ? `filters-${JSON.stringify(comparisonFilterState)}`
            : 'filters-closed'
        }
        open={filtersOpen}
        value={comparisonFilterState}
        onClose={() => setFiltersOpen(false)}
        onApply={(next) => {
          applyComparisonFilterState(next);
          setFiltersOpen(false);
        }}
      />

      <AcgihBeiAddReferenceDialog
        row={referenceTarget}
        isApplying={applyReferenceMutation.isPending}
        onClose={() => {
          if (!applyReferenceMutation.isPending) setReferenceTarget(null);
        }}
        onConfirm={handleConfirmReference}
      />

      <AcgihBeiComparisonReviewDialog
        row={reviewTarget}
        isSaving={upsertReviewMutation.isPending}
        onClose={() => {
          if (!upsertReviewMutation.isPending) setReviewTarget(null);
        }}
        onConfirm={handleConfirmReview}
      />

      <Dialog
        sx={comparisonDialogSx}
        open={Boolean(clearTarget)}
        onClose={() => {
          if (!removeReviewMutation.isPending) setClearTarget(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Limpar decisão técnica</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Remover a decisão técnica registrada para{' '}
            <strong>{clearTarget?.substanceName}</strong>? A linha volta a ficar
            sem decisão. Isso não altera a classificação calculada nem as bases
            de origem.
          </DialogContentText>
        </DialogContent>
        <SModalButtons
          mt={0}
          p={6}
          buttons={[
            {
              text: 'Cancelar',
              onClick: () => setClearTarget(null),
              disabled: removeReviewMutation.isPending,
            },
            {
              text: 'Limpar decisão',
              color: 'error',
              onClick: handleConfirmClear,
              disabled: removeReviewMutation.isPending,
            },
          ]}
        />
      </Dialog>
    </SAuthShow>
  );
};
