import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { SModalButtons } from 'components/molecules/SModal';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { modalActionAppearance } from 'components/molecules/SModal/components/SModalButtons/appearance';
import { roundedModalSurfaceSx } from 'components/molecules/SModal/rounded-modal.styles';
import { examRiskPresentationSx } from './exam-risk-presentation.styles';
import { FC, useEffect, useMemo, useState } from 'react';
import { matrixRiskMap } from 'core/constants/maps/matriz-risk.constant';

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
  TextField,
} from '@mui/material';

import { formatExamRiskQualitativeDegreeLabel } from 'core/utils/helpers/exam-risk-degree-display.util';

import {
  useApplyExamRiskSuggestions,
  confirmPreviewedExamRiskSuggestions,
} from '@v2/services/medicine/company-exam-risk-suggestions/hooks/useApplyExamRiskSuggestions';
import {
  ApplyExamRiskSuggestionItemStatusEnum,
  type IApplyExamRiskSuggestionItem,
  type IApplyExamRiskSuggestionsResponse,
  type IResolvedExamRiskConfig,
} from '@v2/services/medicine/company-exam-risk-suggestions/company-exam-risk-suggestions.types';
import type { IExamRiskLinkMissingExam } from '@v2/services/medicine/company-exam-risk-link-status/company-exam-risk-link-status.types';
import { PcmsoLinkStatusEnum } from '@v2/services/medicine/company-exam-risk-link-status/company-exam-risk-link-status.types';
import { pcmsoLinkStatusLabels } from '@v2/services/medicine/company-exam-risk-link-status/pcmso-link-status-display.util';

import {
  formatExamAge,
  formatExamEvents,
  formatExamSex,
} from '@v2/services/medicine/company-exam-risk-coverage/company-exam-risk-coverage-display.util';

type Step = 'select' | 'preview' | 'result';

type Props = {
  open: boolean;
  companyId: string;
  workspaceId?: string;
  riskId: string;
  riskName: string;
  riskType?: string;
  riskEsocialCode?: string | null;
  missingExams: IExamRiskLinkMissingExam[];
  onClose: () => void;
  onSuccess: () => void;
};

const getConfigSourceLabel = (
  source: IResolvedExamRiskConfig['configSource'],
) => {
  if (source.periodicityProvidedByUser)
    return 'Regra da biblioteca + periodicidade informada pela empresa';
  if (source.ruleExamRowId) return 'Regra da biblioteca';
  if (source.usedCompanyDefaults) return 'Padrões PCMSO da empresa';
  if (source.usedCreationDefaults) return 'Padrões de criação';
  return '-';
};

const getItemStatusLabel = (
  status: ApplyExamRiskSuggestionItemStatusEnum,
  dryRun: boolean,
) => {
  switch (status) {
    case ApplyExamRiskSuggestionItemStatusEnum.CREATED:
      return dryRun ? 'Pronto para criar' : 'Criado';
    case ApplyExamRiskSuggestionItemStatusEnum.SKIPPED_ALREADY_LINKED:
      return 'Já vinculado';
    case ApplyExamRiskSuggestionItemStatusEnum.SKIPPED_NOT_RECOMMENDED:
      return 'Não recomendado';
    case ApplyExamRiskSuggestionItemStatusEnum.SKIPPED_NOT_CHARACTERIZED:
      return pcmsoLinkStatusLabels[PcmsoLinkStatusEnum.RISK_NOT_CHARACTERIZED];
    case ApplyExamRiskSuggestionItemStatusEnum.SKIPPED_NO_LIBRARY_REFERENCE:
      return pcmsoLinkStatusLabels[PcmsoLinkStatusEnum.NO_LIBRARY_REFERENCE];
    case ApplyExamRiskSuggestionItemStatusEnum.SKIPPED_NOT_SELECTED:
      return 'Não selecionado';
    case ApplyExamRiskSuggestionItemStatusEnum.ERROR:
      return 'Erro';
    default:
      return status;
  }
};

export const PreviewTable: FC<{
  items: IApplyExamRiskSuggestionItem[];
  dryRun: boolean;
  riskRef?: {
    type?: string;
    esocialCode?: string | null;
    quantitativeLimitApplicable?: boolean;
  };
}> = ({ items, dryRun, riskRef }) => (
  <Table size="small">
    <TableHead>
      <TableRow>
        <TableCell>Exame</TableCell>
        <TableCell>Eventos</TableCell>
        <TableCell>Sexo</TableCell>
        <TableCell>Faixa etária</TableCell>
        <TableCell>Validade (meses)</TableCell>
        <TableCell>Considerar (dias)</TableCell>
        <TableCell>Qualitativo</TableCell>
        <TableCell>Quantitativo</TableCell>
        <TableCell>Motivo / observações</TableCell>
        <TableCell>Origem</TableCell>
        <TableCell>Status</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {items.map((item) => (
        <TableRow key={item.examId}>
          <TableCell>{item.examName}</TableCell>
          <TableCell>{formatExamEvents(item.proposedConfig)}</TableCell>
          <TableCell>{formatExamSex(item.proposedConfig)}</TableCell>
          <TableCell>{formatExamAge(item.proposedConfig)}</TableCell>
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
            {riskRef?.quantitativeLimitApplicable === false
              ? 'Não aplicável'
              : riskRef?.quantitativeLimitApplicable !== true
                ? 'Elegibilidade não resolvida'
                : item.proposedConfig.minRiskDegreeQuantity == null
                  ? 'Não informado'
                  : (matrixRiskMap[
                      item.proposedConfig
                        .minRiskDegreeQuantity as keyof typeof matrixRiskMap
                    ]?.label ?? 'Valor inválido')}
          </TableCell>
          <TableCell>{item.message ?? '—'}</TableCell>
          <TableCell>
            {getConfigSourceLabel(item.proposedConfig.configSource)}
          </TableCell>
          <TableCell>{getItemStatusLabel(item.status, dryRun)}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

export const ApplyExamRiskSuggestionsModal: FC<Props> = ({
  open,
  companyId,
  workspaceId,
  riskId,
  riskName,
  riskType,
  riskEsocialCode,
  missingExams,
  onClose,
  onSuccess,
}) => {
  const applyMutation = useApplyExamRiskSuggestions();
  const [step, setStep] = useState<Step>('select');
  const [confirmError, setConfirmError] = useState('');
  const [periodicities, setPeriodicities] = useState<Record<number, string>>(
    {},
  );
  const [previewDirty, setPreviewDirty] = useState(false);
  const [selectedExamIds, setSelectedExamIds] = useState<number[]>([]);
  const [previewData, setPreviewData] =
    useState<IApplyExamRiskSuggestionsResponse | null>(null);
  const [resultData, setResultData] =
    useState<IApplyExamRiskSuggestionsResponse | null>(null);

  const allExamIds = useMemo(
    () => missingExams.map((exam) => exam.examId),
    [missingExams],
  );

  const riskRef = useMemo(
    () => ({
      type: riskType,
      esocialCode: riskEsocialCode,
      quantitativeLimitApplicable: (resultData ?? previewData)?.meta
        .quantitativeLimitApplicable,
    }),
    [riskEsocialCode, riskType, resultData, previewData],
  );

  useEffect(() => {
    if (!open) return;
    setStep('select');
    setPeriodicities({});
    setPreviewDirty(false);
    setSelectedExamIds(allExamIds);
    setPreviewData(null);
    setResultData(null);
    setConfirmError('');
    applyMutation.reset();
  }, [open, allExamIds]);

  const onToggleExam = (examId: number) => {
    setSelectedExamIds((current) =>
      current.includes(examId)
        ? current.filter((id) => id !== examId)
        : [...current, examId],
    );
  };

  const onToggleAll = (checked: boolean) => {
    setSelectedExamIds(checked ? allExamIds : []);
  };

  const missingPeriodicities = Object.entries(periodicities)
    .filter(
      ([id, value]) => selectedExamIds.includes(Number(id)) && value !== '',
    )
    .map(([id, value]) => ({
      examId: Number(id),
      validityInMonths: Number(value),
    }));
  const invalidPeriodicity = missingPeriodicities.some(
    (row) =>
      !Number.isSafeInteger(row.validityInMonths) || row.validityInMonths <= 0,
  );

  const onPreview = async () => {
    if (
      !selectedExamIds.length ||
      applyMutation.isLoading ||
      invalidPeriodicity
    )
      return;
    setConfirmError('');
    try {
      const response = await applyMutation.mutateAsync({
        companyId,
        riskId,
        examIds: selectedExamIds,
        missingPeriodicities,
        workspaceId,
        dryRun: true,
      });
      setPreviewData(response);
      setPreviewDirty(false);
      setStep('preview');
    } catch (error: any) {
      if (error?.response?.status === 409) {
        setPeriodicities({});
        setPreviewDirty(false);
        setPreviewData(null);
        setStep('select');
      }
      setConfirmError(
        error?.response?.status === 409
          ? 'O padrão foi atualizado. Refaça a prévia para adotar os parâmetros atuais.'
          : 'Não foi possível carregar a prévia. Nenhum exame foi adotado por esta solicitação.',
      );
    }
  };

  const onConfirm = async () => {
    if (
      previewDirty ||
      !selectedExamIds.length ||
      !previewData?.previewFingerprint ||
      applyMutation.isLoading
    )
      return;
    setConfirmError('');
    try {
      const response = await confirmPreviewedExamRiskSuggestions(
        applyMutation.mutateAsync,
        {
          companyId,
          riskId,
          examIds: selectedExamIds,
          missingPeriodicities,
          workspaceId,
          dryRun: false,
          expectedPreviewFingerprint: previewData.previewFingerprint,
        },
        onSuccess,
      );
      setResultData(response);
      setStep('result');
    } catch (error: any) {
      setPreviewData(null);
      setPeriodicities({});
      setPreviewDirty(false);
      setStep('select');
      setConfirmError(
        error?.response?.status === 409
          ? 'As recomendações ou os vínculos mudaram. Refaça a prévia antes de confirmar.'
          : 'Não foi possível concluir a adoção. Os dados serão atualizados; confira os vínculos e refaça a prévia.',
      );
    }
  };

  const previewItems = useMemo(() => {
    if (!previewData) return [];
    return previewData.items.filter(
      (item) =>
        item.status !==
        ApplyExamRiskSuggestionItemStatusEnum.SKIPPED_NOT_SELECTED,
    );
  }, [previewData]);

  const resultItems = resultData?.items ?? [];
  const isLoading = applyMutation.isLoading;
  const allSelected =
    selectedExamIds.length === allExamIds.length && allExamIds.length > 0;

  return (
    <Dialog
      PaperProps={{
        sx: {
          ...roundedModalSurfaceSx,
          '& .MuiDialogTitle-root, & .MuiFormControlLabel-root, & .MuiFormControlLabel-label, & .MuiFormLabel-root':
            { color: 'text.primary' },
        },
      }}
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      sx={[
        ...(Array.isArray(examRiskPresentationSx)
          ? examRiskPresentationSx
          : [examRiskPresentationSx]),
        {
          '& .MuiDialog-paper': {
            borderRadius: '24px',
            backgroundImage: 'none',
            color: 'text.primary',
          },
          '& .MuiDialogTitle-root': { color: 'text.primary', fontWeight: 700 },
        },
      ]}
    >
      <DialogTitle>
        {step === 'select' && 'Exames recomendados ausentes'}
        {step === 'preview' && 'Pré-visualização dos vínculos'}
        {step === 'result' && 'Resultado da criação'}
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Risco: <strong>{riskName}</strong>
        </Typography>

        {step === 'select' && (
          <Box>
            <Typography variant="body2" color="text.primary" sx={{ mb: 2 }}>
              Selecione os exames recomendados que deseja vincular a este risco.
            </Typography>
            <FormControlLabel
              sx={{ color: 'text.primary', '& .MuiFormControlLabel-label': { color: 'text.primary' } }}
              control={
                <SCircularCheckbox
                  checked={allSelected}
                  indeterminate={selectedExamIds.length > 0 && !allSelected}
                  onChange={(event) => onToggleAll(event.target.checked)}
                />
              }
              label="Selecionar todos"
            />
            <Divider sx={{ my: 1 }} />
            {missingExams.map((exam) => (
              <FormControlLabel
              sx={{ color: 'text.primary', '& .MuiFormControlLabel-label': { color: 'text.primary' } }}
                key={exam.examId}
                control={
                  <SCircularCheckbox
                          checked={selectedExamIds.includes(exam.examId)}
                    onChange={() => onToggleExam(exam.examId)}
                  />
                }
                label={exam.examName}
              />
            ))}
          </Box>
        )}

        {step === 'preview' && previewData && (
          <Box>
            <Alert severity="info" sx={{ mb: 2 }}>
              Apenas os exames marcados como "Pronto para criar" serão
              incluídos. Exames com erro não serão adotados. Nenhum vínculo
              existente será alterado.
            </Alert>
            {previewData.warnings.length > 0 && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {previewData.warnings.join(' ')}
              </Alert>
            )}
            {previewItems
              .filter(
                (item) =>
                  item.status === ApplyExamRiskSuggestionItemStatusEnum.ERROR &&
                  item.proposedConfig.isPeriodic &&
                  item.proposedConfig.validityInMonths == null,
              )
              .map((item) => (
                <Box key={item.examId} sx={{ my: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label={`Periodicidade em meses — ${item.examName}`}
                    value={periodicities[item.examId] ?? ''}
                    disabled={isLoading}
                    inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                    onChange={(event) => {
                      setPeriodicities((previous) => ({
                        ...previous,
                        [item.examId]: event.target.value,
                      }));
                      setPreviewDirty(true);
                    }}
                    helperText="A recomendação não informa os meses. Preencha somente o valor definido pela empresa; os demais parâmetros serão mantidos como no padrão. Depois, atualize a prévia."
                  />
                </Box>
              ))}
            {(previewDirty ||
              previewItems.some(
                (item) =>
                  item.proposedConfig.configSource.periodicityProvidedByUser,
              )) && (
              <SActionButton
                appearance="brand-light"
                disabled={isLoading || invalidPeriodicity}
                onClick={onPreview}
              >
                Atualizar prévia
              </SActionButton>
            )}
            <PreviewTable items={previewItems} dryRun riskRef={riskRef} />
          </Box>
        )}

        {step === 'result' && resultData && (
          <Box>
            <Alert
              severity={
                resultData.summary.errors > 0 || resultData.warnings.length > 0
                  ? 'warning'
                  : 'success'
              }
              sx={{ mb: 2 }}
            >
              {resultData.summary.created} criado(s),{' '}
              {resultData.summary.skipped} ignorado(s),{' '}
              {resultData.summary.errors} erro(s).
            </Alert>
            {resultData.warnings.length > 0 && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {resultData.warnings.join(' ')}
              </Alert>
            )}
            <PreviewTable
              items={resultItems}
              dryRun={false}
              riskRef={riskRef}
            />
          </Box>
        )}

        {confirmError && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {confirmError}
          </Alert>
        )}
        {applyMutation.isError && !confirmError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            Não foi possível processar a solicitação. Tente novamente.
          </Alert>
        )}
      </DialogContent>

      <SModalButtons buttons={[]} mt={0} px={12} py={8}>
        {step === 'select' && (
          <>
            <SActionButton
              appearance={modalActionAppearance({
                text: 'Cancelar',
                primary: false,
              })}
              onClick={onClose}
            >
              Cancelar
            </SActionButton>
            <SActionButton
              appearance={modalActionAppearance({ text: '', primary: true })}
              disabled={!selectedExamIds.length || isLoading}
              onClick={onPreview}
            >
              Próximo
            </SActionButton>
          </>
        )}
        {step === 'preview' && (
          <>
            <SActionButton
              appearance={modalActionAppearance({
                text: 'Voltar',
                primary: false,
              })}
              onClick={() => setStep('select')}
              disabled={isLoading}
            >
              Voltar
            </SActionButton>
            <SActionButton
              appearance={modalActionAppearance({
                text: 'Cancelar',
                primary: false,
              })}
              onClick={onClose}
              disabled={isLoading}
            >
              Cancelar
            </SActionButton>
            <SActionButton
              appearance={modalActionAppearance({ text: '', primary: true })}
              disabled={
                isLoading ||
                previewDirty ||
                !previewData?.previewFingerprint ||
                !previewData?.summary.created
              }
              onClick={onConfirm}
            >
              Confirmar
            </SActionButton>
          </>
        )}
        {step === 'result' && (
          <SActionButton
            appearance={modalActionAppearance({
              text: 'Fechar',
              primary: false,
            })}
            onClick={onClose}
          >
            Fechar
          </SActionButton>
        )}
      </SModalButtons>
    </Dialog>
  );
};
