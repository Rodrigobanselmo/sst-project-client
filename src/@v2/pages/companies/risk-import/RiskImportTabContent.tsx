import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useEffect, useRef, useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Autocomplete,
  Box,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { api } from 'core/services/apiClient';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import {
  incompatibleMappingLines,
  incompatibleMappingGroups,
} from './mapping-compatibility';
import { AutomaticPreviewValidation } from './AutomaticPreviewValidation';
import { CreateImportSector } from './CreateImportSector';
import { PsychosocialComplement } from './PsychosocialComplement';

type Option = { id: string; name: string; severity?: number };
type Row = {
  line: number;
  sector: string;
  factor: string;
  method: string;
  favorablePercent: number;
  probability: number;
  severity?: number;
  document: string;
  page: number;
  sectorId?: string;
  riskId?: string;
  sectorName?: string;
  riskName?: string;
  status: string;
  conflictingLines?: number[];
  exclusionReason?: string;
  errors: string[];
};
type Preview = {
  previewHash: string;
  canImport: boolean;
  sectors: Option[];
  factors: Option[];
  rows: Row[];
  workspace: Option;
};
type ImportReport = {
  id: string;
  title?: string;
  importedAt: string;
  count: number;
  workspaceName: string;
  rule?: string;
  rows: {
    sector: string;
    sectorName: string;
    factor: string;
    riskName: string;
    favorablePercent: number;
    probability: number;
    severity: number;
    label: string | null;
    level: number | null;
    document: string;
    page: number;
    riskFactorDataId: string;
  }[];
};
const message = (error: unknown) => {
  const data = (
    error as { response?: { data?: { message?: string | string[] } } }
  )?.response?.data?.message;
  return Array.isArray(data)
    ? data.join(' ')
    : data || 'Não foi possível concluir. Tente novamente.';
};

export function RiskImportTabContent({
  workspaceId,
  queryEnabled = true,
}: {
  workspaceId?: string;
  queryEnabled?: boolean;
}) {
  const { companyId } = useGetCompanyId();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<{ name: string; base64: string }>();
  const [preview, setPreview] = useState<Preview>();
  const [sectors, setSectors] = useState<Record<string, string>>({});
  const [factors, setFactors] = useState<Record<string, string>>({});
  const [excludedSectors, setExcludedSectors] = useState<string[]>([]);
  const [excludedFactors, setExcludedFactors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reports, setReports] = useState<ImportReport[]>();
  const reviewFeedback = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const hasUnsavedPreview = !!preview;
  useEffect(() => {
    if (!hasUnsavedPreview) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnsavedPreview]);
  useEffect(() => {
    generation.current++;
    setFile(undefined);
    setPreview(undefined);
    setSectors({});
    setFactors({});
    setExcludedSectors([]);
    setExcludedFactors([]);
    setError('');
    setSuccess('');
    setConfirmed(false);
    setBusy(false);
    setDirty(false);
    setReports(undefined);
    if (input.current) input.current.value = '';
    return () => {
      generation.current++;
    };
  }, [companyId, workspaceId]);

  async function readFile(selected?: File) {
    const current = ++generation.current;
    setPreview(undefined);
    setFile(undefined);
    setSectors({});
    setFactors({});
    setExcludedSectors([]);
    setExcludedFactors([]);
    setError('');
    setSuccess('');
    setConfirmed(false);
    setDirty(false);
    if (!selected) return;
    if (!/\.xlsx$/i.test(selected.name) || selected.size > 2_000_000) {
      setError('Selecione um arquivo .xlsx de até 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (current === generation.current)
        setFile({
          name: selected.name,
          base64: String(reader.result).split(',')[1],
        });
    };
    reader.onerror = () => {
      if (current === generation.current)
        setError('Não foi possível ler o arquivo.');
    };
    reader.readAsDataURL(selected);
  }

  async function review(automatic = false) {
    if (!file || !workspaceId || !companyId) return;
    const current = ++generation.current;
    setBusy(true);
    setError('');
    setSuccess('');
    setConfirmed(false);
    try {
      const { data } = await api.post<Preview>(
        `/risk-data/psychosocial-import/${companyId}/preview`,
        {
          fileBase64: file.base64,
          workspaceId,
          sectors,
          factors,
          excludedSectors,
          excludedFactors,
        },
      );
      if (current !== generation.current) return;
      setPreview(data);
      setDirty(false);
      if (!automatic)
        requestAnimationFrame(() =>
          reviewFeedback.current?.scrollIntoView({
            block: 'center',
            behavior: 'smooth',
          }),
        );
    } catch (error) {
      if (current === generation.current) {
        setError(message(error));
        setDirty(true);
      }
    } finally {
      if (current === generation.current) setBusy(false);
    }
  }

  async function commit() {
    if (
      !preview?.canImport ||
      !confirmed ||
      dirty ||
      !file ||
      !workspaceId ||
      !companyId
    )
      return;
    const current = ++generation.current;
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post<{
        imported: number;
        skipped: number;
        excluded?: number;
        psychosocialImportReport?: ImportReport;
      }>(`/risk-data/psychosocial-import/${companyId}/commit`, {
        fileBase64: file.base64,
        workspaceId,
        sectors,
        factors,
        previewHash: preview.previewHash,
        excludedSectors,
        excludedFactors,
      });
      if (current !== generation.current) return;
      setSuccess(
        `${data.imported} avaliações importadas. ${data.skipped} já estavam importadas. ${data.excluded || 0} deixadas fora por sua escolha. A severidade e a matriz utilizadas são as do SimpleSST.`,
      );
      setPreview(undefined);
      setConfirmed(false);
      const savedReport = data.psychosocialImportReport;
      if (savedReport)
        setReports((old) => [
          { ...savedReport, count: savedReport.rows.length },
          ...(old || []).filter((report) => report.id !== savedReport.id),
        ]);
      void queryClient.invalidateQueries();
    } catch (error) {
      if (current === generation.current) {
        setError(message(error));
        setDirty(true);
        setConfirmed(false);
      }
    } finally {
      if (current === generation.current) setBusy(false);
    }
  }

  async function loadHistory() {
    if (!companyId || !workspaceId) return;
    const current = ++generation.current;
    setBusy(true);
    setError('');
    try {
      const savedReports = await api.get<ImportReport[]>(
        `/risk-data/psychosocial-import/${companyId}/reports/${workspaceId}`,
      );
      if (current === generation.current) setReports(savedReports.data);
    } catch (error) {
      if (current === generation.current) setError(message(error));
    } finally {
      if (current === generation.current) setBusy(false);
    }
  }

  async function downloadReport(report: ImportReport) {
    if (!companyId || !workspaceId) return;
    const current = ++generation.current;
    setBusy(true);
    setError('');
    try {
      const { data } = await api.get<Blob>(
        `/risk-data/psychosocial-import/${companyId}/reports/${workspaceId}/${report.id}/pdf`,
        { responseType: 'blob' },
      );
      if (current !== generation.current) return;
      const url = URL.createObjectURL(data),
        link = document.createElement('a');
      link.href = url;
      link.download = `importacao-psicossocial-${report.id}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      if (current === generation.current) setError(message(error));
    } finally {
      if (current === generation.current) setBusy(false);
    }
  }

  const currentRows =
    preview?.rows.map((row) => ({
      ...row,
      sectorId: Object.prototype.hasOwnProperty.call(sectors, row.sector)
        ? sectors[row.sector]
        : row.sectorId,
      riskId: Object.prototype.hasOwnProperty.call(factors, row.factor)
        ? factors[row.factor]
        : row.riskId,
      excluded:
        excludedSectors.includes(row.sector) ||
        excludedFactors.includes(row.factor),
    })) || [];
  const conflictGroups = new Map<string, typeof currentRows>();
  for (const row of currentRows) {
    if (row.excluded || !row.sectorId || !row.riskId) continue;
    const key = `${row.sectorId}:${row.riskId}`;
    conflictGroups.set(key, [...(conflictGroups.get(key) || []), row]);
  }
  const conflicts = [...conflictGroups.values()].filter(
    (rows) => rows.length > 1,
  );

  const mapping = (kind: 'sector' | 'factor', source: string) => {
    if (!preview) return null;
    const options = kind === 'sector' ? preview.sectors : preview.factors;
    const values = kind === 'sector' ? sectors : factors;
    const sample = preview.rows.find(
      (row) => (kind === 'sector' ? row.sector : row.factor) === source,
    )!;
    const id = Object.prototype.hasOwnProperty.call(values, source)
      ? values[source]
      : kind === 'sector'
        ? sample.sectorId
        : sample.riskId;
    const excluded = (
      kind === 'sector' ? excludedSectors : excludedFactors
    ).includes(source);
    const sourceRows = currentRows.filter(
      (row) => (kind === 'sector' ? row.sector : row.factor) === source,
    );
    const incompatible = (candidateId: string) =>
      incompatibleMappingLines(currentRows, kind, source, candidateId);
    const incompatibilityText = (candidateId: string) => {
      const groups = incompatibleMappingGroups(
        currentRows,
        kind,
        source,
        candidateId,
      );
      if (!groups.length) return '';
      const details = groups
        .map((rows) => {
          const factorName =
            preview.factors.find(
              (option) =>
                option.id ===
                (kind === 'factor' ? candidateId : rows[0].riskId),
            )?.name || 'Fator de destino';
          return `${factorName}: ${rows.map((row) => `${row.sector} / ${row.factor} (linha ${row.line})`).join(' × ')}`;
        })
        .join('; ');
      return `${kind === 'sector' ? 'Conflito entre setores: esta escolha juntaria resultados de setores diferentes no mesmo setor e fator.' : 'Conflito entre fatores: esta escolha juntaria dimensões diferentes no mesmo fator e setor.'} ${details}. Nenhum desses resultados foi gravado por esta prévia.`;
    };
    return (
      <Stack key={source} spacing={2}>
        <Autocomplete
          id={`import-${kind}-${source}`}
          fullWidth
          openOnFocus
          disabled={busy || excluded}
          options={options}
          value={options.find((option) => option.id === id) || null}
          getOptionLabel={(option) =>
            `${option.name}${option.severity != null ? ` (severidade ${option.severity})` : ''}`
          }
          isOptionEqualToValue={(a, b) => a.id === b.id}
          componentsProps={{
            paper: {
              sx: (theme) => ({
                bgcolor: theme.palette.mode === 'dark' ? '#1b2330' : '#ffffff',
                color: theme.palette.mode === 'dark' ? '#f1f5f9' : '#172033',
                '& .MuiAutocomplete-option[aria-disabled="true"]': {
                  opacity: 1,
                  color: theme.palette.mode === 'dark' ? '#cbd5e1' : '#475569',
                  cursor: 'not-allowed',
                },
                '& .MuiAutocomplete-option .MuiTypography-root': {
                  color: 'inherit',
                },
                '& .MuiAutocomplete-option[aria-disabled="true"] .MuiTypography-body2':
                  {
                    color:
                      theme.palette.mode === 'dark' ? '#e5c77b' : '#76520b',
                  },
              }),
            },
          }}
          disabledItemsFocusable
          getOptionDisabled={(option) => incompatible(option.id).length > 0}
          renderOption={(props, option) => (
            <li {...props}>
              <Stack>
                <Typography>
                  {option.name}
                  {option.severity != null
                    ? ` (severidade ${option.severity})`
                    : ''}
                </Typography>
                {!!incompatible(option.id).length && (
                  <Typography variant="body2">
                    {incompatibilityText(option.id)}
                  </Typography>
                )}
              </Stack>
            </li>
          )}
          onChange={(_, value) => {
            if (value && incompatible(value.id).length) return;
            (kind === 'sector' ? setSectors : setFactors)((old) => ({
              ...old,
              [source]: value?.id || '',
            }));
            setDirty(true);
            setConfirmed(false);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label={source}
              error={!excluded && !id}
              helperText={
                excluded
                  ? 'Fora desta importação por sua escolha.'
                  : !id
                    ? kind === 'sector'
                      ? 'Vínculo pendente: selecione o setor correspondente no estabelecimento.'
                      : 'Vínculo pendente: selecione o fator psicossocial correspondente no cadastro.'
                    : kind === 'sector'
                      ? 'Setor do estabelecimento selecionado'
                      : 'Fator psicossocial do cadastro SimpleSST'
              }
            />
          )}
        />
        {kind === 'sector' && companyId && workspaceId && (
          <CreateImportSector
            companyId={companyId}
            workspaceId={workspaceId}
            source={source}
            disabled={busy || excluded}
            onCreated={(option) => {
              setPreview((old) =>
                old ? { ...old, sectors: [...old.sectors, option] } : old,
              );
              setSectors((old) => ({ ...old, [source]: option.id }));
              setDirty(true);
              setConfirmed(false);
            }}
          />
        )}
        <FormControlLabel
          control={
            <Checkbox
              icon={<RadioButtonUncheckedIcon />}
              checkedIcon={<CheckCircleIcon />}
              checked={excluded}
              disabled={busy}
              onChange={(event) => {
                (kind === 'sector' ? setExcludedSectors : setExcludedFactors)(
                  (old) =>
                    event.target.checked
                      ? [...old, source]
                      : old.filter((name) => name !== source),
                );
                setDirty(true);
                setConfirmed(false);
              }}
            />
          }
          label={`Deixar ${kind === 'sector' ? 'o setor' : 'o fator'} ${source} fora desta importação (${sourceRows.length} linhas)`}
        />
      </Stack>
    );
  };

  return (
    <Stack
      spacing={8}
      sx={(theme) => ({
        p: '24px',
        color: 'text.primary',
        '& .MuiOutlinedInput-root': { borderRadius: '18px' },
        '& section': { pt: 6, borderTop: '1px solid', borderColor: 'divider' },
        '& section > .MuiTypography-h6': {
          fontWeight: 700,
          fontSize: '1.15rem',
        },
        '& .MuiTableContainer-root': {
          border: 0,
          boxShadow: 'none',
          background: 'transparent',
        },
        '& .MuiTable-root, & .MuiTableBody-root, & .MuiTableRow-root, & .MuiTableCell-root':
          { backgroundColor: 'transparent' },
        '& .MuiTableHead-root .MuiTableCell-root': {
          fontWeight: 700,
          color: theme.palette.mode === 'dark' ? '#ffffff' : '#172033',
          borderBottom: '2px solid',
          borderColor: theme.palette.mode === 'dark' ? '#e2e8f0' : '#64748b',
          py: 4,
        },
        '& .MuiTableBody-root .MuiTableCell-root': {
          py: 3,
          borderBottomColor: 'divider',
        },
        ...(theme.palette.mode === 'dark' && {
          '& .MuiTypography-root, & .MuiTableCell-root': { color: '#e2e8f0' },
          '& .MuiInputLabel-root, & .MuiFormHelperText-root': {
            color: '#cbd5e1',
          },
          '& .MuiInputLabel-root.Mui-focused': { color: '#f8fafc' },
          '& .MuiInputLabel-root.Mui-error, & .MuiFormHelperText-root.Mui-error':
            { color: '#ff8a80' },
          '& .MuiInputBase-input': { color: '#e2e8f0' },
        }),
      })}
    >
      {preview && (
        <AutomaticPreviewValidation
          revision={JSON.stringify([
            companyId,
            workspaceId,
            sectors,
            factors,
            excludedSectors,
            excludedFactors,
          ])}
          dirty={dirty}
          busy={busy}
          validate={() => void review(true)}
        />
      )}
      <Typography variant="h5">
        Importar fatores de riscos psicossociais
      </Typography>
      <Typography color="text.secondary">
        Importe uma avaliação externa por setor e informe o método utilizado. O
        percentual favorável determina a probabilidade. O nível de risco é
        calculado com a severidade e a matriz do SimpleSST.
      </Typography>
      <Accordion
        disableGutters
        sx={{
          boxShadow: 'none',
          background: 'transparent',
          '&:before': { display: 'none' },
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '999px !important',
          '&.Mui-expanded': { borderRadius: '28px !important' },
          '& .MuiAccordionSummary-root': {
            borderRadius: '999px',
            px: 8,
            minHeight: 56,
          },
          '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
            transform: 'rotate(90deg)',
          },
        }}
      >
        <AccordionSummary expandIcon={<ChevronRightIcon />}>
          <Typography>
            Como preparar a planilha e interpretar os resultados
          </Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" color="text.secondary">
            Informe percentual favorável de 0 a 100, com valores maiores
            indicando condição mais favorável. Não informe médias, percentis ou
            percentuais desfavoráveis. Faixas de conversão: 90 a 100 → P1; 75 a
            menos de 90 → P2; 60 a menos de 75 → P3; 40 a menos de 60 → P4;
            abaixo de 40 → P5. A importação registra a origem e não cria
            respostas nem participantes de formulário.
          </Typography>
        </AccordionDetails>
      </Accordion>
      <SToolbarBar sx={{ width: '100%' }}>
        <SActionButton
          appearance="glass"
          href="/models/importacao-psicossocial-modelo.xlsx"
          download
        >
          Baixar modelo Excel
        </SActionButton>
        <SActionButton
          appearance="glass"
          component="label"
          disabled={busy || !workspaceId || !queryEnabled}
        >
          Selecionar planilha
          <input
            ref={input}
            hidden
            type="file"
            accept=".xlsx"
            onChange={(event) => void readFile(event.target.files?.[0])}
          />
        </SActionButton>
        <SActionButton
          appearance="brand-heavy"
          disabled={!file || busy || !workspaceId || !queryEnabled}
          onClick={() => void review()}
        >
          {preview ? 'Atualizar prévia' : 'Conferir planilha'}
        </SActionButton>
        <SActionButton
          appearance="glass"
          disabled={busy || !workspaceId || !queryEnabled}
          onClick={() => void loadHistory()}
        >
          Consultar avaliações importadas
        </SActionButton>
        {busy && <CircularProgress size={24} />}
      </SToolbarBar>
      {!workspaceId && (
        <Alert severity="warning">
          Selecione um estabelecimento no topo da página para importar os
          setores correspondentes.
        </Alert>
      )}
      {file && <Typography>{file.name}</Typography>}
      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">{success}</Alert>}
      {preview && !dirty && !busy && (
        <Alert
          ref={reviewFeedback}
          role="status"
          severity={preview.canImport ? 'success' : 'warning'}
        >
          <Typography component="div" fontWeight={600}>
            {preview.canImport
              ? `Prévia validada: ${preview.rows.filter((row) => row.status === 'ready').length} avaliações prontas; ${preview.rows.filter((row) => row.status === 'excluded').length} linhas deixadas fora. Confira os resultados antes de confirmar a importação.`
              : `Prévia atualizada: ${preview.rows.filter((row) => row.errors.length).length} de ${preview.rows.length} linhas com pendências. Nenhuma avaliação foi importada.`}
          </Typography>
          {!preview.canImport && (
            <>
              <Typography component="div">
                {Array.from(
                  new Set(
                    preview.rows
                      .flatMap((row) => row.errors)
                      .filter(
                        (error) => !error.startsWith('Setor/fator duplicado'),
                      ),
                  ),
                ).join(' ')}
              </Typography>
              <Typography component="div">
                Resolva os vínculos pendentes ou as duplicidades indicadas
                abaixo. A validação será refeita automaticamente após suas
                alterações.
              </Typography>
            </>
          )}
        </Alert>
      )}
      {reports && (
        <Stack spacing={8}>
          <Typography variant="h6">
            Histórico de importações ({reports.length})
          </Typography>
          <Typography color="text.secondary">
            Cada registro reúne somente as avaliações daquela importação. Os
            dados e o PDF preservam o resultado confirmado naquele momento,
            mesmo após alterações no inventário.
          </Typography>
          {!reports.length && (
            <Typography>
              Nenhuma importação registrada neste estabelecimento.
            </Typography>
          )}
          {reports.map((report) => (
            <Accordion
              key={report.id}
              disableGutters
              sx={{
                border: 1,
                borderColor: 'divider',
                boxShadow: 'none',
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={<ChevronRightIcon />}
                aria-controls={`import-report-${report.id}`}
                id={`import-report-header-${report.id}`}
              >
                <Stack
                  spacing={3}
                  sx={{ minWidth: 0, overflowWrap: 'anywhere' }}
                >
                  <Typography fontWeight={600}>
                    {report.title ||
                      [...new Set(report.rows.map((row) => row.document))]
                        .filter(Boolean)
                        .join(' / ') ||
                      'Importação psicossocial externa'}
                  </Typography>
                  <Typography variant="body2">
                    {new Date(report.importedAt).toLocaleString('pt-BR')} —{' '}
                    {report.count} avaliações — {report.workspaceName}
                  </Typography>
                  <Typography variant="caption">
                    Registro: {report.id}
                  </Typography>
                </Stack>
              </AccordionSummary>
              <AccordionDetails id={`import-report-${report.id}`}>
                {companyId && workspaceId && (
                  <PsychosocialComplement
                    key={`${companyId}:${workspaceId}:${report.id}`}
                    companyId={companyId}
                    workspaceId={workspaceId}
                    reportId={report.id}
                  />
                )}
                <Stack spacing={8}>
                  <Box>
                    <SActionButton
                      disabled={busy}
                      appearance="glass"
                      onClick={() => void downloadReport(report)}
                    >
                      Baixar PDF para anexar ao PGR
                    </SActionButton>
                  </Box>
                  <TableContainer sx={{ maxHeight: 480 }}>
                    <Table
                      size="small"
                      aria-label={`Avaliações da importação ${report.id}`}
                    >
                      <TableHead>
                        <TableRow>
                          {[
                            'Setor',
                            'Fator',
                            'Favorável (%)',
                            'Probabilidade',
                            'Severidade SimpleSST',
                            'Nível SimpleSST',
                            'Documento de origem',
                          ].map((label) => (
                            <TableCell key={label}>{label}</TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {report.rows.map((row, index) => (
                          <TableRow key={`${row.riskFactorDataId}-${index}`}>
                            <TableCell>{row.sectorName}</TableCell>
                            <TableCell>{row.riskName}</TableCell>
                            <TableCell>
                              {row.favorablePercent.toLocaleString('pt-BR')}
                            </TableCell>
                            <TableCell>{row.probability}</TableCell>
                            <TableCell>{row.severity}</TableCell>
                            <TableCell>
                              {row.label || row.level || 'Não classificado'}
                            </TableCell>
                            <TableCell>
                              {row.document}, p. {row.page}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Stack>
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      )}
      {preview && (
        <>
          <Stack spacing={2}>
            <Typography variant="h6" fontWeight={700}>
              Revisão da importação — {preview.workspace.name}
            </Typography>
            <Typography color="text.secondary">
              {preview.rows.length} linhas do Excel. Ajuste os vínculos abaixo;
              a validação é automática. Os resultados só serão gravados na
              confirmação final.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              As escolhas desta prévia são descartadas se a página for
              recarregada.
            </Typography>
          </Stack>
          <Stack
            component="section"
            aria-label="Vínculos dos setores"
            spacing={6}
          >
            <Typography variant="h6">1. Relacione os setores</Typography>
            <Typography color="text.secondary">
              Cada escolha abaixo associa um setor do relatório ao
              estabelecimento. Não representa um par com a lista de fatores.
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                gap: '24px',
                alignItems: 'start',
              }}
            >
              {[...new Set(preview.rows.map((row) => row.sector))].map(
                (source) => mapping('sector', source),
              )}
            </Box>
          </Stack>
          <Stack
            component="section"
            aria-label="Vínculos dos fatores"
            spacing={6}
          >
            <Typography variant="h6">
              2. Relacione os fatores de risco
            </Typography>
            <Typography color="text.secondary">
              Associe cada dimensão do relatório a um fator equivalente do
              cadastro. A escolha vale para os setores em que essa dimensão foi
              avaliada.
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                gap: '24px',
                alignItems: 'start',
              }}
            >
              {[...new Set(preview.rows.map((row) => row.factor))].map(
                (source) => mapping('factor', source),
              )}
            </Box>
          </Stack>
          <Stack
            component="section"
            aria-label="Conflitos por setor e fator"
            spacing={4}
          >
            <Typography variant="h6">
              3. Conflitos por setor e fator ({conflicts.length})
            </Typography>
            {!conflicts.length ? (
              <Alert severity="info">
                Nenhuma duplicidade entre os vínculos atuais. As alterações são
                validadas automaticamente.
              </Alert>
            ) : (
              <>
                <Alert severity="warning">
                  Os vínculos podem estar corretos individualmente, mas os
                  registros abaixo apontam para o mesmo setor e fator. Resolva
                  cada grupo. Os demais fatores desse setor não estão envolvidos
                  nesse conflito.
                </Alert>
                {conflicts.map((rows) => {
                  const sector = preview.sectors.find(
                    (option) => option.id === rows[0].sectorId,
                  )?.name;
                  const factor = preview.factors.find(
                    (option) => option.id === rows[0].riskId,
                  )?.name;
                  return (
                    <Accordion
                      key={`${rows[0].sectorId}:${rows[0].riskId}`}
                      disableGutters
                      sx={{
                        border: 1,
                        borderColor: 'warning.main',
                        borderRadius: '16px',
                        boxShadow: 'none',
                        '&:before': { display: 'none' },
                      }}
                    >
                      <AccordionSummary expandIcon={<ChevronRightIcon />}>
                        <Stack spacing={1}>
                          <Typography fontWeight={600}>
                            Setor: {sector}
                          </Typography>
                          <Typography>Fator de destino: {factor}</Typography>
                          <Typography variant="body2">
                            {new Set(rows.map((row) => row.sector)).size > 1
                              ? 'Conflito entre setores do relatório'
                              : 'Conflito entre fatores do relatório'}
                          </Typography>
                          <Typography variant="body2">
                            Linhas duplicadas:{' '}
                            {rows.map((row) => row.line).join(', ')}
                          </Typography>
                        </Stack>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Stack spacing={5}>
                          <Typography variant="body2">
                            São resultados distintos para o mesmo destino.
                            Troque apenas vínculos que tenham equivalência real.
                            Deixar um setor ou fator fora afeta todas as suas
                            linhas no arquivo.
                          </Typography>
                          {rows.map((row) => (
                            <Stack
                              key={row.line}
                              spacing={2}
                              sx={{
                                p: 4,
                                border: 1,
                                borderColor: 'divider',
                                borderRadius: '12px',
                              }}
                            >
                              <Typography fontWeight={600}>
                                Linha {row.line}: {row.sector} / {row.factor}
                              </Typography>
                              <Typography variant="body2">
                                Favorável:{' '}
                                {row.favorablePercent.toLocaleString('pt-BR')}%.
                                Origem: {row.document}, p. {row.page}.
                              </Typography>
                              <Stack direction="row" flexWrap="wrap" gap={2}>
                                <SActionButton
                                  size="small"
                                  appearance="glass"
                                  disabled={busy}
                                  onClick={() =>
                                    document
                                      .getElementById(
                                        `import-sector-${row.sector}`,
                                      )
                                      ?.focus()
                                  }
                                >
                                  Trocar setor da linha {row.line}
                                </SActionButton>
                                <SActionButton
                                  size="small"
                                  appearance="glass"
                                  disabled={busy}
                                  onClick={() =>
                                    document
                                      .getElementById(
                                        `import-factor-${row.factor}`,
                                      )
                                      ?.focus()
                                  }
                                >
                                  Trocar fator da linha {row.line}
                                </SActionButton>
                                <SActionButton
                                  size="small"
                                  disabled={busy}
                                  onClick={() => {
                                    setExcludedSectors((old) =>
                                      old.includes(row.sector)
                                        ? old
                                        : [...old, row.sector],
                                    );
                                    setDirty(true);
                                    setConfirmed(false);
                                  }}
                                >
                                  Deixar setor {row.sector} fora
                                </SActionButton>
                                <SActionButton
                                  size="small"
                                  disabled={busy}
                                  onClick={() => {
                                    setExcludedFactors((old) =>
                                      old.includes(row.factor)
                                        ? old
                                        : [...old, row.factor],
                                    );
                                    setDirty(true);
                                    setConfirmed(false);
                                  }}
                                >
                                  Deixar fator {row.factor} fora
                                </SActionButton>
                              </Stack>
                            </Stack>
                          ))}
                        </Stack>
                      </AccordionDetails>
                    </Accordion>
                  );
                })}
              </>
            )}
          </Stack>

          <Stack component="section" spacing={2}>
            <Typography variant="h6">
              4. Confira os resultados da planilha
            </Typography>
            <Typography color="text.secondary">
              Prévia do Excel com os vínculos e cálculos do SimpleSST. A coluna
              Conferência indica o que será importado ou deixado fora.
            </Typography>
          </Stack>
          <TableContainer>
            <Table size="small" aria-label="Prévia da importação psicossocial">
              <TableHead>
                <TableRow>
                  {[
                    'Linha',
                    'Setor',
                    'Fator',
                    'Favorável (%)',
                    'Probabilidade',
                    'Severidade SimpleSST',
                    'Origem',
                    'Conferência',
                  ].map((label) => (
                    <TableCell key={label}>{label}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {preview.rows.map((row) => (
                  <TableRow key={row.line}>
                    <TableCell>{row.line}</TableCell>
                    <TableCell>{row.sectorName || row.sector}</TableCell>
                    <TableCell>{row.riskName || row.factor}</TableCell>
                    <TableCell>
                      {row.favorablePercent.toLocaleString('pt-BR')}
                    </TableCell>
                    <TableCell>{row.probability}</TableCell>
                    <TableCell>{row.severity ?? 'Não vinculada'}</TableCell>
                    <TableCell>
                      {row.document}, p. {row.page}
                    </TableCell>
                    <TableCell
                      sx={{
                        color: row.errors.length
                          ? 'error.main'
                          : 'text.primary',
                        minWidth: 180,
                      }}
                    >
                      {row.status === 'excluded'
                        ? row.exclusionReason || 'Fora desta importação'
                        : row.errors.join(' ') ||
                          (row.status === 'already_imported'
                            ? 'Já importado'
                            : 'Pronto')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Stack component="section" spacing={2}>
            <Typography variant="h6">5. Confirme a importação</Typography>
            <Typography color="text.secondary">
              Confira o resumo e autorize a gravação das avaliações
              selecionadas.
            </Typography>
          </Stack>
          <Alert
            severity={
              busy || dirty || !preview.canImport ? 'warning' : 'success'
            }
          >
            {busy ? (
              'Aguarde a operação em andamento. A conferência será liberada após a validação.'
            ) : dirty ? (
              <Stack spacing={2}>
                <Typography>
                  {error
                    ? 'A validação não foi concluída. Tente novamente pelo botão abaixo.'
                    : 'Validando suas alterações automaticamente. A conferência será liberada quando não houver pendências.'}
                </Typography>
                <SActionButton appearance="glass" onClick={() => void review()}>
                  Tentar validar novamente
                </SActionButton>
              </Stack>
            ) : !preview.canImport ? (
              <Stack spacing={2}>
                <Typography>
                  Conferência bloqueada:{' '}
                  {preview.rows.filter((row) => row.errors.length).length}{' '}
                  linhas com pendências; {conflicts.length} grupos de
                  duplicidades.
                </Typography>
                {Array.from(
                  new Set(preview.rows.flatMap((row) => row.errors)),
                ).map((reason) => (
                  <Typography key={reason} variant="body2">
                    {reason}
                  </Typography>
                ))}
                {!preview.rows.some(
                  (row) =>
                    row.status === 'ready' || row.status === 'already_imported',
                ) && (
                  <Typography>
                    Nenhuma avaliação disponível para importar. Inclua pelo
                    menos uma linha com vínculos válidos.
                  </Typography>
                )}
                <Typography>
                  Resolva as pendências nos vínculos ou deixe os registros fora.
                  A prévia será validada automaticamente.
                </Typography>
              </Stack>
            ) : (
              `Conferência liberada: ${preview.rows.filter((row) => row.status === 'ready').length} avaliações prontas e ${preview.rows.filter((row) => row.status === 'excluded').length} linhas deixadas fora. Marque a caixa abaixo para habilitar a importação.`
            )}
          </Alert>
          <FormControlLabel
            control={
              <Checkbox
                icon={<RadioButtonUncheckedIcon />}
                checkedIcon={<CheckCircleIcon />}
                disabled={busy || dirty || !preview.canImport}
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
              />
            }
            label="Conferi o estabelecimento, os setores, os fatores e a regra de probabilidade. Importar com a severidade e a matriz do SimpleSST."
          />
          <Box>
            <SActionButton
              appearance="brand-heavy"
              disabled={busy || dirty || !confirmed || !preview.canImport}
              onClick={() => void commit()}
            >
              Importar avaliações conferidas
            </SActionButton>
          </Box>
        </>
      )}
    </Stack>
  );
}
