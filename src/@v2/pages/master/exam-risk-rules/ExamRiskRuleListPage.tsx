import { useRouter } from 'next/router';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import SyncOutlinedIcon from '@mui/icons-material/SyncOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import {
  examRiskRuleSurfaceSx,
  examRiskRuleDialogSx,
} from './exam-risk-rule-presentation.styles';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { FC, useCallback, useMemo, useState } from 'react';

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
import { persistKeys } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { useFetchBrowseExamRiskRules } from '@v2/services/medicine/exam-risk-rule/hooks/useFetchBrowseExamRiskRules';
import {
  useMutateApplyExamRiskRulePcmsoDefaults,
  useMutateDeleteExamRiskRule,
  useMutateSyncExamRiskRulesNr07,
} from '@v2/services/medicine/exam-risk-rule/hooks/useMutateExamRiskRule';
import {
  ExamRiskRuleScopeEnum,
  ExamRiskRuleSourceEnum,
  ExamRiskRuleStatusEnum,
  IApplyExamRiskRulePcmsoDefaultsPatch,
  IApplyExamRiskRulePcmsoDefaultsResult,
  IExamRiskRule,
  IExamRiskRuleNr07SyncSummary,
} from '@v2/services/medicine/exam-risk-rule/service/exam-risk-rule.types';
import { useApiResponseHandler } from '@v2/hooks/api/useApiResponseHandler';
import { extractApiError } from '@v2/utils/extract-api-error';
import { IErrorResp } from '@v2/types/error.type';
import { SAuthShow } from 'components/molecules/SAuthShow';
import { RoleEnum } from 'project/enum/roles.enums';

import {
  examRiskRuleDraftReasonLabels,
  examRiskRuleScopeLabels,
  examRiskRuleSourceLabels,
  examRiskRuleStatusLabels,
} from './exam-risk-rule-labels';
import { ExamRiskRuleFormModal } from './components/ExamRiskRuleFormModal';
import { ExamRiskRuleAcgihSyncDialog } from './components/ExamRiskRuleAcgihSyncDialog';
import { ExamRiskRuleImportExportMenu } from './components/ExamRiskRuleImportExportMenu';
import { ExamRiskRuleReferencesModal } from './components/ExamRiskRuleReferencesModal';
import { ExamRiskRuleTable } from './components/ExamRiskRuleTable';
import { ExamRiskRuleCoverageGapsPanel } from './components/ExamRiskRuleCoverageGapsPanel';
import { ExamRiskRuleAiAssistantDialog } from './components/ExamRiskRuleAiAssistantDialog';
import { ExamRiskRuleGlobalPcmsoDefaultsModal } from './components/ExamRiskRuleGlobalPcmsoDefaultsModal';
import { ExamRiskRuleApplyPcmsoDefaultsResultDialog } from './components/ExamRiskRuleApplyPcmsoDefaultsResultDialog';

const ALL = 'ALL';

type SelectedRuleRef = {
  id: string;
  status: ExamRiskRuleStatusEnum;
};

export const ExamRiskRuleListPage: FC = () => {
  const router = useRouter();
  const activeTab = router.pathname.endsWith('/cobertura-gaps')
    ? 'coverage'
    : 'rules';
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [scope, setScope] = useState<ExamRiskRuleScopeEnum | typeof ALL>(ALL);
  const [status, setStatus] = useState<ExamRiskRuleStatusEnum | typeof ALL>(
    ALL,
  );
  const [source, setSource] = useState<ExamRiskRuleSourceEnum | typeof ALL>(
    ALL,
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IExamRiskRule | null>(null);
  const [toDelete, setToDelete] = useState<IExamRiskRule | null>(null);
  const [syncConfirmOpen, setSyncConfirmOpen] = useState(false);
  const [acgihSyncOpen, setAcgihSyncOpen] = useState(false);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [syncSummary, setSyncSummary] =
    useState<IExamRiskRuleNr07SyncSummary | null>(null);
  const [referencesRuleId, setReferencesRuleId] = useState<string | null>(null);
  const [selectedRules, setSelectedRules] = useState<
    Record<string, SelectedRuleRef>
  >({});
  const [pcmsoDefaultsOpen, setPcmsoDefaultsOpen] = useState(false);
  const [applyPcmsoResult, setApplyPcmsoResult] =
    useState<IApplyExamRiskRulePcmsoDefaultsResult | null>(null);

  const { onErrorMessage } = useApiResponseHandler();

  const { pageLimit, pageSizeOptions, createPageSizeChangeHandler } =
    useTablePageLimit(undefined, persistKeys.LIMIT_EXAM_RISK_RULES);

  const onPageSizeChange = createPageSizeChangeHandler((patch) => {
    if (patch.page) setPage(patch.page);
  });

  const { data, isLoading } = useFetchBrowseExamRiskRules({
    page,
    limit: pageLimit,
    search: search.trim() || undefined,
    scope: scope === ALL ? undefined : scope,
    status: status === ALL ? undefined : status,
    source: source === ALL ? undefined : source,
  });

  const deleteMutation = useMutateDeleteExamRiskRule();
  const syncMutation = useMutateSyncExamRiskRulesNr07();
  const applyPcmsoDefaultsMutation = useMutateApplyExamRiskRulePcmsoDefaults();

  const selectedRuleIds = useMemo(
    () => Object.keys(selectedRules),
    [selectedRules],
  );

  const activeSelectedCount = useMemo(
    () =>
      Object.values(selectedRules).filter(
        (rule) => rule.status === ExamRiskRuleStatusEnum.ACTIVE,
      ).length,
    [selectedRules],
  );

  const handleToggleRule = useCallback(
    (rule: IExamRiskRule, checked: boolean) => {
      setSelectedRules((prev) => {
        const next = { ...prev };
        if (checked) {
          next[rule.id] = { id: rule.id, status: rule.status };
        } else {
          delete next[rule.id];
        }
        return next;
      });
    },
    [],
  );

  const handleTogglePage = useCallback(
    (rules: IExamRiskRule[], checked: boolean) => {
      setSelectedRules((prev) => {
        const next = { ...prev };
        if (checked) {
          rules.forEach((rule) => {
            next[rule.id] = { id: rule.id, status: rule.status };
          });
        } else {
          rules.forEach((rule) => {
            delete next[rule.id];
          });
        }
        return next;
      });
    },
    [],
  );

  const handleApplyPcmsoDefaults = (params: {
    patch: IApplyExamRiskRulePcmsoDefaultsPatch;
    confirmApplyToActive?: boolean;
  }) => {
    if (!selectedRuleIds.length) return;

    applyPcmsoDefaultsMutation.mutate(
      {
        ruleIds: selectedRuleIds,
        patch: params.patch,
        confirmApplyToActive: params.confirmApplyToActive,
      },
      {
        onSuccess: (result) => {
          setPcmsoDefaultsOpen(false);
          setApplyPcmsoResult(result);
          setSelectedRules({});
        },
        onError: (error) => {
          if (typeof error === 'string') {
            onErrorMessage(error);
            return;
          }
          const message =
            extractApiError(error as IErrorResp) ??
            'Erro ao aplicar padrões de PCMSO.';
          if (
            message.includes('confirmApplyToActive') ||
            message.includes('ACTIVE')
          ) {
            onErrorMessage(
              'Confirmação obrigatória para aplicar padrões em regras ativas.',
            );
            return;
          }
          onErrorMessage(message);
        },
      },
    );
  };

  const handleConfirmSync = () => {
    syncMutation.mutate(undefined, {
      onSuccess: (summary) => {
        setSyncConfirmOpen(false);
        setSyncSummary(summary);
      },
    });
  };

  const handleOpenCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleEdit = (rule: IExamRiskRule) => {
    setEditing(rule);
    setFormOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    deleteMutation.mutate(
      { id: toDelete.id },
      { onSuccess: () => setToDelete(null) },
    );
  };

  // Deriva a regra do conjunto atual para refletir remoções após invalidação.
  const referencesRule =
    data?.data.find((rule) => rule.id === referencesRuleId) ?? null;

  return (
    <SAuthShow roles={[RoleEnum.MASTER]}>
      <Box
        display="flex"
        flexDirection="column"
        gap={6}
        sx={examRiskRuleSurfaceSx}
      >
        <Box display="flex" flexDirection="column" gap={6}>
          <Box>
            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="right"
            >
              Padrão SimpleSST de indicação de exames a partir dos fatores de
              risco. Esta biblioteca reúne as regras efetivamente elegíveis para
              uso técnico do sistema.
            </Typography>
          </Box>
          <Box display="flex" gap={6} flexWrap="wrap" justifyContent="flex-end">
            {activeTab === 'rules' && (
              <>
                <ExamRiskRuleImportExportMenu />
                <SActionButton
                  appearance="command"
                  startIcon={<AutoAwesomeOutlinedIcon />}
                  onClick={() => setAiAssistantOpen(true)}
                >
                  Assistente de padrões
                </SActionButton>
                <SActionButton
                  appearance="command"
                  startIcon={<SyncOutlinedIcon />}
                  onClick={() => setSyncConfirmOpen(true)}
                  disabled={syncMutation.isPending}
                >
                  Sincronizar NR-07
                </SActionButton>
                <SActionButton
                  appearance="command"
                  startIcon={<SyncOutlinedIcon />}
                  onClick={() => setAcgihSyncOpen(true)}
                >
                  Sincronizar ACGIH/BEI
                </SActionButton>
                <SActionButton
                  appearance="command"
                  startIcon={<AddIcon />}
                  onClick={handleOpenCreate}
                >
                  Nova regra
                </SActionButton>
              </>
            )}
          </Box>
        </Box>

        {activeTab === 'coverage' ? (
          <ExamRiskRuleCoverageGapsPanel />
        ) : (
          <Paper
            elevation={0}
            sx={{
              p: 0,
              bgcolor: 'transparent',
              backgroundImage: 'none',
              boxShadow: 'none',
            }}
          >
            <Box display="flex" gap={6} flexWrap="wrap" mb={6}>
              <TextField
                label="Buscar"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                size="small"
                sx={{ minWidth: 220, flex: '1 1 220px' }}
              />
              <TextField
                select
                label="Escopo"
                value={scope}
                onChange={(event) => {
                  setScope(
                    event.target.value as ExamRiskRuleScopeEnum | typeof ALL,
                  );
                  setPage(1);
                }}
                size="small"
                sx={{ minWidth: 170, flex: '1 1 170px' }}
              >
                <MenuItem value={ALL}>Todos</MenuItem>
                {Object.values(ExamRiskRuleScopeEnum).map((value) => (
                  <MenuItem key={value} value={value}>
                    {examRiskRuleScopeLabels[value]}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Status"
                value={status}
                onChange={(event) => {
                  setStatus(
                    event.target.value as ExamRiskRuleStatusEnum | typeof ALL,
                  );
                  setPage(1);
                }}
                size="small"
                sx={{ minWidth: 150, flex: '1 1 150px' }}
              >
                <MenuItem value={ALL}>Todos</MenuItem>
                {Object.values(ExamRiskRuleStatusEnum).map((value) => (
                  <MenuItem key={value} value={value}>
                    {examRiskRuleStatusLabels[value]}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Fonte"
                value={source}
                onChange={(event) => {
                  setSource(
                    event.target.value as ExamRiskRuleSourceEnum | typeof ALL,
                  );
                  setPage(1);
                }}
                size="small"
                sx={{ minWidth: 150, flex: '1 1 150px' }}
              >
                <MenuItem value={ALL}>Todas</MenuItem>
                {Object.values(ExamRiskRuleSourceEnum).map((value) => (
                  <MenuItem key={value} value={value}>
                    {examRiskRuleSourceLabels[value]}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            <Box
              display="flex"
              alignItems="center"
              gap={2}
              mb={2}
              flexWrap="wrap"
            >
              <Typography variant="body2" color="text.secondary">
                {selectedRuleIds.length} regra(s) selecionada(s)
              </Typography>
              <SActionButton
                appearance="command"
                disabled={selectedRuleIds.length === 0}
                startIcon={<TuneOutlinedIcon />}
                onClick={() => setPcmsoDefaultsOpen(true)}
              >
                Padrões globais de PCMSO
              </SActionButton>
            </Box>

            <ExamRiskRuleTable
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
              onManageReferences={(rule) => setReferencesRuleId(rule.id)}
              selectedRuleIds={selectedRuleIds}
              onToggleRule={handleToggleRule}
              onTogglePage={handleTogglePage}
            />
          </Paper>
        )}
      </Box>

      <ExamRiskRuleFormModal
        open={formOpen}
        rule={editing}
        onClose={() => setFormOpen(false)}
      />

      <ExamRiskRuleReferencesModal
        rule={referencesRule}
        onClose={() => setReferencesRuleId(null)}
      />

      <ExamRiskRuleAcgihSyncDialog
        open={acgihSyncOpen}
        onClose={() => setAcgihSyncOpen(false)}
      />

      <ExamRiskRuleAiAssistantDialog
        open={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
      />

      <ExamRiskRuleGlobalPcmsoDefaultsModal
        open={pcmsoDefaultsOpen}
        selectedCount={selectedRuleIds.length}
        activeSelectedCount={activeSelectedCount}
        isSaving={applyPcmsoDefaultsMutation.isPending}
        onClose={() => setPcmsoDefaultsOpen(false)}
        onApply={handleApplyPcmsoDefaults}
      />

      <ExamRiskRuleApplyPcmsoDefaultsResultDialog
        result={applyPcmsoResult}
        onClose={() => setApplyPcmsoResult(null)}
      />

      <Dialog
        sx={examRiskRuleDialogSx}
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
      >
        <DialogTitle>Remover regra</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tem certeza que deseja remover esta regra? Esta ação faz soft delete
            e não afeta nenhum vínculo de empresa.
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

      <Dialog
        sx={examRiskRuleDialogSx}
        open={syncConfirmOpen}
        onClose={() => setSyncConfirmOpen(false)}
      >
        <DialogTitle>Sincronizar regras NR-07</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Esta ação lê a base normativa de Indicadores Biológicos da NR-7 e
            cria/atualiza regras AGENTE nesta biblioteca. É idempotente,
            reexecutável, não duplica regras, não sobrescreve regras curadas e
            não aplica nenhum vínculo em empresas.
          </DialogContentText>
        </DialogContent>
        <SModalButtons
          mt={0}
          p={6}
          buttons={[
            {
              text: 'Cancelar',
              onClick: () => setSyncConfirmOpen(false),
              disabled: syncMutation.isPending,
            },
            {
              text: syncMutation.isPending ? 'Sincronizando...' : 'Sincronizar',
              onClick: handleConfirmSync,
              disabled: syncMutation.isPending,
            },
          ]}
        />
      </Dialog>

      <Dialog
        sx={examRiskRuleDialogSx}
        open={Boolean(syncSummary)}
        onClose={() => setSyncSummary(null)}
      >
        <DialogTitle>Resumo da sincronização NR-07</DialogTitle>
        <DialogContent>
          {syncSummary && (
            <Box display="flex" flexDirection="column" gap={0.5} minWidth={360}>
              <Typography variant="body2">
                Indicadores avaliados: <b>{syncSummary.totalIndicators}</b>
              </Typography>
              <Typography variant="body2">
                Criadas: <b>{syncSummary.created}</b>
              </Typography>
              <Typography variant="body2">
                Atualizadas: <b>{syncSummary.updated}</b>
              </Typography>
              <Typography variant="body2">
                Mantidas sem alteração: <b>{syncSummary.unchanged}</b>
              </Typography>
              <Typography variant="body2">
                Puladas por curadoria: <b>{syncSummary.curatedSkipped}</b>
              </Typography>
              <Typography variant="body2">
                Ativas no resultado: <b>{syncSummary.active}</b>
              </Typography>
              <Typography variant="body2">
                Em rascunho (pendência): <b>{syncSummary.draft}</b>
              </Typography>

              {Object.keys(syncSummary.draftReasons).length > 0 && (
                <Box mt={1}>
                  <Typography variant="caption" color="text.secondary">
                    Motivos das pendências:
                  </Typography>
                  {Object.entries(syncSummary.draftReasons)
                    .sort((a, b) => b[1] - a[1])
                    .map(([reason, count]) => (
                      <Typography key={reason} variant="body2">
                        {examRiskRuleDraftReasonLabels[reason] ?? reason}:{' '}
                        <b>{count}</b>
                      </Typography>
                    ))}
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <SModalButtons
          mt={0}
          p={6}
          buttons={[{ text: 'Fechar', onClick: () => setSyncSummary(null) }]}
        />
      </Dialog>
    </SAuthShow>
  );
};
