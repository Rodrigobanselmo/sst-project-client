import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import {
  riskSubTypeSurfaceSx,
  riskSubTypeDialogSx,
} from './risk-sub-type-presentation.styles';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { SToolbarFilterSelect } from '@v2/components/atoms/SToolbarBar/SToolbarFilterSelect';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import { STablePagination } from '@v2/components/organisms/STable/addons/addons-table/STablePagination/STablePagination';
import AddIcon from '@mui/icons-material/Add';
import DoneIcon from '@mui/icons-material/Done';
import ClearIcon from '@mui/icons-material/Clear';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import RadioButtonUncheckedRounded from '@mui/icons-material/RadioButtonUncheckedRounded';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import { FC, useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Checkbox,
  Dialog,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { buildMasterAiRequestOverrides } from '@v2/components/molecules/AiActionButtonGroup/build-master-ai-request-overrides.util';
import type { SystemAiMasterConfig } from '@v2/components/molecules/AiActionButtonGroup/system-ai-master-config.types';
import { persistKeys } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { RiskTypeEnum } from '@v2/models/security/enums/risk-type.enum';
import { useFetchBrowseCurationRisks } from '@v2/services/security/risk/sub-type/risk-subtype-curation/hooks/useFetchBrowseCurationRisks';
import {
  useMutateBulkAssignRiskSubtype,
  useMutateBulkClearRiskSubtype,
} from '@v2/services/security/risk/sub-type/risk-subtype-curation/hooks/useMutateRiskSubtypeCuration';
import { RiskSubtypeCurationFilterEnum } from '@v2/services/security/risk/sub-type/risk-subtype-curation/risk-subtype-curation.types';
import { useFetchBrowseRiskSubTypesMaster } from '@v2/services/security/risk/sub-type/risk-sub-type-master/hooks/useFetchBrowseRiskSubTypesMaster';
import {
  useMutateCreateRiskSubTypeMaster,
  useMutateUpdateRiskSubTypeMaster,
} from '@v2/services/security/risk/sub-type/risk-sub-type-master/hooks/useMutateRiskSubTypeMaster';
import type { IRiskSubTypeMasterItem } from '@v2/services/security/risk/sub-type/risk-sub-type-master/risk-sub-type-master.types';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { RiskEnum, RiskMap } from 'project/enum/risk.enums';
import { RoleEnum } from 'project/enum/roles.enums';
import { StatusEnum } from 'project/enum/status.enum';

import { RiskSubTypeFormModal } from './components/RiskSubTypeFormModal';
import { RiskSubTypeAiSuggestReviewModal } from './components/RiskSubTypeAiSuggestReviewModal';
import { RiskSubtypeCurationAiConfigDialog } from './components/RiskSubtypeCurationAiConfigDialog';
import { RiskSubTypeCompactListItem } from './components/RiskSubTypeCompactListItem';
import { useMutateSuggestRiskSubtypeCandidates } from '@v2/services/security/risk/sub-type/risk-subtype-curation/hooks/useMutateSuggestRiskSubtypeCandidates';
import type { ISuggestRiskSubtypeCandidatesResponse } from '@v2/services/security/risk/sub-type/risk-subtype-curation/risk-subtype-curation.types';
import {
  canEnableAiSuggestButton,
  formatAiSuggestErrorMessage,
  mergeSuggestBatchResponses,
} from './utils/risk-subtype-curation-ai.utils';

const ALL = 'ALL';

export const RiskSubTypeCurationPage: FC = () => {
  const { isAuthSuccess } = useAuthShow();
  const canAccess = isAuthSuccess({ roles: [RoleEnum.MASTER] });
  const [riskType, setRiskType] = useState<RiskTypeEnum>(RiskTypeEnum.QUI);
  const [subtypeSearch, setSubtypeSearch] = useState('');
  const [riskSearch, setRiskSearch] = useState('');
  const [riskPage, setRiskPage] = useState(1);
  const [riskStatus, setRiskStatus] = useState<StatusEnum | typeof ALL>(ALL);
  const [onlyPcmso, setOnlyPcmso] = useState(true);
  const [subtypeFilter, setSubtypeFilter] = useState<
    RiskSubtypeCurationFilterEnum | typeof ALL
  >(ALL);
  const [filterSubtypeId, setFilterSubtypeId] = useState<number | ''>('');
  const [selectedSubtypeId, setSelectedSubtypeId] = useState<number | ''>('');
  const [selectedRiskIds, setSelectedRiskIds] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingSubtype, setEditingSubtype] =
    useState<IRiskSubTypeMasterItem | null>(null);
  const [confirmAssignOpen, setConfirmAssignOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [lastBulkResult, setLastBulkResult] = useState<string | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiSuggestData, setAiSuggestData] =
    useState<ISuggestRiskSubtypeCandidatesResponse | null>(null);
  const [aiSuggestError, setAiSuggestError] = useState<string | null>(null);
  const [pendingAiApplyIds, setPendingAiApplyIds] = useState<string[]>([]);
  const [expandedSubtypeId, setExpandedSubtypeId] = useState<number | null>(
    null,
  );
  const [aiConfigDialogOpen, setAiConfigDialogOpen] = useState(false);
  const [aiMasterConfig, setAiMasterConfig] = useState<SystemAiMasterConfig>(
    {},
  );

  const { pageLimit, pageSizeOptions, createPageSizeChangeHandler } =
    useTablePageLimit(undefined, persistKeys.LIMIT_RISK_SUB_TYPE_CURATION);

  const onPageSizeChange = createPageSizeChangeHandler((patch) => {
    if (patch.page) setRiskPage(patch.page);
  });

  const { data: subTypesData, isLoading: loadingSubTypes } =
    useFetchBrowseRiskSubTypesMaster({
      type: riskType,
      page: 1,
      limit: 200,
      search: subtypeSearch.trim() || undefined,
    });

  const subtypeFilterValue =
    subtypeFilter === ALL ? RiskSubtypeCurationFilterEnum.ALL : subtypeFilter;

  const { data: risksData, isLoading: loadingRisks } =
    useFetchBrowseCurationRisks({
      type: riskType,
      page: riskPage,
      limit: pageLimit,
      search: riskSearch.trim() || undefined,
      status: riskStatus === ALL ? undefined : riskStatus,
      onlyPcmso,
      subtypeFilter: subtypeFilterValue,
      subtypeId:
        subtypeFilter === RiskSubtypeCurationFilterEnum.SPECIFIC &&
        filterSubtypeId !== ''
          ? Number(filterSubtypeId)
          : undefined,
    });

  const createSubtype = useMutateCreateRiskSubTypeMaster();
  const updateSubtype = useMutateUpdateRiskSubTypeMaster();
  const bulkAssign = useMutateBulkAssignRiskSubtype();
  const bulkClear = useMutateBulkClearRiskSubtype();
  const suggestCandidates = useMutateSuggestRiskSubtypeCandidates();

  const canSuggestWithAi = canEnableAiSuggestButton(
    riskType,
    selectedSubtypeId,
  );

  const subTypes = subTypesData?.results ?? [];
  const risks = risksData?.results ?? [];

  const selectedSubtype = useMemo(
    () => subTypes.find((item) => item.id === selectedSubtypeId),
    [selectedSubtypeId, subTypes],
  );

  const masterAiOverrides = buildMasterAiRequestOverrides(
    canAccess,
    aiMasterConfig,
  );

  const allSelected =
    risks.length > 0 &&
    risks.every((r) => selectedRiskIds.includes(r.riskFactorId));

  const toggleAll = () => {
    if (allSelected) {
      setSelectedRiskIds([]);
      return;
    }
    setSelectedRiskIds(risks.map((r) => r.riskFactorId));
  };

  const toggleRisk = (id: string) => {
    setSelectedRiskIds((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  };

  const selectedSubtypeName = useMemo(
    () => subTypes.find((s) => s.id === selectedSubtypeId)?.name,
    [subTypes, selectedSubtypeId],
  );

  const aiLoadingScope = useMemo(() => {
    if (!suggestCandidates.isPending) return undefined;

    if (aiSuggestData?.scope.hasNextPage) {
      const nextPage =
        aiSuggestData.scope.nextPage ?? aiSuggestData.scope.page + 1;
      const limit = aiSuggestData.scope.limit;
      const eligibleTotal = aiSuggestData.scope.eligibleTotal;
      const skip = (nextPage - 1) * limit;

      return {
        page: nextPage,
        limit,
        eligibleTotal,
        rangeStart: eligibleTotal > 0 ? skip + 1 : 0,
        rangeEnd: Math.min(skip + limit, eligibleTotal),
      };
    }

    return {
      page: 1,
      limit: 100,
    };
  }, [aiSuggestData, suggestCandidates.isPending]);

  const handleSaveSubtype = (values: {
    name: string;
    description?: string;
    status?: StatusEnum;
  }) => {
    if (editingSubtype) {
      updateSubtype.mutate(
        {
          id: editingSubtype.id,
          description: values.description,
          status: values.status,
          ...(editingSubtype.system ? {} : { name: values.name }),
        },
        {
          onSuccess: () => {
            setFormOpen(false);
            setEditingSubtype(null);
          },
        },
      );
      return;
    }

    createSubtype.mutate(
      {
        name: values.name,
        description: values.description,
        type: riskType,
      },
      {
        onSuccess: (created) => {
          setFormOpen(false);
          setSelectedSubtypeId(created.id);
        },
      },
    );
  };

  const handleBulkAssign = () => {
    const riskFactorIds = pendingAiApplyIds.length
      ? pendingAiApplyIds
      : selectedRiskIds;
    if (!selectedSubtypeId || !riskFactorIds.length) return;
    bulkAssign.mutate(
      {
        riskFactorIds,
        subTypeId: Number(selectedSubtypeId),
      },
      {
        onSuccess: (result) => {
          setConfirmAssignOpen(false);
          setAiModalOpen(false);
          setAiSuggestData(null);
          setAiSuggestError(null);
          setPendingAiApplyIds([]);
          setLastBulkResult(
            `Atualizados: ${result.updated}. Ignorados: ${result.skipped}.`,
          );
          setSelectedRiskIds([]);
        },
      },
    );
  };

  const handleSuggestWithAi = () => {
    if (!canSuggestWithAi || selectedSubtypeId === '') return;
    setAiModalOpen(true);
    setAiSuggestData(null);
    setAiSuggestError(null);
    suggestCandidates.mutate(
      {
        type: RiskTypeEnum.QUI,
        subTypeId: Number(selectedSubtypeId),
        onlyPcmso,
        search: riskSearch.trim() || undefined,
        page: 1,
        limit: 100,
        ...masterAiOverrides,
      },
      {
        onSuccess: (data) => {
          setAiSuggestData({
            ...data,
            scope: {
              ...data.scope,
              cumulativeAnalyzed: data.scope.analyzed,
              batchesLoaded: 1,
            },
          });
          setAiSuggestError(null);
        },
        onError: (error) => {
          setAiSuggestData(null);
          setAiSuggestError(formatAiSuggestErrorMessage(error));
        },
      },
    );
  };

  const handleLoadNextAiBatch = () => {
    if (
      !canSuggestWithAi ||
      selectedSubtypeId === '' ||
      !aiSuggestData?.scope.hasNextPage
    ) {
      return;
    }
    const nextPage = aiSuggestData.scope.nextPage;
    if (!nextPage) return;

    suggestCandidates.mutate(
      {
        type: RiskTypeEnum.QUI,
        subTypeId: Number(selectedSubtypeId),
        onlyPcmso,
        search: riskSearch.trim() || undefined,
        page: nextPage,
        limit: aiSuggestData.scope.limit,
        ...masterAiOverrides,
      },
      {
        onSuccess: (data) => {
          setAiSuggestData((current) =>
            current ? mergeSuggestBatchResponses(current, data) : data,
          );
          setAiSuggestError(null);
        },
        onError: (error) => {
          setAiSuggestError(formatAiSuggestErrorMessage(error));
        },
      },
    );
  };

  const handleAiApplySelected = (riskFactorIds: string[]) => {
    if (!riskFactorIds.length) return;
    setPendingAiApplyIds(riskFactorIds);
    setConfirmAssignOpen(true);
  };

  const handleBulkClear = () => {
    if (!selectedRiskIds.length) return;
    bulkClear.mutate(
      { riskFactorIds: selectedRiskIds },
      {
        onSuccess: (result) => {
          setConfirmClearOpen(false);
          setLastBulkResult(
            `Subtipo removido de ${result.updated} risco(s). Ignorados: ${result.skipped}.`,
          );
          setSelectedRiskIds([]);
        },
      },
    );
  };

  if (!canAccess) {
    return (
      <Alert severity="warning">
        Acesso restrito a usuários MASTER. Se você acredita que deveria ter
        acesso, verifique o perfil ativo ou entre em contato com o suporte.
      </Alert>
    );
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={6}
      sx={riskSubTypeSurfaceSx}
    >
      <Box>
        <Typography variant="body2" color="text.secondary" textAlign="right">
          Gerencie subtipos do catálogo global e aplique vínculos em massa aos
          fatores de risco. Esta ação altera o catálogo global; não altera
          caracterizações, PGR ou inventário diretamente.
        </Typography>
      </Box>

      <Alert severity="info">
        A IA sugere riscos compatíveis com o subtipo selecionado. A aplicação
        depende de revisão e confirmação manual do MASTER.
        <Box mt={1}>
          <Box display="flex" gap={6} flexWrap="wrap">
            <SActionButton
              appearance="command"
              startIcon={<AutoAwesomeOutlinedIcon />}
              loading={suggestCandidates.isPending}
              disabled={!canSuggestWithAi}
              onClick={handleSuggestWithAi}
            >
              {suggestCandidates.isPending
                ? 'Analisando com IA…'
                : 'Sugerir candidatos com IA'}
            </SActionButton>
            {canAccess && (
              <SActionButton
                appearance="command"
                startIcon={<SettingsOutlinedIcon />}
                onClick={() => setAiConfigDialogOpen(true)}
              >
                Configurar prompt/modelo
              </SActionButton>
            )}
          </Box>
          {!canSuggestWithAi && (
            <Typography variant="caption" display="block" mt={0.5}>
              Disponível apenas para riscos químicos (QUI) com subtipo alvo
              selecionado em &quot;Aplicar subtipo&quot;.
            </Typography>
          )}
        </Box>
      </Alert>

      <Paper
        elevation={0}
        sx={{
          p: 0,
          bgcolor: 'transparent',
          backgroundImage: 'none',
          boxShadow: 'none',
        }}
      >
        <Typography variant="subtitle1" gutterBottom>
          Tipo de risco
        </Typography>
        <TextField
          select
          size="small"
          value={riskType}
          onChange={(e) => {
            setRiskType(e.target.value as RiskTypeEnum);
            setSelectedRiskIds([]);
            setSelectedSubtypeId('');
            setRiskPage(1);
          }}
          sx={{ minWidth: 220 }}
        >
          {Object.values(RiskEnum).map((type) => (
            <MenuItem key={type} value={type}>
              {RiskMap[type]?.name ?? type}
            </MenuItem>
          ))}
        </TextField>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          p: 0,
          bgcolor: 'transparent',
          backgroundImage: 'none',
          boxShadow: 'none',
        }}
      >
        <Typography variant="h6" mb={2}>
          Subtipos
        </Typography>
        <SToolbarBar
          mb={2}
          search={
            <TextField
              size="small"
              placeholder="Buscar subtipo..."
              value={subtypeSearch}
              onChange={(e) => setSubtypeSearch(e.target.value)}
              inputProps={{ 'aria-label': 'Buscar subtipo' }}
              sx={toolbarSearchFieldSx}
            />
          }
        >
          <SActionButton
            appearance="command"
            startIcon={<AddIcon />}
            size="small"
            onClick={() => {
              setEditingSubtype(null);
              setFormOpen(true);
            }}
          >
            Criar subtipo
          </SActionButton>
        </SToolbarBar>
        <Box
          display="flex"
          flexDirection="column"
          gap={0.75}
          sx={{ maxHeight: { xs: 220, md: 280 }, overflowY: 'auto', pr: 0.5 }}
        >
          {loadingSubTypes && (
            <Typography variant="body2">Carregando...</Typography>
          )}
          {!loadingSubTypes && subTypes.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              Nenhum subtipo para este tipo.
            </Typography>
          )}
          {subTypes.map((subtype) => (
            <RiskSubTypeCompactListItem
              key={subtype.id}
              subtype={subtype}
              expanded={expandedSubtypeId === subtype.id}
              onToggleExpand={() =>
                setExpandedSubtypeId((current) =>
                  current === subtype.id ? null : subtype.id,
                )
              }
              onEdit={() => {
                setEditingSubtype(subtype);
                setFormOpen(true);
              }}
            />
          ))}
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          p: 0,
          bgcolor: 'transparent',
          backgroundImage: 'none',
          boxShadow: 'none',
        }}
      >
        <Typography variant="h6" gutterBottom>
          Riscos do catálogo global
        </Typography>
        <SToolbarBar
          mb={2}
          search={
            <TextField
              size="small"
              placeholder="Buscar nome, CAS ou eSocial..."
              value={riskSearch}
              onChange={(e) => {
                setRiskSearch(e.target.value);
                setRiskPage(1);
              }}
              inputProps={{ 'aria-label': 'Buscar nome, CAS ou eSocial' }}
              sx={toolbarSearchFieldSx}
            />
          }
        >
          <SToolbarFilterSelect
            label="Status"
            value={riskStatus}
            allValue={ALL}
            allLabel="Todos"
            options={[
              { value: StatusEnum.ACTIVE, label: 'Ativo' },
              { value: StatusEnum.INACTIVE, label: 'Inativo' },
            ]}
            onChange={(value) => {
              setRiskStatus(value);
              setRiskPage(1);
            }}
          />
          <SToolbarFilterSelect
            label="Subtipo atual"
            value={subtypeFilter}
            allValue={ALL}
            allLabel="Todos"
            options={[
              {
                value: RiskSubtypeCurationFilterEnum.NONE,
                label: 'Sem subtipo',
              },
              {
                value: RiskSubtypeCurationFilterEnum.SPECIFIC,
                label: 'Subtipo específico',
              },
            ]}
            onChange={(value) => {
              setSubtypeFilter(value);
              setRiskPage(1);
            }}
          />
          {subtypeFilter === RiskSubtypeCurationFilterEnum.SPECIFIC && (
            <SToolbarFilterSelect
              label="Subtipo"
              value={filterSubtypeId === '' ? '' : String(filterSubtypeId)}
              allValue=""
              allLabel="Todos"
              options={subTypes.map((s) => ({
                value: String(s.id),
                label: s.name,
              }))}
              onChange={(value) => {
                setFilterSubtypeId(value === '' ? '' : Number(value));
                setRiskPage(1);
              }}
            />
          )}
          <SActionButton
            appearance="command"
            aria-pressed={onlyPcmso}
            sx={{ color: onlyPcmso ? 'primary.main' : 'text.primary' }}
            onClick={() => {
              setOnlyPcmso((current) => !current);
              setRiskPage(1);
            }}
          >
            Somente PCMSO
          </SActionButton>
        </SToolbarBar>

        <SToolbarBar sx={{ width: '100%', mb: 2 }}>
          <TextField
            select
            size="small"
            label="Aplicar subtipo"
            value={selectedSubtypeId}
            onChange={(e) =>
              setSelectedSubtypeId(
                e.target.value === '' ? '' : Number(e.target.value),
              )
            }
            sx={{ minWidth: 240 }}
          >
            <MenuItem value="">Selecione...</MenuItem>
            {subTypes
              .filter((s) => s.status === StatusEnum.ACTIVE)
              .map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {s.name}
                </MenuItem>
              ))}
          </TextField>
          <SActionButton
            appearance="command"
            startIcon={<DoneIcon />}
            disabled={
              !selectedRiskIds.length ||
              selectedSubtypeId === '' ||
              bulkAssign.isPending
            }
            onClick={() => setConfirmAssignOpen(true)}
          >
            Aplicar aos selecionados ({selectedRiskIds.length})
          </SActionButton>
          <SActionButton
            appearance="command"
            startIcon={<ClearIcon />}
            disabled={!selectedRiskIds.length || bulkClear.isPending}
            onClick={() => setConfirmClearOpen(true)}
          >
            Limpar subtipo
          </SActionButton>
        </SToolbarBar>

        {lastBulkResult && (
          <Alert
            severity="success"
            sx={{ mb: 2 }}
            onClose={() => setLastBulkResult(null)}
          >
            {lastBulkResult}
          </Alert>
        )}

        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: 8 }}>
                  <Checkbox
                    icon={<RadioButtonUncheckedRounded />}
                    checkedIcon={<CheckCircleRounded />}
                    checked={allSelected}
                    onChange={toggleAll}
                  />
                </th>
                <th style={{ textAlign: 'left', padding: 8 }}>Nome</th>
                <th style={{ textAlign: 'left', padding: 8 }}>CAS</th>
                <th style={{ textAlign: 'left', padding: 8 }}>eSocial</th>
                <th style={{ textAlign: 'left', padding: 8 }}>Subtipo</th>
                <th style={{ textAlign: 'left', padding: 8 }}>PCMSO</th>
                <th style={{ textAlign: 'left', padding: 8 }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loadingRisks && (
                <tr>
                  <td colSpan={7} style={{ padding: 12 }}>
                    Carregando...
                  </td>
                </tr>
              )}
              {!loadingRisks &&
                risks.map((risk) => (
                  <tr key={risk.riskFactorId}>
                    <td style={{ padding: 8 }}>
                      <Checkbox
                        icon={<RadioButtonUncheckedRounded />}
                        checkedIcon={<CheckCircleRounded />}
                        checked={selectedRiskIds.includes(risk.riskFactorId)}
                        onChange={() => toggleRisk(risk.riskFactorId)}
                      />
                    </td>
                    <td style={{ padding: 8 }}>{risk.name}</td>
                    <td style={{ padding: 8 }}>{risk.cas ?? '—'}</td>
                    <td style={{ padding: 8 }}>{risk.esocialCode ?? '—'}</td>
                    <td style={{ padding: 8 }}>
                      {(risk.subTypes ?? []).map((s) => s.name).join(', ') ||
                        '—'}
                    </td>
                    <td style={{ padding: 8 }}>
                      {risk.isPCMSO ? 'Sim' : 'Não'}
                    </td>
                    <td style={{ padding: 8 }}>{risk.status}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Box>

        <STablePagination
          total={risksData?.pagination.total ?? 0}
          limit={pageLimit}
          page={riskPage}
          setPage={setRiskPage}
          isLoading={loadingRisks}
          pageSizeOptions={pageSizeOptions}
          onPageSizeChange={onPageSizeChange}
        />
      </Paper>

      <RiskSubTypeFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingSubtype(null);
        }}
        riskType={riskType}
        editing={editingSubtype}
        onSubmit={handleSaveSubtype}
        loading={createSubtype.isPending || updateSubtype.isPending}
      />

      <Dialog
        sx={riskSubTypeDialogSx}
        open={confirmAssignOpen}
        onClose={() => {
          setConfirmAssignOpen(false);
          setPendingAiApplyIds([]);
        }}
      >
        <DialogTitle>Confirmar aplicação em massa</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Aplicar o subtipo <strong>{selectedSubtypeName}</strong> a{' '}
            <strong>
              {pendingAiApplyIds.length || selectedRiskIds.length}
            </strong>{' '}
            fator(es) de risco selecionado(s)?
            <br />
            <br />
            Esta ação altera o catálogo global de fatores de risco. Não altera
            caracterizações ou PGR existentes diretamente.
          </DialogContentText>
        </DialogContent>
        <SModalButtons
          mt={0}
          p={6}
          buttons={[
            {
              text: 'Cancelar',
              onClick: () => {
                setConfirmAssignOpen(false);
                setPendingAiApplyIds([]);
              },
            },
            { text: 'Confirmar', onClick: handleBulkAssign },
          ]}
        />
      </Dialog>

      <RiskSubTypeAiSuggestReviewModal
        open={aiModalOpen}
        loading={suggestCandidates.isPending && !aiSuggestData}
        loadingNextBatch={suggestCandidates.isPending && !!aiSuggestData}
        loadingScope={aiLoadingScope}
        error={aiSuggestError}
        data={aiSuggestData}
        subTypeName={selectedSubtypeName}
        applying={bulkAssign.isPending}
        onClose={() => {
          setAiModalOpen(false);
          setAiSuggestData(null);
          setAiSuggestError(null);
        }}
        onApplySelected={handleAiApplySelected}
        onLoadNextBatch={handleLoadNextAiBatch}
        onRefineSearch={() => {
          setAiModalOpen(false);
          setAiSuggestData(null);
          setAiSuggestError(null);
        }}
      />

      {canAccess && selectedSubtypeId !== '' && selectedSubtype && (
        <RiskSubtypeCurationAiConfigDialog
          open={aiConfigDialogOpen}
          onClose={() => setAiConfigDialogOpen(false)}
          onApply={setAiMasterConfig}
          subTypeId={Number(selectedSubtypeId)}
          subTypeName={selectedSubtype.name}
        />
      )}

      <Dialog
        sx={riskSubTypeDialogSx}
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
      >
        <DialogTitle>Confirmar remoção em massa</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Remover subtipo de <strong>{selectedRiskIds.length}</strong>{' '}
            fator(es) de risco selecionado(s)?
          </DialogContentText>
        </DialogContent>
        <SModalButtons
          mt={0}
          p={6}
          buttons={[
            { text: 'Cancelar', onClick: () => setConfirmClearOpen(false) },
            { text: 'Confirmar', color: 'warning', onClick: handleBulkClear },
          ]}
        />
      </Dialog>
    </Box>
  );
};
