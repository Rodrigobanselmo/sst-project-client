import { FC, useMemo, useState } from 'react';

import {
  Autocomplete,
  AutocompleteInputChangeReason,
  Alert,
  Badge,
  Button,
  Box,
  Checkbox,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Radio,
  RadioGroup,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useQueryClient } from '@tanstack/react-query';
import { SInput } from '@v2/components/forms/fields/SInput/SInput';
import { SAutocompleteSelect } from '@v2/components/forms/fields/SAutocompleteSelect/SAutocompleteSelect';
import { useSystemSnackbar } from '@v2/hooks/useSystemSnackbar';
import { useFetchBrowseRiskCatalogEquivalences } from '@v2/services/risk-catalog-equivalence/hooks/useFetchBrowseRiskCatalogEquivalences';
import { useFetchBulkPreviewRiskCatalogEquivalenceImpact } from '@v2/services/risk-catalog-equivalence/hooks/useFetchBulkPreviewRiskCatalogEquivalenceImpact';
import { useFetchSearchRiskCatalogItems } from '@v2/services/risk-catalog-equivalence/hooks/useFetchSearchRiskCatalogItems';
import { useMutateRevokeRiskCatalogEquivalence } from '@v2/services/risk-catalog-equivalence/hooks/useMutateRevokeRiskCatalogEquivalence';
import { riskCatalogEquivalenceQueryKeys } from '@v2/services/risk-catalog-equivalence/hooks/risk-catalog-equivalence.query-keys';
import { createRiskCatalogEquivalence } from '@v2/services/risk-catalog-equivalence/service/risk-catalog-equivalence.service';
import {
  RiskCatalogEquivalence,
  RiskCatalogEquivalenceType,
  RiskCatalogImpactPreview,
  RiskCatalogKind,
  RiskCatalogSearchItem,
} from '@v2/services/risk-catalog-equivalence/service/risk-catalog-equivalence.types';
import { formatRiskCatalogEquivalenceError } from '@v2/services/risk-catalog-equivalence/utils/risk-catalog-equivalence-error.util';
import {
  canAddAsAlias,
  canAddAsGlobalAlias,
  getCatalogScopeBlockReason,
  isAliasAcceptableForCanonical,
  RISK_CATALOG_GLOBAL_EQUIVALENCE_CONFIRM_MESSAGE,
  RISK_CATALOG_SYSTEM_CANONICAL_INFO,
} from '@v2/services/risk-catalog-equivalence/utils/risk-catalog-equivalence-scope.util';
import {
  groupRiskCatalogEquivalences,
  isEquivalenceItemGlobal,
} from '@v2/services/risk-catalog-equivalence/utils/risk-catalog-equivalence-group.util';
import { sortRiskCatalogSearchResults } from '@v2/services/risk-catalog-equivalence/utils/risk-catalog-equivalence-search-sort.util';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useFetch } from '@v2/hooks/api/useFetch';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SToolbarFilterSelect } from '@v2/components/atoms/SToolbarBar/SToolbarFilterSelect';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import { SAuthShow } from 'components/molecules/SAuthShow';
import { queryCompanies } from 'core/services/hooks/queries/useQueryCompanies';
import { useQueryRisks } from 'core/services/hooks/queries/useQueryRisks/useQueryRisks';
import { RoleEnum } from 'project/enum/roles.enums';

const KIND_OPTIONS = [
  { value: RiskCatalogKind.GENERATE_SOURCE, label: 'Fonte Geradora' },
  { value: RiskCatalogKind.REC_MED, label: 'Recomendação' },
] as const;

const EQUIVALENCE_TYPE_OPTIONS = [
  {
    value: RiskCatalogEquivalenceType.TECHNICAL_DUPLICATE,
    label: 'Duplicata técnica',
  },
  {
    value: RiskCatalogEquivalenceType.SEMANTIC_ALIAS,
    label: 'Alias semântico',
  },
] as const;

const fullTextSx = {
  color: 'text.primary',
  whiteSpace: 'pre-wrap' as const,
  wordBreak: 'break-word' as const,
};

const impactMetricsListSx = {
  m: 0,
  p: 0,
  pl: 2.5,
  listStylePosition: 'inside' as const,
  overflow: 'hidden',
  '& li': {
    py: 0.75,
    pr: 1,
    wordBreak: 'break-word' as const,
  },
};

const impactMetricsBoxSx = {
  mt: 1,
  p: 2,
  borderRadius: 1,
  bgcolor: 'action.hover',
  overflow: 'hidden',
};

type BatchCreateResult = {
  alias: RiskCatalogSearchItem;
  success: boolean;
  error?: string;
};

type SelectedAlias = {
  item: RiskCatalogSearchItem;
  allowCrossScope: boolean;
};

function formatEquivalenceType(type: RiskCatalogEquivalenceType) {
  return EQUIVALENCE_TYPE_OPTIONS.find((o) => o.value === type)?.label ?? type;
}

function formatKind(kind: RiskCatalogKind) {
  return KIND_OPTIONS.find((o) => o.value === kind)?.label ?? kind;
}

type CompanyOption = { id: string; name: string };
type RiskOption = { id: string; name: string };

const ItemCard: FC<{
  title: string;
  item: RiskCatalogSearchItem | null;
  emptyText: string;
  highlight?: 'canonical' | 'alias';
}> = ({ title, item, emptyText, highlight }) => (
  <Box
    sx={{
      p: 2,
      height: '100%',
      borderLeft: highlight ? '2px solid' : undefined,
      borderColor: highlight === 'canonical' ? 'success.main' : 'warning.main',
      pl: highlight ? 6 : 0,
    }}
  >
    <Typography color="text.primary" variant="subtitle2" gutterBottom>
      {title}
    </Typography>
    {!item ? (
      <Typography color="text.secondary">{emptyText}</Typography>
    ) : (
      <Box display="flex" flexDirection="column" gap={1}>
        <Typography color="text.primary" variant="body2" sx={fullTextSx}>
          {item.label || '(sem texto)'}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Risco: {item.riskName}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Empresa: {item.companyName}
          {item.system ? ' · Sistema' : ''}
        </Typography>
        {item.isAliasActive && (
          <Alert severity="info" sx={{ py: 0 }}>
            Já é alias ativo → {item.canonicalLabel}
          </Alert>
        )}
        <Tooltip title={item.id}>
          <Typography variant="caption" color="text.secondary">
            ID: {item.id}
          </Typography>
        </Tooltip>
      </Box>
    )}
  </Box>
);

function renderSingleImpactPreview(preview: RiskCatalogImpactPreview) {
  if (preview.kind === RiskCatalogKind.GENERATE_SOURCE) {
    const g = preview.generateSource;
    return (
      <Box sx={impactMetricsBoxSx}>
        <Box component="ul" sx={impactMetricsListSx}>
          <li>RiskFactorData com alias: {g.riskFactorDataWithAlias}</li>
          <li>RiskFactorData com canônico: {g.riskFactorDataWithCanonical}</li>
          <li>Duplicatas se migrasse: {g.riskFactorDataDuplicateIfMigrated}</li>
          <li>Vínculos M2M com alias: {g.m2mLinksWithAlias}</li>
        </Box>
      </Box>
    );
  }

  const r = preview.recMed;
  return (
    <Box sx={impactMetricsBoxSx}>
      <Box component="ul" sx={impactMetricsListSx}>
        <li>RecMedOnRiskData com alias: {r.recMedOnRiskDataWithAlias}</li>
        <li>Engs com alias: {r.engsToRiskFactorDataWithAlias}</li>
        <li>ADMs (RiskFactorData) com alias: {r.admsM2mLinksWithAlias}</li>
        <li>
          Plano de ação (RiskFactorDataRec): {r.riskFactorDataRecWithAlias}
        </li>
        <li>Medidas derivadas: {r.riskFactorDataRecDerivedMeasureWithAlias}</li>
        <li>
          Fotos de caracterização:{' '}
          {r.characterizationPhotoRecommendationsWithAlias}
        </li>
        <li>
          RiskFactorData com canônico (qualquer vínculo):{' '}
          {r.riskFactorDataWithCanonicalAnyLink}
        </li>
        <li>Duplicatas se migrasse: {r.riskFactorDataDuplicateIfMigrated}</li>
      </Box>
    </Box>
  );
}

export const RiskCatalogEquivalencesPage: FC = () => {
  const queryClient = useQueryClient();
  const { showSnackBar } = useSystemSnackbar();

  const [kind, setKind] = useState<RiskCatalogKind>(
    RiskCatalogKind.GENERATE_SOURCE,
  );
  const [company, setCompany] = useState<CompanyOption | null>(null);
  const [companyInputValue, setCompanyInputValue] = useState('');
  const [risk, setRisk] = useState<RiskOption | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [includeSystem, setIncludeSystem] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [equivalenceType, setEquivalenceType] =
    useState<RiskCatalogEquivalenceType>(
      RiskCatalogEquivalenceType.SEMANTIC_ALIAS,
    );
  const [canonicalItem, setCanonicalItem] =
    useState<RiskCatalogSearchItem | null>(null);
  const [selectedAliases, setSelectedAliases] = useState<SelectedAlias[]>([]);
  const [includeRevoked, setIncludeRevoked] = useState(false);
  const [confirmCreateOpen, setConfirmCreateOpen] = useState(false);
  const [confirmGlobalAliasOpen, setConfirmGlobalAliasOpen] = useState(false);
  const [pendingGlobalAlias, setPendingGlobalAlias] =
    useState<RiskCatalogSearchItem | null>(null);
  const [revokeTarget, setRevokeTarget] =
    useState<RiskCatalogEquivalence | null>(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [expandedEquivalenceGroups, setExpandedEquivalenceGroups] = useState<
    Set<string>
  >(() => new Set());
  const [companySearchInput, setCompanySearchInput] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [selectionMessage, setSelectionMessage] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [batchCreateResults, setBatchCreateResults] = useState<
    BatchCreateResult[] | null
  >(null);

  const { data: companiesPage, isLoading: loadingCompanies } = useFetch({
    queryKey: [
      'risk-catalog-equivalence',
      'master-companies',
      companySearchInput.trim(),
    ],
    queryFn: () =>
      queryCompanies(
        { skip: 0, take: 1000 },
        {
          findAll: true,
          search: companySearchInput.trim() || undefined,
        },
        '',
      ),
    refetchOnMount: true,
  });

  const companyOptions: CompanyOption[] = useMemo(
    () =>
      [...(companiesPage?.data ?? [])]
        .map((c) => ({
          id: c.id,
          name: (c.fantasy || c.name || '').trim(),
        }))
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [companiesPage?.data],
  );

  const { data: risksData = [], isLoading: loadingRisks } = useQueryRisks(
    1,
    { companyId: company?.id, search: null },
    500,
  );

  const riskOptions: RiskOption[] = useMemo(
    () =>
      (risksData ?? []).map((r) => ({
        id: r.id,
        name: r.name,
      })),
    [risksData],
  );

  const companyId = company?.id;
  const selectedRiskId = risk?.id;

  const searchParams = useMemo(() => {
    if (!hasSearched) return null;

    const params: {
      kind: RiskCatalogKind;
      companyId?: string;
      riskId?: string;
      search?: string;
      includeSystem: boolean;
    } = {
      kind,
      includeSystem,
    };

    if (companyId) {
      params.companyId = companyId;
      if (selectedRiskId) params.riskId = selectedRiskId;
    }
    if (appliedSearch.trim()) params.search = appliedSearch.trim();

    return params;
  }, [
    hasSearched,
    kind,
    companyId,
    selectedRiskId,
    appliedSearch,
    includeSystem,
  ]);

  const effectiveRiskId = useMemo(() => {
    if (!canonicalItem) return selectedRiskId ?? null;
    const allSameRisk = selectedAliases.every(
      (a) => a.item.riskId === canonicalItem.riskId,
    );
    if (selectedAliases.length && !allSameRisk) return null;
    return canonicalItem.riskId;
  }, [canonicalItem, selectedAliases, selectedRiskId]);

  const validSelectedAliases = useMemo(() => {
    if (!canonicalItem) return [];
    return selectedAliases.filter((alias) =>
      isAliasAcceptableForCanonical(canonicalItem, alias.item),
    );
  }, [canonicalItem, selectedAliases]);

  const validSelectedAliasItems = useMemo(
    () => validSelectedAliases.map((alias) => alias.item),
    [validSelectedAliases],
  );

  const browseParams = useMemo(
    () => ({
      kind,
      ...(companyId && selectedRiskId ? { riskId: selectedRiskId } : {}),
      includeRevoked,
    }),
    [kind, companyId, selectedRiskId, includeRevoked],
  );

  const {
    data: searchResults = [],
    isLoading: loadingSearch,
    isError: searchError,
    error: searchErrorDetail,
  } = useFetchSearchRiskCatalogItems(searchParams);

  const sortedSearchResults = useMemo(
    () =>
      sortRiskCatalogSearchResults(searchResults, company?.id, canonicalItem),
    [searchResults, company?.id, canonicalItem],
  );

  const systemCanonicalIds = useMemo(() => {
    const ids = new Set<string>();
    for (const item of sortedSearchResults) {
      if (item.system) ids.add(item.id);
    }
    if (canonicalItem?.system) ids.add(canonicalItem.id);
    return ids;
  }, [sortedSearchResults, canonicalItem]);

  const { data: equivalences = [], isLoading: loadingEquivalences } =
    useFetchBrowseRiskCatalogEquivalences(browseParams);

  const equivalenceGroups = useMemo(
    () => groupRiskCatalogEquivalences(equivalences),
    [equivalences],
  );

  const catalogItemById = useMemo(() => {
    const map = new Map<string, RiskCatalogSearchItem>();
    for (const item of sortedSearchResults) {
      map.set(item.id, item);
    }
    return map;
  }, [sortedSearchResults]);

  const toggleEquivalenceGroup = (groupKey: string) => {
    setExpandedEquivalenceGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupKey)) next.delete(groupKey);
      else next.add(groupKey);
      return next;
    });
  };

  const {
    previews: aliasPreviews,
    isLoading: loadingPreview,
    allLoaded: allPreviewsLoaded,
  } = useFetchBulkPreviewRiskCatalogEquivalenceImpact(
    canonicalItem,
    validSelectedAliasItems,
    kind,
  );

  const revokeMutation = useMutateRevokeRiskCatalogEquivalence(browseParams);

  const selectionInvalid =
    !canonicalItem ||
    validSelectedAliases.length === 0 ||
    !effectiveRiskId ||
    Boolean(canonicalItem?.isAliasActive) ||
    validSelectedAliases.length !== selectedAliases.length;

  const canConfirm =
    !selectionInvalid && allPreviewsLoaded && !loadingPreview && !isCreating;

  const invalidateCatalogQueries = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['risk-catalog-equivalence', 'search'],
      }),
      queryClient.invalidateQueries({
        queryKey: riskCatalogEquivalenceQueryKeys.browse(browseParams),
      }),
      queryClient.invalidateQueries({
        queryKey: ['risk-catalog-equivalence', 'impact-preview'],
      }),
    ]);
  };

  const resetSelection = () => {
    setCanonicalItem(null);
    setSelectedAliases([]);
    setSelectionMessage(null);
    setBatchCreateResults(null);
    setPendingGlobalAlias(null);
    setConfirmGlobalAliasOpen(false);
  };

  const handleApplySearch = () => {
    setAppliedSearch(searchInput.trim());
    setHasSearched(true);
    resetSelection();
  };

  const handleClearCompany = () => {
    setCompany(null);
    setCompanyInputValue('');
    setCompanySearchInput('');
    setRisk(null);
    resetSelection();
  };

  const handleCompanyInputChange = (
    _: React.SyntheticEvent,
    newInputValue: string,
    reason: AutocompleteInputChangeReason,
  ) => {
    if (reason === 'reset') {
      if (!company) setCompanyInputValue('');
      return;
    }

    setCompanyInputValue(newInputValue);
    setCompanySearchInput(newInputValue);

    if (reason === 'clear' || newInputValue === '') {
      setCompany(null);
      setRisk(null);
    }
  };

  const handleCompanyChange = (
    _: React.SyntheticEvent,
    value: CompanyOption | null,
  ) => {
    setCompany(value);
    setCompanyInputValue(value?.name ?? '');
    setCompanySearchInput(value?.name ?? '');
    setRisk(null);
    resetSelection();
  };

  const handleSelectCanonical = (item: RiskCatalogSearchItem) => {
    if (item.isAliasActive) return;

    const incompatibleAlias = selectedAliases.find(
      (alias) => !isAliasAcceptableForCanonical(item, alias.item),
    );
    if (incompatibleAlias) {
      setSelectionMessage(
        getCatalogScopeBlockReason(item, incompatibleAlias.item) ??
          'Alias selecionado incompatível com o novo canônico.',
      );
      return;
    }

    setSelectionMessage(null);
    setCanonicalItem(item);
    setSelectedAliases((prev) =>
      prev.map((alias) => ({
        item: alias.item,
        allowCrossScope: canAddAsGlobalAlias(item, alias.item),
      })),
    );
    setBatchCreateResults(null);
  };

  const handleAddAlias = (item: RiskCatalogSearchItem) => {
    if (!canonicalItem) {
      setSelectionMessage('Selecione primeiro um item canônico.');
      return;
    }

    const blockReason = getCatalogScopeBlockReason(canonicalItem, item);
    if (blockReason) {
      setSelectionMessage(blockReason);
      return;
    }

    if (selectedAliases.some((alias) => alias.item.id === item.id)) return;

    setSelectionMessage(null);
    setSelectedAliases((prev) => [...prev, { item, allowCrossScope: false }]);
    setBatchCreateResults(null);
  };

  const handleRequestGlobalAlias = (item: RiskCatalogSearchItem) => {
    if (!canonicalItem) {
      setSelectionMessage('Selecione primeiro um item canônico.');
      return;
    }

    if (!canAddAsGlobalAlias(canonicalItem, item)) {
      setSelectionMessage(
        getCatalogScopeBlockReason(canonicalItem, item) ??
          'Item não elegível para equivalência global.',
      );
      return;
    }

    if (selectedAliases.some((alias) => alias.item.id === item.id)) return;

    setPendingGlobalAlias(item);
    setConfirmGlobalAliasOpen(true);
  };

  const handleConfirmGlobalAlias = () => {
    if (!pendingGlobalAlias) return;

    setSelectedAliases((prev) => [
      ...prev,
      { item: pendingGlobalAlias, allowCrossScope: true },
    ]);
    setPendingGlobalAlias(null);
    setConfirmGlobalAliasOpen(false);
    setSelectionMessage(null);
    setBatchCreateResults(null);
  };

  const handleRemoveAlias = (itemId: string) => {
    setSelectedAliases((prev) =>
      prev.filter((alias) => alias.item.id !== itemId),
    );
    setSelectionMessage(null);
    setBatchCreateResults(null);
  };

  const handleOpenConfirm = () => {
    setBatchCreateResults(null);
    setConfirmCreateOpen(true);
  };

  const handleCreate = async () => {
    if (
      !canonicalItem ||
      !effectiveRiskId ||
      validSelectedAliases.length === 0
    ) {
      return;
    }

    setIsCreating(true);
    setBatchCreateResults(null);

    const results: BatchCreateResult[] = [];

    for (const alias of validSelectedAliases) {
      try {
        await createRiskCatalogEquivalence({
          kind,
          equivalenceType,
          riskId: effectiveRiskId,
          canonicalId: canonicalItem.id,
          aliasId: alias.item.id,
          allowCrossScope: alias.allowCrossScope || undefined,
          metadata: alias.allowCrossScope
            ? {
                source: 'master-ui-catalog-global-equivalence',
                crossScope: true,
                globalEquivalence: true,
              }
            : { source: 'master-ui-catalog-consolidation' },
        });
        results.push({ alias: alias.item, success: true });
      } catch (error) {
        results.push({
          alias: alias.item,
          success: false,
          error: formatRiskCatalogEquivalenceError(error),
        });
      }
    }

    setBatchCreateResults(results);
    setIsCreating(false);

    const succeeded = results.filter((r) => r.success);
    const failed = results.filter((r) => !r.success);

    if (succeeded.length) {
      await invalidateCatalogQueries();
      setSelectedAliases((prev) =>
        prev.filter(
          (alias) =>
            !succeeded.some((result) => result.alias.id === alias.item.id),
        ),
      );
      showSnackBar(
        succeeded.length === 1
          ? 'Equivalência registrada com sucesso'
          : `${succeeded.length} equivalências registradas com sucesso`,
        { type: 'success' },
      );
    }

    if (!failed.length) {
      setConfirmCreateOpen(false);
      setSelectionMessage(null);
    } else if (!succeeded.length) {
      setSelectionMessage(
        failed.length === 1
          ? (failed[0].error ?? 'Não foi possível registrar a equivalência.')
          : 'Nenhuma equivalência foi registrada. Veja os detalhes abaixo.',
      );
    } else {
      setSelectionMessage(
        `${succeeded.length} registrada(s), ${failed.length} com erro. Veja os detalhes.`,
      );
    }
  };

  const handleRevoke = async () => {
    if (!revokeTarget || !revokeReason.trim()) return;
    try {
      await revokeMutation.mutateAsync({
        id: revokeTarget.id,
        revokeReason: revokeReason.trim(),
      });
      setRevokeTarget(null);
      setRevokeReason('');
    } catch {
      // Erro exibido via snackbar do hook de mutação.
    }
  };

  return (
    <SAuthShow roles={[RoleEnum.MASTER]}>
      <Box
        display="flex"
        flexDirection="column"
        gap={8}
        sx={{
          color: 'text.primary',
          '& .MuiFormControlLabel-label': { color: 'text.primary' },
        }}
      >
        <SToolbarBar
          sx={{ width: '100%' }}
          search={
            <TextField
              fullWidth
              size="small"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleApplySearch()}
              placeholder="Busca global ou restrita à empresa selecionada"
              sx={toolbarSearchFieldSx}
              inputProps={{ 'aria-label': 'Busca por texto' }}
            />
          }
        >
          <SToolbarFilterSelect
            label="Catálogo"
            value={kind}
            allValue={RiskCatalogKind.GENERATE_SOURCE}
            allLabel="Fonte Geradora"
            options={KIND_OPTIONS.filter(
              (o) => o.value !== RiskCatalogKind.GENERATE_SOURCE,
            ).map((o) => ({
              value: o.value,
              label: o.label,
            }))}
            onChange={(value) => {
              setKind(value);
              resetSelection();
              setHasSearched(false);
            }}
          />
          <Badge
            color="primary"
            badgeContent={
              (company ? 1 : 0) + (risk ? 1 : 0) + (includeSystem ? 0 : 1)
            }
            invisible={!company && !risk && includeSystem}
          >
            <SActionButton
              appearance="command"
              startIcon={<FilterAltOutlinedIcon />}
              onClick={() => setFiltersOpen(true)}
            >
              Filtros
            </SActionButton>
          </Badge>
          <Divider orientation="vertical" flexItem />
          <SActionButton
            appearance="command"
            startIcon={<SearchOutlinedIcon />}
            onClick={handleApplySearch}
          >
            Buscar
          </SActionButton>
        </SToolbarBar>
        <Box>
          <Typography variant="body2" color="text.secondary">
            Consolidação de itens duplicados ou semanticamente equivalentes no
            catálogo de fontes geradoras e recomendações.
          </Typography>
        </Box>

        <Alert severity="warning">
          Equivalência semântica exige validação humana. Documentos já emitidos
          (PGR, etc.) não são alterados. Nesta fase, vínculos antigos não são
          migrados — a equivalência orienta novos vínculos e o dedupe futuro da
          IA.
        </Alert>

        <Box sx={{ p: 2 }}>
          <Dialog
            sx={{
              color: 'text.primary',
              '& .MuiFormControlLabel-label': { color: 'text.primary' },
            }}
            open={filtersOpen}
            onClose={() => setFiltersOpen(false)}
            fullWidth
            maxWidth="sm"
          >
            <DialogTitle sx={{ color: 'text.primary' }}>Filtros</DialogTitle>
            <DialogContent>
              <Box display="flex" flexDirection="column" gap={2} pt={1}>
                <Autocomplete
                  options={companyOptions}
                  value={company}
                  inputValue={companyInputValue}
                  loading={loadingCompanies}
                  getOptionLabel={(o) => o.name}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  onInputChange={handleCompanyInputChange}
                  onChange={handleCompanyChange}
                  noOptionsText="Sem opções"
                  renderInput={(params) => (
                    <SInput
                      textFieldProps={params}
                      label="Empresa (opcional para Master)"
                      placeholder="Vazio = busca global"
                      fullWidth
                    />
                  )}
                />
                <SActionButton
                  appearance="command"
                  onClick={handleClearCompany}
                  disabled={!company && !companyInputValue}
                >
                  Limpar empresa
                </SActionButton>
                <SAutocompleteSelect
                  label="Risco (opcional para busca)"
                  options={company ? riskOptions : []}
                  loading={loadingRisks}
                  value={risk}
                  getOptionLabel={(o) => o.name}
                  onChange={(_, value) => {
                    setRisk(value);
                    resetSelection();
                  }}
                  placeholder={
                    company
                      ? 'Filtrar por risco (opcional)'
                      : 'Selecione empresa para filtrar riscos'
                  }
                  inputProps={{ disabled: !company }}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={includeSystem}
                      onChange={(e) => setIncludeSystem(e.target.checked)}
                    />
                  }
                  label="Incluir itens de sistema"
                />
              </Box>
            </DialogContent>
            <SModalButtons
              onClose={() => setFiltersOpen(false)}
              buttons={[
                {
                  text: 'Fechar',
                  onClick: () => setFiltersOpen(false),
                },
              ]}
            />
          </Dialog>
          {company ? (
            <Alert severity="info" sx={{ mt: 2 }}>
              Busca restrita à empresa selecionada.
            </Alert>
          ) : (
            <Alert severity="info" sx={{ mt: 2 }}>
              Busca global em todas as empresas visíveis ao Master.
            </Alert>
          )}
          {hasSearched && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 1, display: 'block' }}
            >
              Parâmetros da última busca: tipo{' '}
              {KIND_OPTIONS.find((o) => o.value === kind)?.label ?? kind}
              {' · '}
              empresa {company?.name ?? 'todas'}
              {' · '}
              risco {company && risk ? risk.name : 'qualquer'}
              {appliedSearch.trim() ? ` · texto “${appliedSearch.trim()}”` : ''}
              {includeSystem ? ' · inclui sistema' : ' · sem itens de sistema'}
            </Typography>
          )}
        </Box>

        <Box sx={{ p: 2 }}>
          <Typography color="text.primary" variant="subtitle1" gutterBottom>
            Resultados da busca
            {loadingSearch
              ? ' (carregando…)'
              : ` (${sortedSearchResults.length})`}
          </Typography>
          {searchError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Falha na busca:{' '}
              {formatRiskCatalogEquivalenceError(searchErrorDetail) ||
                'erro desconhecido'}
            </Alert>
          )}
          {!hasSearched && (
            <Typography color="text.secondary">
              Clique em Buscar para listar itens do catálogo.
            </Typography>
          )}
          {!canonicalItem &&
            sortedSearchResults.some((item) => item.system) &&
            hasSearched && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Itens de sistema aparecem primeiro e são o canônico preferencial
                para consolidação global.
              </Alert>
            )}
          <Box display="flex" flexDirection="column" gap={2}>
            {sortedSearchResults.map((item) => {
              const isCanonical = canonicalItem?.id === item.id;
              const selectedAlias = selectedAliases.find(
                (alias) => alias.item.id === item.id,
              );
              const isSelectedAlias = Boolean(selectedAlias);
              const scopeBlockReason = canonicalItem
                ? getCatalogScopeBlockReason(canonicalItem, item)
                : null;
              const canAdd =
                canonicalItem &&
                !isCanonical &&
                !item.isAliasActive &&
                canAddAsAlias(canonicalItem, item);
              const canAddGlobal =
                canonicalItem &&
                !isCanonical &&
                !item.isAliasActive &&
                !isSelectedAlias &&
                canAddAsGlobalAlias(canonicalItem, item);

              return (
                <Box
                  key={item.id}
                  sx={{
                    p: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    borderLeft:
                      isCanonical || isSelectedAlias ? '2px solid' : undefined,
                    borderLeftColor: isCanonical
                      ? 'success.main'
                      : 'warning.main',
                  }}
                >
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    gap={2}
                    flexWrap="wrap"
                  >
                    <Box flex={1} minWidth={0}>
                      <Box display="flex" flexWrap="wrap" gap={0.5} mb={0.5}>
                        {item.system && (
                          <Chip
                            size="small"
                            color="primary"
                            label="Sistema / Canônico preferencial"
                          />
                        )}
                        {selectedAlias?.allowCrossScope && (
                          <Chip
                            size="small"
                            color="secondary"
                            label="Alias global selecionado"
                          />
                        )}
                      </Box>
                      <Typography
                        color="text.primary"
                        variant="body1"
                        sx={fullTextSx}
                      >
                        {item.label || '(sem texto)'}
                      </Typography>
                      <Typography
                        color="text.primary"
                        variant="caption"
                        display="block"
                      >
                        {item.riskName} · {item.companyName}
                        {item.system ? ' · Sistema' : ''}
                      </Typography>
                      {item.isAliasActive && (
                        <Chip
                          size="small"
                          color="info"
                          label={`Alias ativo → ${item.canonicalLabel}`}
                          sx={{ mt: 1 }}
                        />
                      )}
                      {scopeBlockReason &&
                        !item.isAliasActive &&
                        !isCanonical && (
                          <Chip
                            size="small"
                            color="warning"
                            variant="outlined"
                            label={scopeBlockReason}
                            title={scopeBlockReason}
                            sx={{
                              mt: 1,
                              maxWidth: '100%',
                              height: 'auto',
                              '& .MuiChip-label': {
                                whiteSpace: 'normal',
                                py: 0.5,
                              },
                            }}
                          />
                        )}
                      <Tooltip title={item.id}>
                        <Typography variant="caption" color="text.secondary">
                          ID: {item.id}
                        </Typography>
                      </Tooltip>
                    </Box>
                    <Box
                      display="flex"
                      gap={1}
                      alignItems="flex-start"
                      flexWrap="wrap"
                    >
                      <SActionButton
                        size="small"
                        appearance={isCanonical ? 'brand-light' : 'glass'}
                        disabled={item.isAliasActive}
                        onClick={() => handleSelectCanonical(item)}
                      >
                        Canônico
                      </SActionButton>
                      {isSelectedAlias ? (
                        <SActionButton
                          size="small"
                          onClick={() => handleRemoveAlias(item.id)}
                        >
                          Remover alias
                        </SActionButton>
                      ) : (
                        <>
                          <SActionButton
                            size="small"
                            disabled={
                              !canonicalItem ||
                              isCanonical ||
                              item.isAliasActive ||
                              !canAdd
                            }
                            onClick={() => handleAddAlias(item)}
                          >
                            Adicionar alias
                          </SActionButton>
                          {canAddGlobal && (
                            <SActionButton
                              size="small"
                              onClick={() => handleRequestGlobalAlias(item)}
                            >
                              Adicionar alias global
                            </SActionButton>
                          )}
                        </>
                      )}
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        <Box sx={{ p: 2 }}>
          <Typography color="text.primary" variant="subtitle1" gutterBottom>
            Par selecionado
          </Typography>
          {selectionMessage && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {selectionMessage}
            </Alert>
          )}
          {canonicalItem?.system && (
            <Alert severity="info" sx={{ mb: 2 }}>
              {RISK_CATALOG_SYSTEM_CANONICAL_INFO}
            </Alert>
          )}
          {canonicalItem && selectedAliases.length === 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>
              Canônico selecionado. Use &quot;Adicionar alias&quot; nos
              resultados para montar um lote.
            </Alert>
          )}
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <ItemCard
                title="Canônico"
                item={canonicalItem}
                emptyText="Selecione um item como canônico"
                highlight="canonical"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ p: 2, height: '100%' }}>
                <Typography
                  color="text.primary"
                  variant="subtitle2"
                  gutterBottom
                >
                  Aliases selecionados ({selectedAliases.length})
                </Typography>
                {selectedAliases.length === 0 ? (
                  <Typography color="text.secondary">
                    Nenhum alias selecionado.
                  </Typography>
                ) : (
                  <List dense disablePadding>
                    {selectedAliases.map((alias) => {
                      const blockReason = canonicalItem
                        ? isAliasAcceptableForCanonical(
                            canonicalItem,
                            alias.item,
                          )
                          ? null
                          : getCatalogScopeBlockReason(
                              canonicalItem,
                              alias.item,
                            )
                        : null;
                      return (
                        <ListItem
                          key={alias.item.id}
                          secondaryAction={
                            <IconButton
                              edge="end"
                              aria-label="Remover alias"
                              onClick={() => handleRemoveAlias(alias.item.id)}
                            >
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          }
                          sx={{ alignItems: 'flex-start', px: 0 }}
                        >
                          <ListItemText
                            primary={alias.item.label}
                            secondary={
                              <>
                                {alias.item.companyName}
                                {alias.item.system ? ' · Sistema' : ''}
                                {alias.allowCrossScope ? ' · Global' : ''}
                                {blockReason && (
                                  <Typography
                                    component="span"
                                    variant="caption"
                                    color="error"
                                    display="block"
                                  >
                                    {blockReason}
                                  </Typography>
                                )}
                              </>
                            }
                            primaryTypographyProps={{ sx: fullTextSx }}
                            secondaryTypographyProps={{
                              color: 'text.secondary',
                            }}
                          />
                        </ListItem>
                      );
                    })}
                  </List>
                )}
              </Box>
            </Grid>
          </Grid>

          <Box mt={2}>
            <FormControl>
              <Typography color="text.primary" variant="subtitle2" gutterBottom>
                Tipo de equivalência
              </Typography>
              <RadioGroup
                row
                value={equivalenceType}
                onChange={(e) =>
                  setEquivalenceType(
                    e.target.value as RiskCatalogEquivalenceType,
                  )
                }
              >
                {EQUIVALENCE_TYPE_OPTIONS.map((o) => (
                  <FormControlLabel
                    key={o.value}
                    value={o.value}
                    control={<Radio />}
                    label={o.label}
                  />
                ))}
              </RadioGroup>
            </FormControl>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Typography color="text.primary" variant="subtitle2" gutterBottom>
            Preview de impacto
          </Typography>
          {selectionInvalid && !selectionMessage && (
            <Typography color="text.secondary">
              Selecione canônico e ao menos um alias compatível (mesmo risco;
              escopo normal ou equivalência global Master) para carregar o
              preview.
            </Typography>
          )}
          {loadingPreview && (
            <Typography color="text.primary">Calculando impacto…</Typography>
          )}
          {aliasPreviews.map((preview) => {
            const selected = selectedAliases.find(
              (alias) => alias.item.id === preview.alias.id,
            );
            return (
              <Box
                key={preview.alias.id}
                sx={{
                  p: 2,
                  mt: 2,
                  overflow: 'hidden',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography
                  color="text.primary"
                  variant="subtitle2"
                  gutterBottom
                  sx={fullTextSx}
                >
                  Alias: {preview.alias.label}
                  {selected?.allowCrossScope ? ' (global)' : ''}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mb: 1 }}
                >
                  {preview.alias.companyName}
                  {preview.alias.system ? ' · Sistema' : ''}
                </Typography>
                {preview.isLoading && (
                  <Typography color="text.primary" variant="body2">
                    Calculando…
                  </Typography>
                )}
                {preview.isError && (
                  <Alert severity="error">
                    {formatRiskCatalogEquivalenceError(preview.error)}
                  </Alert>
                )}
                {preview.data && renderSingleImpactPreview(preview.data)}
              </Box>
            );
          })}
          {allPreviewsLoaded && validSelectedAliases.length > 0 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Nesta fase, nenhum vínculo antigo será migrado. A equivalência
              passa a orientar novos vínculos e dedupe futuro.
            </Alert>
          )}
          {validSelectedAliases.some((alias) => alias.allowCrossScope) && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Há alias(es) global(is) no lote. A confirmação registrará
              equivalência cross-company apenas para esses itens.
            </Alert>
          )}

          <Box mt={2}>
            <SActionButton
              appearance="brand-heavy"
              disabled={!canConfirm}
              onClick={handleOpenConfirm}
            >
              Confirmar equivalência
              {validSelectedAliases.length > 1
                ? ` (${validSelectedAliases.length})`
                : ''}
            </SActionButton>
          </Box>
        </Box>

        <Box sx={{ p: 2 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={1}
            mb={2}
          >
            <Typography color="text.primary" variant="subtitle1">
              Equivalências registradas
              {loadingEquivalences ? ' (carregando…)' : ''}
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={includeRevoked}
                  onChange={(e) => setIncludeRevoked(e.target.checked)}
                />
              }
              label="Incluir revogadas"
            />
          </Box>
          <Box display="flex" flexDirection="column" gap={2}>
            {equivalenceGroups.map((group) => {
              const isExpanded = expandedEquivalenceGroups.has(group.key);
              const isSystemCanonical = systemCanonicalIds.has(
                group.canonicalId,
              );

              return (
                <Box
                  key={group.key}
                  sx={{
                    p: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    gap={2}
                    flexWrap="wrap"
                    alignItems="flex-start"
                  >
                    <Box flex={1} minWidth={0}>
                      <Box
                        display="flex"
                        flexWrap="wrap"
                        gap={0.5}
                        mb={1}
                        alignItems="center"
                      >
                        <Chip size="small" label={formatKind(group.kind)} />
                        <Chip
                          size="small"
                          label={formatEquivalenceType(group.equivalenceType)}
                        />
                        {isSystemCanonical && (
                          <Chip size="small" color="primary" label="Sistema" />
                        )}
                        {group.hasGlobalEquivalence && (
                          <Chip
                            size="small"
                            color="warning"
                            label="Equivalência global"
                            sx={{ fontWeight: 700 }}
                          />
                        )}
                        {group.allRevoked && (
                          <Chip size="small" color="default" label="Revogada" />
                        )}
                        {!group.allRevoked && group.hasRevoked && (
                          <Chip
                            size="small"
                            color="default"
                            label="Inclui revogadas"
                          />
                        )}
                      </Box>

                      <Box
                        sx={{
                          p: 1.5,
                          mb: 1,
                          borderLeft: '2px solid',
                          borderColor: 'success.main',
                          pl: 6,
                        }}
                      >
                        <Typography
                          color="text.primary"
                          variant="caption"
                          sx={(theme) => ({
                            color:
                              theme.palette.mode === 'dark'
                                ? theme.palette.success.light
                                : theme.palette.success.dark,
                          })}
                          fontWeight={600}
                        >
                          Canônico
                        </Typography>
                        <Typography
                          color="text.primary"
                          variant="body2"
                          sx={fullTextSx}
                        >
                          {group.canonicalLabel}
                        </Typography>
                      </Box>

                      <Typography variant="body2" color="text.secondary">
                        {group.aliasCount}{' '}
                        {group.aliasCount === 1
                          ? 'alias vinculado'
                          : 'aliases vinculados'}
                      </Typography>
                    </Box>

                    <SActionButton
                      size="small"
                      startIcon={
                        isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />
                      }
                      onClick={() => toggleEquivalenceGroup(group.key)}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      {isExpanded ? 'Recolher' : 'Expandir'}
                    </SActionButton>
                  </Box>

                  {isExpanded && (
                    <Box display="flex" flexDirection="column" gap={1.5} mt={2}>
                      {group.aliases.map((eq) => {
                        const aliasGlobal = isEquivalenceItemGlobal(eq);
                        const aliasCompany = catalogItemById.get(
                          eq.aliasId,
                        )?.companyName;

                        return (
                          <Box
                            key={eq.id}
                            sx={{
                              p: 1.5,
                              borderLeft: '2px solid',
                              borderColor: aliasGlobal
                                ? 'warning.main'
                                : 'divider',
                              pl: 6,
                            }}
                          >
                            <Box
                              display="flex"
                              justifyContent="space-between"
                              gap={2}
                              flexWrap="wrap"
                              alignItems="flex-start"
                            >
                              <Box flex={1} minWidth={0}>
                                <Box
                                  display="flex"
                                  flexWrap="wrap"
                                  gap={0.5}
                                  mb={0.5}
                                >
                                  <Chip
                                    size="small"
                                    color="warning"
                                    variant="outlined"
                                    label="Alias"
                                  />
                                  {aliasGlobal && (
                                    <Chip
                                      size="small"
                                      color="warning"
                                      label="Global"
                                    />
                                  )}
                                  {eq.revokedAt && (
                                    <Chip
                                      size="small"
                                      color="default"
                                      label="Revogada"
                                    />
                                  )}
                                </Box>
                                <Typography
                                  color="text.primary"
                                  variant="body2"
                                  sx={fullTextSx}
                                >
                                  {eq.aliasLabel}
                                </Typography>
                                {aliasCompany && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    display="block"
                                  >
                                    Empresa: {aliasCompany}
                                  </Typography>
                                )}
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  display="block"
                                  sx={{ mt: 0.5 }}
                                >
                                  Confirmada em:{' '}
                                  {eq.confirmedAt
                                    ? new Date(eq.confirmedAt).toLocaleString(
                                        'pt-BR',
                                      )
                                    : '—'}
                                </Typography>
                                {eq.revokedAt && (
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    display="block"
                                  >
                                    Revogada em:{' '}
                                    {new Date(eq.revokedAt).toLocaleString(
                                      'pt-BR',
                                    )}
                                    {eq.revokeReason
                                      ? ` — ${eq.revokeReason}`
                                      : ''}
                                  </Typography>
                                )}
                              </Box>
                              {!eq.revokedAt && (
                                <Button
                                  size="small"
                                  color="error"
                                  onClick={() => {
                                    setRevokeTarget(eq);
                                    setRevokeReason('');
                                  }}
                                >
                                  Revogar
                                </Button>
                              )}
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                  )}
                </Box>
              );
            })}
            {!loadingEquivalences && equivalenceGroups.length === 0 && (
              <Typography color="text.secondary">
                Nenhuma equivalência encontrada para os filtros atuais.
              </Typography>
            )}
          </Box>
        </Box>

        <Dialog
          sx={{
            color: 'text.primary',
            '& .MuiFormControlLabel-label': { color: 'text.primary' },
          }}
          open={confirmCreateOpen}
          onClose={() => !isCreating && setConfirmCreateOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle sx={{ color: 'text.primary' }}>
            Confirmar equivalência
            {validSelectedAliases.length > 1
              ? ` (${validSelectedAliases.length} aliases)`
              : ''}
          </DialogTitle>
          <DialogContent>
            <Typography color="text.primary" gutterBottom>
              Registrar {validSelectedAliases.length}{' '}
              {validSelectedAliases.length === 1 ? 'alias' : 'aliases'}{' '}
              apontando para o canônico?
            </Typography>
            <Typography
              color="text.primary"
              variant="body2"
              sx={{ ...fullTextSx, mt: 1 }}
            >
              <strong>Canônico:</strong> {canonicalItem?.label}
            </Typography>
            <List dense>
              {validSelectedAliases.map((alias) => (
                <ListItem key={alias.item.id} disableGutters>
                  <ListItemText
                    primary={alias.item.label}
                    secondary={`${alias.item.companyName}${
                      alias.item.system ? ' · Sistema' : ''
                    }${alias.allowCrossScope ? ' · Global' : ''}`}
                    primaryTypographyProps={{ sx: fullTextSx }}
                    secondaryTypographyProps={{ color: 'text.secondary' }}
                  />
                </ListItem>
              ))}
            </List>
            <Alert severity="warning" sx={{ mt: 2 }}>
              Vínculos existentes não serão migrados nesta fase.
            </Alert>
            {validSelectedAliases.some((alias) => alias.allowCrossScope) && (
              <Alert severity="warning" sx={{ mt: 1 }}>
                {RISK_CATALOG_GLOBAL_EQUIVALENCE_CONFIRM_MESSAGE}
              </Alert>
            )}
            {batchCreateResults && (
              <Box mt={2} display="flex" flexDirection="column" gap={1}>
                {batchCreateResults.map((result) => (
                  <Alert
                    key={result.alias.id}
                    severity={result.success ? 'success' : 'error'}
                  >
                    <Typography
                      color="text.primary"
                      variant="body2"
                      sx={fullTextSx}
                    >
                      {result.alias.label}
                    </Typography>
                    {result.success
                      ? 'Registrado com sucesso.'
                      : (result.error ?? 'Erro ao registrar.')}
                  </Alert>
                ))}
              </Box>
            )}
          </DialogContent>
          <SModalButtons
            sx={{ p: 6 }}
            buttons={[
              {
                text: batchCreateResults ? 'Fechar' : 'Cancelar',
                onClick: () => setConfirmCreateOpen(false),
                disabled: isCreating,
              },
              ...(!batchCreateResults
                ? [
                    {
                      text: isCreating ? 'Registrando…' : 'Confirmar',
                      onClick: handleCreate,
                      disabled: isCreating,
                    },
                  ]
                : []),
            ]}
          />
        </Dialog>

        <Dialog
          sx={{
            color: 'text.primary',
            '& .MuiFormControlLabel-label': { color: 'text.primary' },
          }}
          open={confirmGlobalAliasOpen}
          onClose={() => {
            setConfirmGlobalAliasOpen(false);
            setPendingGlobalAlias(null);
          }}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ color: 'text.primary' }}>
            Adicionar alias global
          </DialogTitle>
          <DialogContent>
            <Typography color="text.primary" gutterBottom>
              Incluir este item de outra empresa como alias global do canônico?
            </Typography>
            <Typography
              color="text.primary"
              variant="body2"
              sx={{ ...fullTextSx, mt: 1 }}
            >
              <strong>Canônico:</strong> {canonicalItem?.label}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {canonicalItem?.companyName}
            </Typography>
            <Typography
              color="text.primary"
              variant="body2"
              sx={{ ...fullTextSx, mt: 1 }}
            >
              <strong>Alias:</strong> {pendingGlobalAlias?.label}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {pendingGlobalAlias?.companyName}
            </Typography>
            <Alert severity="warning" sx={{ mt: 2 }}>
              {RISK_CATALOG_GLOBAL_EQUIVALENCE_CONFIRM_MESSAGE}
            </Alert>
          </DialogContent>
          <SModalButtons
            sx={{ p: 6 }}
            buttons={[
              {
                text: 'Cancelar',
                onClick: () => {
                  setConfirmGlobalAliasOpen(false);
                  setPendingGlobalAlias(null);
                },
              },
              {
                text: 'Confirmar alias global',
                onClick: handleConfirmGlobalAlias,
              },
            ]}
          />
        </Dialog>

        <Dialog
          sx={{
            color: 'text.primary',
            '& .MuiFormControlLabel-label': { color: 'text.primary' },
          }}
          open={Boolean(revokeTarget)}
          onClose={() => setRevokeTarget(null)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ color: 'text.primary' }}>
            Revogar equivalência
          </DialogTitle>
          <DialogContent>
            <Typography color="text.primary" gutterBottom>
              Revogar equivalência entre &quot;{revokeTarget?.aliasLabel}&quot;
              e &quot;{revokeTarget?.canonicalLabel}&quot;?
            </Typography>
            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Motivo da revogação"
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <SModalButtons
            sx={{ p: 6 }}
            buttons={[
              { text: 'Cancelar', onClick: () => setRevokeTarget(null) },
              {
                text: 'Revogar',
                color: 'error',
                disabled: !revokeReason.trim() || revokeMutation.isPending,
                onClick: handleRevoke,
              },
            ]}
          />
        </Dialog>
      </Box>
    </SAuthShow>
  );
};
