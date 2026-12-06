import ChevronRight from '@mui/icons-material/ChevronRight';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import {
  mergeHolidaySearch,
  HolidayDraft,
  ImportedHoliday,
  HolidaySearchResult,
} from '@v2/features/sst-operational/holiday-import';
import ibgeMunicipalities from '@v2/features/sst-operational/ibge-municipalities.json';
import { hierarchyEditorFieldsSx } from 'configs/theme/hierarchy-editor-fields';
import { SSwitch } from '@v2/components/forms/fields/SSwitch/SSwitch';
import { createTheme, ThemeProvider, useTheme } from '@mui/material/styles';
import { useSnackbar } from 'notistack';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Autocomplete,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  Link,
  TextField,
  Typography,
} from '@mui/material';
import { api } from 'core/services/apiClient';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import {
  SstDateField,
  useSstDateValidity,
} from '@v2/features/sst-operational/SstDateField';
type Holiday = ImportedHoliday;
type Draft = HolidayDraft;
type Entry = {
  id: string;
  revision: number;
  draft: Draft;
  published: {
    calendar: { version: string; reviewedOn: string };
    draft: Draft;
  }[];
};
type Catalog = { revision: number; entries: Entry[]; templates?: Draft[] };
const empty = (): Draft => ({
  name: '',
  municipality: '',
  state: '',
  municipalityCode: '',
  coverageFrom: '',
  coverageThrough: '',
  holidays: [],
  reviewNote: '',
});
const states =
  'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(
    ' ',
  );
const display = (value: string) => value.split('-').reverse().join('/');
function CalendarGuidance({ children }: { children: React.ReactNode }) {
  return (
    <Box
      role="note"
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 6,
        p: 8,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '24px',
        color: 'text.main',
      }}
    >
      <InfoOutlined
        aria-hidden
        sx={{ fontSize: 20, mt: '2px', flexShrink: 0 }}
      />
      <Box sx={{ minWidth: 0 }}>{children}</Box>
    </Box>
  );
}
export function CalendarManager({
  companyId,
  onClose,
  onPublished,
}: {
  companyId: string;
  onClose: () => void;
  onPublished: () => Promise<void>;
}) {
  const outerTheme = useTheme();
  const { enqueueSnackbar } = useSnackbar();
  const saving = useRef(false);
  const calendarTheme = useMemo(
    () => createTheme(outerTheme, { zIndex: { modal: 1800 } }),
    [outerTheme],
  );
  const [catalog, setCatalog] = useState<Catalog>();
  const [draft, setDraft] = useState<Draft | null>(null);
  const municipalityOptions: { id: string; name: string }[] = draft
    ? (
        ibgeMunicipalities.states as Record<
          string,
          { id: string; name: string }[]
        >
      )[draft.state] || []
    : [];
  const [id, setId] = useState<string>();
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [searchYear, setSearchYear] = useState(new Date().getFullYear() + 1);
  const [searching, setSearching] = useState(false);
  const [busy, setBusy] = useState(false);
  const { datesValid, dateFieldValidity } = useSstDateValidity();
  const url = `/company/${companyId}/esocial-calendars`;
  const load = async () => {
    setBusy(true);
    try {
      setCatalog((await api.get<Catalog>(url)).data);
      setError('');
    } catch {
      setError(
        'Não foi possível carregar o catálogo. Confira sua permissão de cadastro de empresas.',
      );
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    void load(); /* A modal belongs to one company for its entire lifetime. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const edit = (value: Draft, entryId?: string) => {
    setDraft({
      ...JSON.parse(JSON.stringify(value)),
      name:
        value.name ||
        `${value.municipality} / ${value.state} — ${value.coverageFrom.slice(0, 4)}`,
    });
    setSearchYear(
      value.coverageFrom
        ? Number(value.coverageFrom.slice(0, 4))
        : new Date().getFullYear() + 1,
    );
    setId(entryId);
    setDirty(false);
    setConfirmed(false);
    setNotice('');
    setError('');
  };
  const change = (patch: Partial<Draft>) => {
    setDraft((current) => (current ? { ...current, ...patch } : current));
    setDirty(true);
    setConfirmed(false);
  };
  const holiday = (index: number, patch: Partial<Holiday>) =>
    change({
      holidays: draft!.holidays.map((h, i) =>
        i === index
          ? {
              ...h,
              ...patch,
              ...(h.confirmation && !patch.confirmation
                ? { confirmation: 'NEEDS_REVIEW' as const }
                : {}),
            }
          : h,
      ),
    });
  const search = async () => {
    if (!draft || !draft.state || !draft.municipalityCode || !datesValid)
      return;
    setBusy(true);
    setSearching(true);
    setError('');
    setNotice('');
    setConfirmed(false);
    try {
      const { data } = await api.post<HolidaySearchResult>(
        `${url}/search-holidays`,
        {
          state: draft.state,
          municipalityCode: draft.municipalityCode,
          year: searchYear,
        },
      );
      change(mergeHolidaySearch(draft, data));
      setNotice(
        'Busca adicionada ao rascunho. Confira as fontes e pendências abaixo e use Salvar rascunho para gravar. Nenhuma versão foi publicada.',
      );
    } catch (err: any) {
      const message =
        err?.response?.status === 404
          ? 'A busca de feriados ainda não está disponível nesta versão da API. Atualize o serviço e tente novamente; seus dados foram preservados.'
          : err?.response?.data?.message || err?.message;
      setError(
        typeof message === 'string'
          ? message
          : 'Não foi possível buscar os feriados. Seus dados foram preservados.',
      );
    } finally {
      setBusy(false);
      setSearching(false);
    }
  };
  const save = async (publish: boolean) => {
    if (!catalog || !draft || !datesValid || saving.current) return;
    if (!draft.name?.trim()) {
      setError('Informe o nome do calendário.');
      return;
    }
    saving.current = true;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { data } = await api.put<Catalog>(url, {
        revision: catalog.revision,
        id,
        draft,
        publish,
        confirmed,
      });
      setCatalog({ ...data, templates: catalog.templates });
      const saved = id
        ? data.entries.find((e) => e.id === id)
        : data.entries[data.entries.length - 1];
      setId(saved?.id);
      setDirty(false);
      setConfirmed(false);
      setNotice(
        publish
          ? 'Versão revisada publicada. Selecione essa versão no cadastro da empresa e salve o contexto para adotá-la.'
          : 'Rascunho salvo. Ele ainda não participa do cálculo dos prazos.',
      );
      let refreshFailed = false;
      if (publish) {
        try {
          await onPublished();
        } catch {
          refreshFailed = true;
        }
      }
      enqueueSnackbar(
        publish
          ? 'Calendário publicado. Selecione a versão no cadastro da empresa para aplicá-la.'
          : 'Rascunho do calendário salvo.',
        { variant: 'success' },
      );
      if (refreshFailed) {
        enqueueSnackbar(
          'A publicação foi salva. Reabra o cadastro para atualizar a lista de calendários.',
          { variant: 'info' },
        );
      }
      onClose();
    } catch (err: any) {
      const message = err?.response?.data?.message;
      setError(
        err?.response?.status === 409
          ? 'Outra pessoa alterou o catálogo. Volte à lista e recarregue antes de continuar.'
          : typeof message === 'string'
            ? message
            : 'Não foi possível salvar o calendário.',
      );
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };
  const back = () => (dirty ? setDiscard(true) : setDraft(null));
  const close = () => (dirty ? setDiscard(true) : onClose());
  return (
    <ThemeProvider theme={calendarTheme}>
      <Dialog
        open
        fullWidth
        maxWidth="lg"
        onClose={busy ? undefined : close}
        aria-labelledby="calendar-manager-title"
        sx={{
          zIndex: 1600,
          '& .MuiDialog-paper': { color: 'text.main' },
          '& .MuiTypography-root': { color: 'text.main' },
          '& .MuiAlert-root': { borderRadius: '24px' },
          '& .MuiFormControlLabel-label': { color: 'text.main' },
          '& .MuiFormHelperText-root:not(.Mui-error)': {
            color: 'text.main',
            opacity: 0.75,
          },
        }}
      >
        <DialogTitle
          id="calendar-manager-title"
          sx={{ color: 'text.main', fontWeight: 400 }}
        >
          Calendários locais da CAT
        </DialogTitle>
        <DialogContent
          sx={{
            ...hierarchyEditorFieldsSx,
            display: 'grid',
            gap: 8,
            pt: '12px !important',
          }}
        >
          <Typography color="text.main">
            Catálogo da sua organização, reutilizável nas empresas atendidas.
            Publicar um calendário não altera vínculos existentes nem habilita
            transmissão ao eSocial.
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {notice && <Alert severity="success">{notice}</Alert>}
          {!draft ? (
            <>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <SActionButton
                  disabled={busy || !catalog}
                  onClick={() => edit(empty())}
                >
                  Novo calendário
                </SActionButton>
                <SActionButton disabled={busy} onClick={() => void load()}>
                  Recarregar catálogo
                </SActionButton>
                {catalog?.templates?.map((t) => (
                  <SActionButton
                    key={t.municipalityCode}
                    disabled={busy}
                    onClick={() => edit(t)}
                  >
                    Copiar calendário de {t.municipality}
                  </SActionButton>
                ))}
              </Box>
              {catalog && !catalog.entries.length && (
                <Alert severity="info">
                  Nenhum calendário cadastrado nesta organização. Crie um
                  município ou copie o calendário existente para revisá-lo.
                </Alert>
              )}
              {catalog?.entries.map((e) => (
                <Box
                  key={e.id}
                  sx={{
                    p: 8,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '24px',
                  }}
                >
                  <Typography>
                    {e.draft.name ||
                      `${e.draft.municipality} / ${e.draft.state}`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {e.draft.municipality} / {e.draft.state} — IBGE{' '}
                    {e.draft.municipalityCode}
                  </Typography>
                  <Typography variant="body2" color="text.main">
                    Cobertura do rascunho: {display(e.draft.coverageFrom)} a{' '}
                    {display(e.draft.coverageThrough)}. {e.published.length}{' '}
                    versão(ões) revisada(s).
                  </Typography>
                  {e.published.map((p) => (
                    <Box key={p.calendar.version}>
                      <Typography variant="body2">
                        {p.calendar.version} — revisada em{' '}
                        {display(p.calendar.reviewedOn)}
                      </Typography>
                      <SActionButton
                        disabled={busy}
                        onClick={() => edit(p.draft, e.id)}
                      >
                        Consultar e revisar {p.calendar.version}
                      </SActionButton>
                    </Box>
                  ))}
                  <SActionButton
                    disabled={busy}
                    onClick={() => edit(e.draft, e.id)}
                  >
                    Editar e revisar
                  </SActionButton>
                </Box>
              ))}
              <SModalButtons buttons={[{ text: 'Fechar', onClick: onClose }]} />
            </>
          ) : (
            <>
              <TextField
                label="Nome do calendário"
                value={draft.name || ''}
                inputProps={{ maxLength: 120 }}
                disabled={busy}
                onChange={(e) => change({ name: e.target.value })}
                helperText="Identifique esta proposta. Calendários do mesmo município são independentes; cada empresa escolhe uma versão revisada."
                fullWidth
              />
              <Typography sx={{ fontWeight: 400, color: 'text.main' }}>
                Município e cobertura
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 8,
                }}
              >
                <TextField
                  label="UF"
                  select
                  value={draft.state}
                  disabled={busy}
                  onChange={(event) =>
                    change({
                      state: event.target.value,
                      municipality: '',
                      municipalityCode: '',
                      importReviews: [],
                      holidays: draft.holidays.map((h) =>
                        h.level === 'NATIONAL'
                          ? h
                          : {
                              ...h,
                              confirmation: 'NEEDS_REVIEW',
                              evidenceNote:
                                'Localidade alterada: confirme a aplicação desta data ao novo município.',
                            },
                      ),
                    })
                  }
                >
                  {states.map((state) => (
                    <MenuItem value={state} key={state}>
                      {state}
                    </MenuItem>
                  ))}
                </TextField>
                <Autocomplete
                  options={municipalityOptions}
                  value={
                    municipalityOptions.find(
                      (option) => option.id === draft.municipalityCode,
                    ) || null
                  }
                  getOptionLabel={(option) => option.name}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  disabled={busy || !draft.state}
                  noOptionsText="Nenhum município encontrado"
                  openText="Abrir municípios"
                  closeText="Fechar municípios"
                  clearText="Limpar município"
                  onChange={(_, option) =>
                    change({
                      municipality: option?.name || '',
                      municipalityCode: option?.id || '',
                      importReviews: [],
                      holidays: draft.holidays.map((h) =>
                        h.level === 'NATIONAL'
                          ? h
                          : {
                              ...h,
                              confirmation: 'NEEDS_REVIEW',
                              evidenceNote:
                                'Município alterado: confira a aplicação desta data.',
                            },
                      ),
                    })
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Município"
                      helperText={
                        draft.state
                          ? 'Digite para pesquisar os municípios desta UF. Fonte: IBGE.'
                          : 'Selecione primeiro a UF.'
                      }
                    />
                  )}
                />
                <TextField
                  label="Código IBGE do município"
                  value={draft.municipalityCode}
                  InputProps={{ readOnly: true }}
                  helperText="Preenchido automaticamente ao selecionar o município."
                />
                <Box />
                <SstDateField
                  label="Cobertura inicial"
                  value={draft.coverageFrom}
                  disabled={busy}
                  onChange={(v) => change({ coverageFrom: v })}
                  onValidityChange={dateFieldValidity('from')}
                />
                <SstDateField
                  label="Cobertura final"
                  value={draft.coverageThrough}
                  disabled={busy}
                  onChange={(v) => change({ coverageThrough: v })}
                  onValidityChange={dateFieldValidity('through')}
                />
              </Box>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 2fr' },
                  gap: 8,
                  alignItems: 'start',
                }}
              >
                <TextField
                  select
                  label="Ano da busca de feriados"
                  value={searchYear}
                  disabled={busy}
                  onChange={(event) =>
                    setSearchYear(Number(event.target.value))
                  }
                >
                  {Array.from({ length: 12 }, (_, index) => 2024 + index).map(
                    (year) => (
                      <MenuItem key={year} value={year}>
                        {year}
                      </MenuItem>
                    ),
                  )}
                </TextField>
                <SActionButton
                  disabled={
                    busy ||
                    !draft.state ||
                    !draft.municipalityCode ||
                    !datesValid
                  }
                  loading={searching}
                  onClick={() => void search()}
                >
                  Buscar e adicionar feriados oficiais
                </SActionButton>
              </Box>
              <Typography color="text.main" variant="body2">
                A busca consulta fontes oficiais disponíveis e adiciona datas ao
                rascunho, preservando as já cadastradas. Cobertura não
                confirmada será sinalizada. Salvar e publicar continuam sendo
                ações separadas.
              </Typography>
              {draft.importReviews?.map((report) => (
                <Box
                  key={report.year}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '24px',
                    p: 8,
                    display: 'grid',
                    gap: 6,
                  }}
                >
                  <Typography sx={{ color: 'text.main', fontWeight: 400 }}>
                    Resultado da busca — {report.year}
                  </Typography>
                  <CalendarGuidance>
                    <Typography sx={{ fontWeight: 400 }}>
                      Orientações para a conferência
                    </Typography>
                    {report.warnings.map((warning, index) => (
                      <Typography key={index} variant="body2" sx={{ mt: 4 }}>
                        {warning}
                      </Typography>
                    ))}
                  </CalendarGuidance>
                  {report.sources.map((source) => (
                    <Box key={source.sourceUrl}>
                      <Typography variant="body2">
                        {source.level === 'NATIONAL'
                          ? 'Nacional'
                          : source.level === 'STATE'
                            ? 'Estadual'
                            : 'Municipal'}{' '}
                        —{' '}
                        {source.status === 'SOURCE_CHECKED'
                          ? 'Texto oficial consultado'
                          : source.status === 'REVIEWED_BASE'
                            ? 'Fonte indisponível ou não reconhecida; usada base revisada'
                            : 'Não confirmado'}
                      </Typography>
                      <Typography variant="body2">{source.note}</Typography>
                      <Link
                        href={source.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Consultar fonte oficial
                      </Link>
                    </Box>
                  ))}
                </Box>
              ))}
              <Alert severity="info">
                Sábados e domingos são excluídos. Cadastre todos os feriados
                nacionais, estaduais e municipais do período. Pontos
                facultativos não devem ser incluídos automaticamente. Preveja
                cobertura além do fim do ano para calcular o próximo dia útil.
              </Alert>
              <Typography sx={{ fontWeight: 400, color: 'text.main' }}>
                Feriados e fontes legais
              </Typography>
              {draft.holidays.map((h, i) => (
                <Accordion
                  key={`${id || 'new'}-${i}`}
                  defaultExpanded={h.confirmation === 'NEEDS_REVIEW' || !h.name}
                  disableGutters
                  elevation={0}
                  sx={{
                    background: 'transparent',
                    boxShadow: 'none',
                    border: 'none',
                    borderRadius: '0 !important',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    '&:before': { display: 'none' },
                    '&.Mui-expanded': { margin: 0 },
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ChevronRight />}
                    sx={{
                      px: 0,
                      flexDirection: 'row-reverse',
                      gap: 4,
                      '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
                        transform: 'rotate(90deg)',
                      },
                      '& .MuiAccordionSummary-content': {
                        alignItems: 'center',
                        gap: 6,
                        flexWrap: 'wrap',
                      },
                    }}
                  >
                    <Typography
                      component="h3"
                      sx={{
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        color: 'text.main',
                      }}
                    >
                      {h.name || 'Novo feriado'}
                    </Typography>
                    {h.confirmation === 'NEEDS_REVIEW' && (
                      <Chip
                        size="small"
                        label="Conferência pendente"
                        color="warning"
                        variant="outlined"
                      />
                    )}
                    <Typography variant="body2" color="text.secondary">
                      {h.date ? display(h.date) : 'Data a definir'} ·{' '}
                      {
                        {
                          NATIONAL: 'Nacional',
                          STATE: 'Estadual',
                          MUNICIPAL: 'Municipal',
                        }[h.level]
                      }
                    </Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px: 0, pt: 4, pb: 10 }}>
                    <Box
                      sx={{
                        display: 'grid',
                        gap: 8,
                        gridTemplateColumns: { xs: '1fr', md: '1.5fr 1fr 1fr' },
                      }}
                    >
                      <TextField
                        label={`Nome do feriado ${i + 1}`}
                        value={h.name}
                        inputProps={{ maxLength: 100 }}
                        disabled={busy}
                        onChange={(e) => holiday(i, { name: e.target.value })}
                      />
                      <SstDateField
                        label={`Data do feriado ${i + 1}`}
                        value={h.date}
                        disabled={busy}
                        onChange={(v) => holiday(i, { date: v })}
                        onValidityChange={dateFieldValidity(`holiday-${i}`)}
                      />
                      <TextField
                        label={`Abrangência do feriado ${i + 1}`}
                        select
                        value={h.level}
                        disabled={busy}
                        onChange={(e) =>
                          holiday(i, {
                            level: e.target.value as Holiday['level'],
                          })
                        }
                      >
                        <MenuItem value="NATIONAL">Nacional</MenuItem>
                        <MenuItem value="STATE">Estadual</MenuItem>
                        <MenuItem value="MUNICIPAL">Municipal</MenuItem>
                      </TextField>
                      <TextField
                        label={`Fonte legal do feriado ${i + 1}`}
                        value={h.sourceUrl}
                        inputProps={{ maxLength: 2048 }}
                        disabled={busy}
                        onChange={(e) =>
                          holiday(i, { sourceUrl: e.target.value })
                        }
                        sx={{ gridColumn: '1 / -1' }}
                      />
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 6,
                        mt: 6,
                      }}
                    >
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        {h.confirmation && (
                          <>
                            <Typography variant="body2" color="text.secondary">
                              {h.confirmation === 'NEEDS_REVIEW'
                                ? 'Confira a data, a abrangência e a fonte antes de marcar a confirmação.'
                                : h.confirmation === 'REVIEWED'
                                  ? 'Data conferida pelo responsável.'
                                  : 'Fonte oficial consultada. A revisão final do calendário continua necessária.'}
                            </Typography>
                            {h.evidenceNote && (
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mt: 3 }}
                              >
                                {h.evidenceNote}
                              </Typography>
                            )}
                            {h.confirmation !== 'SOURCE_CHECKED' && (
                              <SSwitch
                                value={h.confirmation === 'REVIEWED'}
                                disabled={busy}
                                color="text.main"
                                label={`Conferi a data e a aplicabilidade do feriado ${i + 1}`}
                                onChange={(_, checked) =>
                                  holiday(i, {
                                    confirmation: checked
                                      ? 'REVIEWED'
                                      : 'NEEDS_REVIEW',
                                  })
                                }
                              />
                            )}
                          </>
                        )}
                      </Box>
                      <Tooltip title="Remover feriado">
                        <span>
                          <IconButton
                            aria-label={`Remover feriado ${i + 1}: ${h.name || 'novo feriado'}`}
                            disabled={busy}
                            onClick={() =>
                              change({
                                holidays: draft.holidays.filter(
                                  (_, j) => j !== i,
                                ),
                              })
                            }
                            size="small"
                          >
                            <DeleteOutline fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Box>
                  </AccordionDetails>
                </Accordion>
              ))}
              <SActionButton
                disabled={busy || draft.holidays.length >= 200}
                onClick={() =>
                  change({
                    holidays: [
                      ...draft.holidays,
                      { date: '', name: '', level: 'MUNICIPAL', sourceUrl: '' },
                    ],
                  })
                }
              >
                Adicionar feriado
              </SActionButton>
              <TextField
                multiline
                minRows={2}
                label="Registro da revisão"
                value={draft.reviewNote}
                inputProps={{ maxLength: 1000 }}
                disabled={busy}
                onChange={(e) => change({ reviewNote: e.target.value })}
                helperText="Registre o período e as fontes conferidas. Uma publicação cria uma versão imutável; revisões posteriores geram outra versão."
              />
              <SSwitch
                value={confirmed}
                disabled={busy}
                color="text.main"
                onChange={(_, value) => setConfirmed(value)}
                label="Conferi integralmente a cobertura e os feriados nacionais, estaduais e municipais nas fontes legais."
              />
              <SModalButtons
                buttons={[
                  { text: 'Voltar', disabled: busy, onClick: back },
                  {
                    text: 'Salvar rascunho',
                    appearance: 'glass',
                    disabled: busy || !datesValid,
                    onClick: () => void save(false),
                  },
                  {
                    text: 'Publicar versão revisada',
                    disabled:
                      busy ||
                      !datesValid ||
                      !confirmed ||
                      !draft.reviewNote.trim() ||
                      draft.holidays.some(
                        (h) => h.confirmation === 'NEEDS_REVIEW',
                      ),
                    onClick: () => void save(true),
                  },
                ]}
              />
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={discard}
        onClose={() => setDiscard(false)}
        sx={{ zIndex: 1700 }}
      >
        <DialogTitle sx={{ color: 'text.main', fontWeight: 400 }}>
          Descartar alterações do calendário?
        </DialogTitle>
        <DialogContent>
          <Typography color="text.main">
            As alterações ainda não salvas serão perdidas.
          </Typography>
          <SModalButtons
            buttons={[
              { text: 'Voltar', onClick: () => setDiscard(false) },
              {
                text: 'Descartar',
                onClick: () => {
                  setDiscard(false);
                  setDirty(false);
                  setDraft(null);
                },
              },
            ]}
          />
        </DialogContent>
      </Dialog>
    </ThemeProvider>
  );
}
