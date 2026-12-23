import InputOutlinedIcon from '@mui/icons-material/InputOutlined';
import { useQuery } from 'react-query';
import { fetchExamRiskCopySources } from '@v2/services/medicine/company-exam-risk-copy-from-risk/company-exam-risk-copy-from-risk.service';
import { SModalButtons } from 'components/molecules/SModal';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { roundedModalSurfaceSx } from 'components/molecules/SModal/rounded-modal.styles';
import { FC, useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';

import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import SText from 'components/atoms/SText';
import { RiskSelect } from 'components/organisms/tagSelects/RiskSelect';
import {
  getExamAge,
  getExamPeriodic,
} from 'components/organisms/tables/ExamsRiskTable/exam-risk-display.util';
import {
  formatExamRiskQualitativeDegreeLabel,
  formatExamRiskQuantitativeDegreeLabel,
} from 'core/utils/helpers/exam-risk-degree-display.util';
import { IExamToRisk } from 'core/interfaces/api/IExam';
import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { useMutateCopyExamRiskFromRisk } from '@v2/services/medicine/company-exam-risk-copy-from-risk/hooks/useMutateCopyExamRiskFromRisk';
import {
  ExamRiskCopyFromRiskAvailabilityEnum,
  ExamRiskCopyFromRiskItemStatusEnum,
  ExamRiskCopyFromRiskSourceEnum,
  type IExamRiskCopyFromRiskCandidate,
  type IExamRiskCopyFromRiskConfig,
  type IExamRiskCopyFromRiskItemResult,
  type IExamRiskCopyFromRiskResponse,
} from '@v2/services/medicine/company-exam-risk-copy-from-risk/company-exam-risk-copy-from-risk.types';

type Props = {
  open: boolean;
  companyId: string;
  targetRiskId: string;
  targetRiskName?: string;
  targetRisk?: Pick<IRiskFactors, 'type' | 'esocialCode'> | null;
  targetQuantitativeApplicable?: boolean;
  isMasterAdmin: boolean;
  allowLibraryPublication?: boolean;
  libraryOnly?: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onCloseParentAfterSuccess?: () => void;
};

const formatSex = (config: IExamRiskCopyFromRiskConfig) => {
  const parts: string[] = [];
  if (config.isMale) parts.push('M');
  if (config.isFemale) parts.push('F');
  return parts.length ? parts.join(' / ') : '-';
};

const toExamDisplay = (
  config: IExamRiskCopyFromRiskConfig,
): Partial<IExamToRisk> => ({
  isAdmission: config.isAdmission,
  isPeriodic: config.isPeriodic,
  isChange: config.isChange,
  isReturn: config.isReturn,
  isDismissal: config.isDismissal,
  isMale: config.isMale,
  isFemale: config.isFemale,
  fromAge: config.fromAge ?? undefined,
  toAge: config.toAge ?? undefined,
  validityInMonths: config.validityInMonths ?? undefined,
  considerBetweenDays: config.considerBetweenDays ?? undefined,
  minRiskDegree: config.minRiskDegree ?? undefined,
  minRiskDegreeQuantity: config.minRiskDegreeQuantity,
});

const formatPeriodicity = (config: IExamRiskCopyFromRiskConfig) =>
  getExamPeriodic(toExamDisplay(config)).text || '-';

const formatAge = (config: IExamRiskCopyFromRiskConfig) =>
  getExamAge(toExamDisplay(config));

const availabilityLabel = (
  availability: ExamRiskCopyFromRiskAvailabilityEnum,
) => {
  switch (availability) {
    case ExamRiskCopyFromRiskAvailabilityEnum.AVAILABLE:
      return 'Disponível';
    case ExamRiskCopyFromRiskAvailabilityEnum.ALREADY_EXISTS:
      return 'Já existente';
    case ExamRiskCopyFromRiskAvailabilityEnum.CONFLICT:
      return 'Conflito — configuração diferente';
    default:
      return availability;
  }
};

const resultStatusLabel = (status: ExamRiskCopyFromRiskItemStatusEnum) => {
  switch (status) {
    case ExamRiskCopyFromRiskItemStatusEnum.CREATED:
      return 'Vínculo local criado';
    case ExamRiskCopyFromRiskItemStatusEnum.ALREADY_EXISTS:
      return 'Já existente';
    case ExamRiskCopyFromRiskItemStatusEnum.CONFLICT:
      return 'Conflito — configuração diferente';
    case ExamRiskCopyFromRiskItemStatusEnum.SKIPPED_NOT_ELIGIBLE:
      return 'Não elegível';
    case ExamRiskCopyFromRiskItemStatusEnum.ERROR:
      return 'Erro';
    default:
      return status;
  }
};

const libraryStatusLabel = (item: IExamRiskCopyFromRiskItemResult) => {
  if (!item.systemRule) return '—';
  if (item.systemRule.action === 'created') return 'Biblioteca criada';
  if (item.systemRule.action === 'alreadyExists') {
    return 'Biblioteca já existente';
  }
  return item.systemRule.reason
    ? `Biblioteca não publicada: ${item.systemRule.reason}`
    : 'Biblioteca não publicada';
};

// Prefer the library proposal when both sources offer the same exam.
export const selectAvailableCopyKeys = (items: IExamRiskCopyFromRiskCandidate[]) => {
  const seen = new Set<number>();
  return items.filter((item) => {
    if (!item.selectable || seen.has(item.examId)) return false;
    seen.add(item.examId);
    return true;
  }).map((item) => item.key);
};

const CandidateTable: FC<{
  items: Array<IExamRiskCopyFromRiskCandidate | IExamRiskCopyFromRiskItemResult>;
  riskRef?: Pick<IRiskFactors, 'type' | 'esocialCode'> | null;
  quantitativeApplicable?: boolean;
  selectedKeys?: string[];
  onToggle?: (item: IExamRiskCopyFromRiskCandidate) => void;
  showResultStatus?: boolean;
  showLibraryStatus?: boolean;
}> = ({
  items,
  riskRef,
  quantitativeApplicable,
  selectedKeys = [],
  onToggle,
  showResultStatus,
  showLibraryStatus,
}) => (
  <Table size="small">
    <TableHead>
      <TableRow>
        {onToggle && <TableCell padding="checkbox" />}
        <TableCell>Exame</TableCell>
        <TableCell>Periodicidade</TableCell>
        <TableCell>Sexo</TableCell>
        <TableCell>Faixa etária</TableCell>
        <TableCell>Meses</TableCell>
        <TableCell>Dias</TableCell>
        <TableCell>Qualitativo</TableCell>
        <TableCell>Quantitativo</TableCell>
        <TableCell>Situação</TableCell>
        {showLibraryStatus && <TableCell>Biblioteca</TableCell>}
      </TableRow>
    </TableHead>
    <TableBody>
      {items.map((item) => {
        const result = item as IExamRiskCopyFromRiskItemResult;
        const checked = selectedKeys.includes(item.key);
        return (
          <TableRow key={item.key} hover>
            {onToggle && (
              <TableCell padding="checkbox">
                <SCircularCheckbox
                  inputProps={{ 'aria-label': `Selecionar ${item.examName} — ${item.source === ExamRiskCopyFromRiskSourceEnum.LIBRARY ? 'Biblioteca' : 'empresa'}` }}
                  disabled={!item.selectable}
                  checked={checked}
                  onChange={() => onToggle(item)}
                />
              </TableCell>
            )}
            <TableCell>{item.examName}</TableCell>
            <TableCell>{formatPeriodicity(item.proposedConfig)}</TableCell>
            <TableCell>{formatSex(item.proposedConfig)}</TableCell>
            <TableCell>{formatAge(item.proposedConfig)}</TableCell>
            <TableCell>{item.proposedConfig.validityInMonths ?? '-'}</TableCell>
            <TableCell>
              {item.proposedConfig.considerBetweenDays ?? '-'}
            </TableCell>
            <TableCell>
              {formatExamRiskQualitativeDegreeLabel(
                item.proposedConfig.minRiskDegree,
              )}
            </TableCell>
            <TableCell>
              {quantitativeApplicable === undefined
                ? formatExamRiskQuantitativeDegreeLabel(item.proposedConfig.minRiskDegreeQuantity, riskRef)
                : quantitativeApplicable
                  ? formatExamRiskQualitativeDegreeLabel(item.proposedConfig.minRiskDegreeQuantity)
                  : 'Não aplicável'}
            </TableCell>
            <TableCell>
              {showResultStatus
                ? resultStatusLabel(result.status)
                : item.blockReason || availabilityLabel(item.availability)}
            </TableCell>
            {showLibraryStatus && (
              <TableCell>{libraryStatusLabel(result)}</TableCell>
            )}
          </TableRow>
        );
      })}
    </TableBody>
  </Table>
);

export const CopyExamRiskFromRiskDialog: FC<Props> = ({
  open,
  companyId,
  targetRiskId,
  targetRiskName,
  targetRisk,
  targetQuantitativeApplicable,
  isMasterAdmin,
  allowLibraryPublication = true,
  libraryOnly = false,
  onClose,
  onSuccess,
  onCloseParentAfterSuccess,
}) => {
  const theme = useTheme();
  const mutation = useMutateCopyExamRiskFromRisk();
  const sources = useQuery(['exam-copy-sources', companyId, targetRiskId, libraryOnly],
    () => fetchExamRiskCopySources(companyId, targetRiskId, libraryOnly),
    { enabled: open && Boolean(companyId && targetRiskId) && (!libraryOnly || isMasterAdmin), staleTime: 0, retry: false });
  const manualSources = useQuery(['exam-copy-sources', companyId, targetRiskId, libraryOnly, 'all-eligible'],
    () => fetchExamRiskCopySources(companyId, targetRiskId, libraryOnly, true),
    { enabled: open && Boolean(companyId && targetRiskId) && (!libraryOnly || isMasterAdmin), staleTime: 0, retry: false });
  const allowedRiskIds = useMemo(() => (manualSources.data ?? []).map(risk => risk.id).filter(id => id !== targetRiskId), [manualSources.data, targetRiskId]);
  const [sourceRisk, setSourceRisk] = useState<Pick<IRiskFactors, 'id' | 'name'> | null>(null);
  const [preview, setPreview] = useState<IExamRiskCopyFromRiskResponse | null>(
    null,
  );
  const [result, setResult] = useState<IExamRiskCopyFromRiskResponse | null>(
    null,
  );
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [publishAsSystemRule, setPublishAsSystemRule] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSourceRisk(null);
    setPreview(null);
    setResult(null);
    setSelectedKeys([]);
    setPublishAsSystemRule(false);
    mutation.reset();
    // Reset only when the dialog opens; mutation identity is stable enough here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const loadPreview = async (sourceRiskId: string) => {
    try {
      const response = await mutation.mutateAsync({
        companyId,
        sourceRiskId,
        targetRiskId,
        libraryOnly,
        dryRun: true,
        publishAsSystemRule: false,
      });
      setPreview(response);
      setResult(null);
      setSelectedKeys(selectAvailableCopyKeys(response.items));
    } catch {
      setPreview(null);
      setSelectedKeys([]);
    }
  };

  const libraryItems = preview?.items.filter(
    (item) => item.source === ExamRiskCopyFromRiskSourceEnum.LIBRARY,
  ) ?? [];
  const localItems = preview?.items.filter(
    (item) => item.source === ExamRiskCopyFromRiskSourceEnum.LOCAL,
  ) ?? [];
  const selectableItems = preview?.items.filter((item) => item.selectable) ?? [];

  const selectedItems = useMemo(
    () => preview?.items.filter((item) => selectedKeys.includes(item.key)) ?? [],
    [preview, selectedKeys],
  );

  const onToggle = (item: IExamRiskCopyFromRiskCandidate) => {
    if (!item.selectable) return;
    setSelectedKeys((current) => {
      const already = current.includes(item.key);
      if (already) return current.filter((key) => key !== item.key);

      const sameExamKeys = new Set(
        (preview?.items ?? [])
          .filter((candidate) => candidate.examId === item.examId)
          .map((candidate) => candidate.key),
      );

      return [...current.filter((key) => !sameExamKeys.has(key)), item.key];
    });
  };

  const onToggleAll = (checked: boolean) => {
    setSelectedKeys(checked ? selectAvailableCopyKeys(selectableItems) : []);
  };

  const onConfirm = async () => {
    if (!sourceRisk?.id || !selectedItems.length) return;
    try {
      const response = await mutation.mutateAsync({
        companyId,
        sourceRiskId: sourceRisk.id,
        targetRiskId,
        libraryOnly,
        dryRun: false,
        publishAsSystemRule: isMasterAdmin && allowLibraryPublication && publishAsSystemRule,
        items: selectedItems.map((item) => ({
          examId: item.examId,
          source: item.source,
          sourceLinkId: item.sourceLinkId,
        })),
      });
      setResult(response);
      if (response.summary.created > 0) {
        onSuccess();
      }
    } catch {
      // Mensagem específica no Alert; o preview permanece para nova tentativa.
    }
  };

  const copyCompletedWithCreates = Boolean(
    result && result.summary.created > 0,
  );

  const handleDialogClose = () => {
    onClose();
    if (copyCompletedWithCreates) {
      onCloseParentAfterSuccess?.();
    }
  };

  const libraryPublishFailedCount =
    result?.results.filter((item) => item.systemRule?.action === 'skipped')
      .length ?? 0;

  const allSelected =
    selectableItems.length > 0 &&
    selectedKeys.length === selectAvailableCopyKeys(selectableItems).length;

  return (
    <Dialog
      open={open}
      onClose={mutation.isLoading ? undefined : handleDialogClose}
      PaperProps={{ sx: roundedModalSurfaceSx }}
      maxWidth="lg"
      fullWidth
      disableEnforceFocus
      sx={{ zIndex: (theme) => theme.zIndex.modal + 1 }}
    >
      <DialogTitle component="h2" sx={{ color: 'text.primary', fontSize: { xs: '22px', sm: '26px' },
        fontWeight: 600, lineHeight: 1.3, px: 12, pt: 12, pb: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
        <InputOutlinedIcon sx={{ fontSize: '28px', flexShrink: 0 }} />
        {libraryOnly ? 'Importar padrão de outro risco' : 'Copiar exames de outro fator'}</DialogTitle>
      <DialogContent sx={{ px: 12, pb: 8 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Destino: <strong>{targetRiskName || targetRiskId}</strong>
        </Typography>

        {libraryOnly && <Alert severity="info" sx={{ mb: 6 }}>
          Cria o padrão na Biblioteca para as empresas adotarem. Não adiciona exames à empresa.
        </Alert>}
        <SText color="text.label" fontSize={14} mb={1}>
          Fator de risco de origem
        </SText>
        <RiskSelect
          polished
          allowedRiskIds={allowedRiskIds}
          riskTypeAppearance="glass"
          actionAppearance="glass"
          actionIcon={<InputOutlinedIcon />}
          hideRiskIcon
          disabled={mutation.isLoading || manualSources.isFetching || manualSources.isError}
          sx={{ borderRadius: '24px', mt: 4 }}
          large
          multiple={false}
          text={sourceRisk?.name || 'selecione um risco de origem'}
          tooltipTitle={sourceRisk?.name || 'Somente riscos com exames disponíveis para importar'}
          borderActive={sourceRisk?.id ? 'info' : undefined}
          menuProps={{
            disableAutoFocusItem: true,
            catalogueLayout: true,
            style: { zIndex: theme.zIndex.modal + 2 },
            sx: { zIndex: (theme) => theme.zIndex.modal + 2 },
          }}
          handleSelect={(option: IRiskFactors | (string | number)[]) => {
            if (!option || Array.isArray(option) || !option.id) return;
            if (option.id === targetRiskId) return;
            setSourceRisk(option);
            void loadPreview(option.id);
          }}
        />

        {manualSources.isFetching && <Typography color="text.secondary" variant="body2" sx={{ mt: 3 }}>Verificando origens com exames…</Typography>}
        {manualSources.isError && <Alert severity="warning" sx={{ mt: 4 }}>
          Não foi possível verificar os riscos disponíveis.
          <SActionButton appearance="glass" onClick={() => void manualSources.refetch()} sx={{ ml: 4 }}>Tentar novamente</SActionButton>
        </Alert>}
        {!manualSources.isLoading && !manualSources.isError && !allowedRiskIds.length && <Typography color="text.secondary" variant="body2" sx={{ mt: 3 }}>Nenhum outro risco com exames disponíveis para importar.</Typography>}
        {!preview && !result && <Box sx={{ mt: 10 }}>
          <Typography component="h3" sx={{ color: 'text.primary', fontSize: '16px', fontWeight: 400, mb: 3 }}>
            Sugestões de origem
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 6 }}>
            Riscos da mesma categoria que já têm exames. A semelhança ajuda na busca; revise os parâmetros antes de importar.
          </Typography>
          {sources.isLoading && <Typography color="text.secondary">Buscando riscos com exames…</Typography>}
          {sources.isError && <Alert severity="warning">Não foi possível carregar as sugestões. Você pode buscar o risco acima.</Alert>}
          {!sources.isLoading && !sources.isError && !sources.data?.length && <Typography color="text.secondary">Nenhum risco semelhante com exames disponível. Use a busca acima.</Typography>}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 6 }}>
            {sources.data?.map(source => <SActionButton key={source.id} appearance="glass"
              disabled={mutation.isLoading} startIcon={<InputOutlinedIcon />}
              onClick={() => { setSourceRisk(source); void loadPreview(source.id); }}
              sx={{ '&&': { borderRadius: '20px' }, justifyContent: 'flex-start', textAlign: 'left', whiteSpace: 'normal', p: 8, height: '100%' }}>
              <Box component="span" sx={{ display: 'block' }}>
                <Typography component="span" sx={{ display: 'block', color: 'text.primary', fontWeight: 500 }}>{source.name}</Typography>
                <Typography component="span" variant="body2" sx={{ display: 'block', color: 'text.secondary', mt: 2 }}>
                  {source.examCount} {source.examCount === 1 ? 'exame' : 'exames'} · {source.reason}
                </Typography>
                <Typography component="span" variant="caption" sx={{ display: 'block', color: 'text.secondary', mt: 2 }}>
                  Biblioteca: {source.libraryCount} · Empresa: {source.companyCount}
                </Typography>
              </Box>
            </SActionButton>)}
          </Box>
        </Box>}

        {mutation.isError && !result && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {preview
              ? 'Não foi possível concluir a importação. Confira o resultado antes de tentar novamente.'
              : 'Não foi possível carregar os exames. Tente novamente.'}
          </Alert>
        )}

        {preview && !result && (
          <Box mt={3}>
            {preview.warnings.length > 0 && (
              <Alert severity="info" sx={{ mb: 2 }}>
                {preview.warnings.join(' ')}
              </Alert>
            )}

            {selectableItems.length > 0 && (
              <FormControlLabel
                control={
                  <SCircularCheckbox
                    checked={allSelected}
                    indeterminate={
                      selectedKeys.length > 0 && !allSelected
                    }
                    onChange={(event) => onToggleAll(event.target.checked)}
                  />
                }
                label="Selecionar todos os disponíveis"
                sx={{ color: 'text.primary', '& .MuiFormControlLabel-label': { color: 'text.primary' } }}
              />
            )}

            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
              Biblioteca SimpleSST
            </Typography>
            {libraryItems.length ? (
              <CandidateTable
                items={libraryItems}
                riskRef={targetRisk}
              quantitativeApplicable={targetQuantitativeApplicable}
                selectedKeys={selectedKeys}
                onToggle={onToggle}
              />
            ) : (
              <Typography variant="body2" color="text.secondary">
                Nenhum exame ACTIVE encontrado na Biblioteca para este fator.
              </Typography>
            )}

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Vínculos locais desta empresa
            </Typography>
            {localItems.length ? (
              <CandidateTable
                items={localItems}
                riskRef={targetRisk}
              quantitativeApplicable={targetQuantitativeApplicable}
                selectedKeys={selectedKeys}
                onToggle={onToggle}
              />
            ) : (
              <Typography variant="body2" color="text.secondary">
                Nenhum vínculo local desta empresa para o fator de origem.
              </Typography>
            )}

            {isMasterAdmin && allowLibraryPublication && !libraryOnly && (
              <Box mt={3}>
                <FormControlLabel
                  sx={{ color: 'text.primary', '& .MuiFormControlLabel-label': { color: 'text.primary' } }}
                  label="Criar também regra padrão na Biblioteca Risco × Exame"
                  control={<SCircularCheckbox checked={publishAsSystemRule}
                    onChange={(e) => setPublishAsSystemRule(e.target.checked)} />}
                />
                <SText sx={{ fontSize: 12, color: 'text.light', mt: 1 }}>
                  Aplica-se somente aos exames efetivamente copiados. Não altera
                  o fator de origem. Esta opção não é ligada automaticamente.
                </SText>
              </Box>
            )}
          </Box>
        )}

        {result && (
          <Box mt={3}>
            <Alert
              severity={
                result.summary.errors > 0 || libraryPublishFailedCount > 0
                  ? 'warning'
                  : 'success'
              }
              sx={{ mb: 2 }}
            >
              {result.summary.created} {libraryOnly ? 'padrão(ões) criado(s)' : 'vínculo(s) local(is) criado(s)'},{' '}
              {result.summary.skipped} ignorado(s), {result.summary.errors}{' '}
              erro(s).
            </Alert>
            {result.warnings.length > 0 && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {result.warnings.join(' ')}
              </Alert>
            )}
            <CandidateTable
              items={result.results}
              riskRef={targetRisk}
              quantitativeApplicable={targetQuantitativeApplicable}
              showResultStatus={!libraryOnly}
              showLibraryStatus={result.publishAsSystemRule}
            />
          </Box>
        )}
      </DialogContent>
      <SModalButtons buttons={[]}>
        {!result && (
          <>
            <SActionButton appearance="brand-light" onClick={onClose} disabled={mutation.isLoading}>
              Cancelar
            </SActionButton>
            <SActionButton
              appearance="brand-heavy"
              disabled={
                !selectedItems.length || mutation.isLoading || !sourceRisk?.id || (libraryOnly && !isMasterAdmin)
              }
              onClick={onConfirm}
            >
              {libraryOnly ? 'Importar para a Biblioteca' : 'Copiar selecionados'}
            </SActionButton>
          </>
        )}
        {result && (
          <SActionButton appearance="glass" onClick={handleDialogClose}>
            Fechar
          </SActionButton>
        )}
      </SModalButtons>
    </Dialog>
  );
};
