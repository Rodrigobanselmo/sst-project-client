import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import { Menu } from '@mui/material';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import { SToolbarAccordion } from '@v2/components/organisms/SToolbarAccordion/SToolbarAccordion';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { InfoCardText } from '@v2/components/organisms/SInfoCard/components/InfoCardText/InfoCardText';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import { useState } from 'react';
import { useQuery } from 'react-query';
import {
  Alert,
  Autocomplete,
  Box,
  Button as MuiButton,
  Checkbox,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { SPdfExportIcon } from '@v2/components/atoms/SPdfExportIcon/SPdfExportIcon';
import { api } from 'core/services/apiClient';
import { stripHtmlForDisplay } from '../../FormQuestionsDashboard/components/FormRisksAnalysis/frps-explainability/strip-html-for-display.util';

const Button = SActionButton;

type Contact = { id: number; name: string; email: string };
type Schedule = {
  id: string;
  name: string;
  email: string;
  userId?: number;
  enabled: boolean;
  weekdays: number[];
  time: string;
  structure: string;
  questionId?: string;
  nextRunAt: string;
  deliveries?: { status: string; scheduledAt: string; completedAt?: string }[];
};
type Draft = Omit<Schedule, 'id' | 'nextRunAt' | 'deliveries'>;
const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const structures = [
  ['ESTABLISHMENT', 'Estabelecimento'],
  ['DIRECTORY', 'Diretoria'],
  ['MANAGEMENT', 'Gerência'],
  ['SECTOR', 'Setor'],
];
const statuses: Record<string, string> = {
  SENT: 'Aceito pelo serviço de e-mail',
  ERROR: 'Falha no envio',
  PROCESSING: 'Processando',
  UNKNOWN: 'Resultado não confirmado',
  CANCELLED: 'Cancelado',
};
const date = (value: string) =>
  new Date(value).toLocaleString('pt-BR', { timeZone: 'America/Bahia' });
export function ParticipationStatusReports({
  companyId,
  applicationId,
  questionId = '',
}: {
  companyId: string;
  applicationId: string;
  questionId?: string;
}) {
  const { palette } = useTheme();
  const foreground = palette.mode === 'dark' ? '#e5e7eb' : '#1f2937';
  const secondary = palette.mode === 'dark' ? '#aeb8c7' : '#526174';
  const path = `v2/companies/${companyId}/forms/applications/${applicationId}/participants/status-reports`;
  const query = useQuery<Schedule[]>(
    ['participation-status-schedules', companyId, applicationId],
    async () => (await api.get(path)).data,
  );
  const report = useQuery(
    ['participation-status-options', companyId, applicationId],
    async () => (await api.get(`${path}/options`)).data,
  );
  const questions: { id: string; label: string }[] =
    report.data?.questionGroups ?? [];
  const [group, setGroup] = useState('');
  const [groupAnchor, setGroupAnchor] = useState<HTMLElement | null>(null);
  const selectedGroup =
    group || (questionId ? `question:${questionId}` : 'SECTOR');
  const selection = (value: string) =>
    value.startsWith('question:')
      ? { structure: 'SECTOR', questionId: value.slice(9) }
      : { structure: value, questionId: '' };
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil((query.data?.length ?? 0) / 3));
  const currentPage = Math.min(page, pageCount);
  const visibleSchedules = query.data?.slice(
    (currentPage - 1) * 3,
    currentPage * 3,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sendTarget, setSendTarget] = useState<Schedule | null>(null);
  const [sendRequestId, setSendRequestId] = useState('');
  const [notice, setNotice] = useState('');
  const [removeId, setRemoveId] = useState<string | null>(null);
  const contacts = useQuery<Contact[]>(
    ['participation-status-contacts', companyId, applicationId, search],
    async () =>
      (await api.get(`${path}/contacts`, { params: { search } })).data,
    { enabled: !!draft && search.trim().length >= 2 },
  );
  const fail = (e: unknown) =>
    setError(
      (
        e as { response?: { data?: { message?: string | string[] } } }
      )?.response?.data?.message?.toString() ||
        'Não foi possível concluir. Tente novamente.',
    );
  const save = async () => {
    if (!draft) return;
    setBusy(true);
    setError('');
    try {
      if (editId) await api.put(`${path}/${editId}`, draft);
      else await api.post(path, draft);
      setDraft(null);
      await query.refetch();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  const download = async () => {
    setBusy(true);
    setError('');
    try {
      const result = await api.get(`${path}/pdf`, {
        params: selection(selectedGroup),
        responseType: 'blob',
      });
      const url = URL.createObjectURL(result.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'acompanhamento-participacao.pdf';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  const groupField = (value: string, onChange: (value: string) => void, compact = false) => (
    <TextField
      select
      size="small"
      fullWidth
      label={compact ? undefined : 'Agrupamento do relatório'}
      hiddenLabel={compact}
      SelectProps={{ inputProps: { 'aria-label': 'Agrupamento do relatório de acompanhamento' } }}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{ minWidth: { sm: 250 }, ...(compact ? { '& .MuiInputBase-root': { height: 32 } } : {}) }}
    >
      {structures.map(([id, label]) => (
        <MenuItem key={id} value={id}>
          Por estrutura: {label}
        </MenuItem>
      ))}
      {questions.map((q) => (
        <MenuItem key={q.id} value={`question:${q.id}`}>
          Por pergunta: {stripHtmlForDisplay(q.label)}
        </MenuItem>
      ))}
      {value.startsWith('question:') &&
        !questions.some((q) => `question:${q.id}` === value) && (
          <MenuItem value={value}>
            Pergunta salva (aguardando carregamento)
          </MenuItem>
        )}
    </TextField>
  );
  const content = (
    <SToolbarAccordion
      title="Acompanhamento da participação"
      icon={<AssessmentOutlinedIcon sx={{ fontSize: 24 }} />}
      commands={
      <Stack
        direction="row"
        sx={{ alignItems: 'center', gap: 4, '& > *': { flexShrink: 0 } }}
      >
        <Box>
          <SActionButton appearance="command" size="small" startIcon={<AccountTreeOutlinedIcon />} endIcon={<ArrowDropDownIcon />}
            aria-label="Agrupamento do relatório de acompanhamento" aria-haspopup="menu" aria-expanded={Boolean(groupAnchor)}
            onClick={(event) => setGroupAnchor(event.currentTarget)} sx={{ '&&&&': { borderRadius: '4px !important' } }}>
            {selectedGroup.startsWith('question:')
              ? `Por pergunta: ${stripHtmlForDisplay(questions.find((q) => q.id === selectedGroup.slice(9))?.label || 'Pergunta salva')}`
              : `Por estrutura: ${structures.find(([id]) => id === selectedGroup)?.[1] || 'Setor'}`}
          </SActionButton>
          <Menu anchorEl={groupAnchor} open={Boolean(groupAnchor)} onClose={() => setGroupAnchor(null)}>
            {structures.map(([id, label]) => <MenuItem key={id} selected={selectedGroup === id} onClick={() => { setGroup(id); setGroupAnchor(null); }}>Por estrutura: {label}</MenuItem>)}
            {questions.map((q) => <MenuItem key={q.id} selected={selectedGroup === `question:${q.id}`} onClick={() => { setGroup(`question:${q.id}`); setGroupAnchor(null); }}>Por pergunta: {stripHtmlForDisplay(q.label)}</MenuItem>)}
          </Menu>
        </Box>
        <Button
          appearance="command"
          size="small"
          startIcon={<SendOutlinedIcon />}
          onClick={() => {
            setError('');
            setEditId(null);
            setSearch('');
            setDraft({
              name: '',
              email: '',
              enabled: true,
              weekdays: [1, 2, 3, 4, 5],
              time: '09:00',
              ...selection(selectedGroup),
            });
          }}
          sx={{ borderRadius: '999px', whiteSpace: 'nowrap' }}
        >
          Cadastrar envio automático
        </Button>
        <Button
          appearance="command"
          size="small"
          startIcon={<SPdfExportIcon />}
          disabled={busy || report.isLoading || report.isError}
          onClick={() => void download()}
          sx={{ borderRadius: '999px', whiteSpace: 'nowrap' }}
        >
          Exportar acompanhamento (PDF)
        </Button>
      </Stack>
      }
    >
    <Box sx={{ color: foreground, px: 6, pt: 6, pb: 8 }}>
      <Box sx={{ mb: 8 }}>
        <InfoCardText
          label="PDF e envio automático de acompanhamento"
          text="Gere o relatório atualizado ou programe o envio para gestores. Os destinatários são independentes dos participantes da pesquisa. O PDF contém resumo, evolução e agrupamento, sem dados individuais dos respondentes."
          minWidth={0}
        />
      </Box>
      {notice && (
        <Alert severity="info" sx={{ mb: 6 }}>
          {notice}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 6 }}>
          {error}
        </Alert>
      )}

      {query.isError && (
        <Alert severity="error">
          Não foi possível carregar os agendamentos.{' '}
          <Button appearance="brand-light" onClick={() => void query.refetch()}>
            Tentar novamente
          </Button>
        </Alert>
      )}
      {query.isLoading ? (
        <Typography>Carregando agendamentos...</Typography>
      ) : query.data?.length === 0 ? (
        <Typography color="text.secondary">
          Nenhum gestor cadastrado para receber acompanhamento automático.
        </Typography>
      ) : null}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
          gap: 6,
          alignItems: 'stretch',
        }}
      >
        {visibleSchedules?.map((item) => (
          <Box
            key={item.id}
            sx={{
              p: 6,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '16px',
            }}
          >
            <Stack direction="row" spacing={5} justifyContent="space-between">
              <Box sx={{ minWidth: 0, flex: 1, overflowWrap: 'anywhere' }}>
                <Typography fontWeight={700} color="text.primary">
                  {item.name}{' '}
                  <Chip
                    size="small"
                    label={item.enabled ? 'Ativo' : 'Pausado'}
                  />
                </Typography>
                <Typography color="text.primary">{item.email}</Typography>
                <Typography color="text.secondary">
                  {item.weekdays.map((d) => days[d]).join(', ')} às {item.time}{' '}
                  · Horário da Bahia
                </Typography>
                <Typography color="text.secondary">
                  Agrupamento:{' '}
                  {item.questionId
                    ? stripHtmlForDisplay(
                        questions.find((q) => q.id === item.questionId)
                          ?.label || 'Pergunta do formulário',
                      )
                    : structures.find(([id]) => id === item.structure)?.[1]}
                </Typography>
                {item.enabled && (
                  <Typography color="text.secondary">
                    Próximo envio: {date(item.nextRunAt)}
                  </Typography>
                )}
                <Typography color="text.secondary">
                  Último envio:{' '}
                  {item.deliveries?.[0]
                    ? `${statuses[item.deliveries[0].status] || 'Resultado indisponível'} · ${date(item.deliveries[0].completedAt || item.deliveries[0].scheduledAt)}`
                    : 'Ainda não realizado'}
                </Typography>
              </Box>
              <Stack
                direction="column"
                spacing={1}
                alignItems="flex-start"
                sx={{ alignSelf: 'center', flexShrink: 0 }}
              >
                <Button
                  appearance="command"
                  startIcon={<SendOutlinedIcon fontSize="small" />}
                  size="small"
                  disabled={busy}
                  onClick={() => {
                    setError('');
                    setNotice('');
                    setSendRequestId(crypto.randomUUID());
                    setSendTarget(item);
                  }}
                >
                  Enviar agora
                </Button>
                <Button
                  appearance="command"
                  startIcon={<EditOutlinedIcon fontSize="small" />}
                  size="small"
                  disabled={busy}
                  onClick={() => {
                    setEditId(item.id);
                    setSearch('');
                    setDraft({
                      name: item.name,
                      email: item.email,
                      userId: item.userId || undefined,
                      enabled: item.enabled,
                      weekdays: item.weekdays,
                      time: item.time,
                      structure: item.structure,
                      questionId: item.questionId || '',
                    });
                  }}
                >
                  Editar
                </Button>
                <Button
                  appearance="command"
                  startIcon={
                    item.enabled ? (
                      <PauseCircleOutlineIcon fontSize="small" />
                    ) : (
                      <PlayCircleOutlineIcon fontSize="small" />
                    )
                  }
                  size="small"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    setError('');
                    try {
                      await api.put(`${path}/${item.id}`, {
                        name: item.name,
                        email: item.email,
                        userId: item.userId || undefined,
                        enabled: !item.enabled,
                        weekdays: item.weekdays,
                        time: item.time,
                        structure: item.structure,
                        questionId: item.questionId || '',
                      });
                      await query.refetch();
                    } catch (e) {
                      fail(e);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {item.enabled ? 'Pausar' : 'Retomar'}
                </Button>
                <MuiButton
                  variant="text"
                  startIcon={<DeleteOutlineIcon fontSize="small" />}
                  sx={{
                    minWidth: 0,
                    minHeight: 32,
                    height: 'auto',
                    px: 3,
                    py: 2,
                    backgroundColor: 'transparent',
                    '&:hover': {
                      backgroundColor: 'transparent',
                      textDecoration: 'underline',
                    },
                  }}
                  disabled={busy}
                  color="error"
                  onClick={() => setRemoveId(item.id)}
                >
                  Remover
                </MuiButton>
              </Stack>
            </Stack>
          </Box>
        ))}
      </Box>
      {pageCount > 1 && (
        <Stack
          direction="row"
          spacing={4}
          alignItems="center"
          justifyContent="flex-end"
          sx={{ mt: 6 }}
        >
          <Typography color="text.secondary">
            {query.data?.length} agendamentos · Página {currentPage} de{' '}
            {pageCount}
          </Typography>
          <Button
            appearance="glass"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Anterior
          </Button>
          <Button
            appearance="glass"
            disabled={currentPage === pageCount}
            onClick={() => setPage(currentPage + 1)}
          >
            Próxima
          </Button>
        </Stack>
      )}
      <Dialog
        open={!!draft}
        onClose={() => {
          if (!busy) setDraft(null);
        }}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: '28px',
            color: foreground,
            '& .MuiOutlinedInput-root': { borderRadius: '999px' },
            '& .MuiAlert-root': { borderRadius: '20px' },
            '& .MuiDialogTitle-root': { color: foreground, fontSize: '20px' },
            '& .MuiTypography-root': { color: foreground },
            '& .MuiFormControlLabel-label': { color: foreground },
            '& .MuiFormHelperText-root': { color: secondary },
          },
        }}
      >
        <DialogTitle>
          {editId ? 'Editar envio automático' : 'Cadastrar envio automático'}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={9} sx={{ pt: 5 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <Autocomplete<Contact>
              options={contacts.data || []}
              filterOptions={(x) => x}
              getOptionLabel={(o) => `${o.name} · ${o.email}`}
              onInputChange={(_, value) => setSearch(value)}
              onChange={(_, contact) => {
                if (draft)
                  setDraft({
                    ...draft,
                    userId: contact?.id,
                    ...(contact
                      ? { name: contact.name, email: contact.email }
                      : {}),
                  });
              }}
              noOptionsText="Digite ao menos dois caracteres; para contato externo, preencha abaixo."
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Buscar usuário da empresa (opcional)"
                />
              )}
            />
            <TextField
              label="Nome do gestor"
              required
              value={draft?.name || ''}
              onChange={(e) =>
                draft &&
                setDraft({ ...draft, name: e.target.value, userId: undefined })
              }
              inputProps={{ maxLength: 150 }}
            />
            <TextField
              label="E-mail do gestor"
              type="email"
              required
              value={draft?.email || ''}
              onChange={(e) =>
                draft &&
                setDraft({ ...draft, email: e.target.value, userId: undefined })
              }
              inputProps={{ maxLength: 254 }}
              helperText="Pode ser um contato externo, sem conta no sistema."
            />
            <TextField
              select
              label="Frequência"
              value={draft?.weekdays.length === 7 ? 'daily' : 'weekly'}
              onChange={(e) =>
                draft &&
                setDraft({
                  ...draft,
                  weekdays:
                    e.target.value === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : [1],
                })
              }
            >
              <MenuItem value="daily">Diária</MenuItem>
              <MenuItem value="weekly">Semanal, nos dias escolhidos</MenuItem>
            </TextField>
            <Box>
              <Typography>Dias de envio</Typography>
              <Stack direction="row" flexWrap="wrap">
                {days.map((label, day) => (
                  <FormControlLabel
                    key={day}
                    label={label}
                    control={
                      <Checkbox
                        icon={<RadioButtonUncheckedIcon />}
                        checkedIcon={<CheckCircleIcon />}
                        checked={draft?.weekdays.includes(day) || false}
                        onChange={(_, checked) =>
                          draft &&
                          setDraft({
                            ...draft,
                            weekdays: checked
                              ? [...draft.weekdays, day].sort()
                              : draft.weekdays.filter((d) => d !== day),
                          })
                        }
                      />
                    }
                  />
                ))}
              </Stack>
            </Box>
            <TextField
              type="time"
              label="Horário do envio"
              InputLabelProps={{ shrink: true }}
              value={draft?.time || '09:00'}
              onChange={(e) =>
                draft && setDraft({ ...draft, time: e.target.value })
              }
              helperText="Horário da Bahia (UTC-3). O envio começa no próximo horário configurado."
            />
            {draft &&
              groupField(
                draft.questionId
                  ? `question:${draft.questionId}`
                  : draft.structure,
                (value) => setDraft({ ...draft, ...selection(value) }),
              )}
            <FormControlLabel
              label="Agendamento ativo"
              control={
                <Checkbox
                  icon={<RadioButtonUncheckedIcon />}
                  checkedIcon={<CheckCircleIcon />}
                  checked={draft?.enabled || false}
                  onChange={(_, enabled) =>
                    draft && setDraft({ ...draft, enabled })
                  }
                />
              }
            />
            <Alert severity="info">
              O PDF traz dados agregados. A distribuição das respostas por grupo
              é diferente da adesão ao público previsto. Após encerrar a
              campanha, os envios continuam até você pausá-los ou removê-los.
            </Alert>
          </Stack>
        </DialogContent>
        <SModalButtons
          sx={{ p: 6, mt: 0 }}
          buttons={[
            { text: 'Cancelar', disabled: busy, onClick: () => setDraft(null) },
            {
              text: 'Salvar agendamento',
              disabled:
                busy ||
                !draft?.name.trim() ||
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft?.email || '') ||
                !draft?.weekdays.length ||
                !draft.time,
              onClick: () => void save(),
            },
          ]}
        />
      </Dialog>
      <Dialog
        open={!!sendTarget}
        onClose={() => {
          if (!busy) setSendTarget(null);
        }}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: '20px',
            color: foreground,
            '& .MuiDialogTitle-root': { color: foreground },
          },
        }}
      >
        <DialogTitle>Enviar acompanhamento agora?</DialogTitle>
        <DialogContent>
          <Typography sx={{ color: foreground }}>
            O PDF atualizado será enviado para {sendTarget?.name} (
            {sendTarget?.email}), usando o agrupamento salvo para este gestor.
          </Typography>
          <Typography sx={{ mt: 6, color: secondary }}>
            O próximo envio agendado será mantido. No ambiente local, o envio de
            e-mails permanece bloqueado.
          </Typography>
          {error && (
            <Alert severity="error" sx={{ mt: 6 }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <SModalButtons
          sx={{ p: 6, mt: 0 }}
          buttons={[
            {
              text: 'Cancelar',
              disabled: busy,
              onClick: () => setSendTarget(null),
            },
            {
              text: busy ? 'Enviando…' : 'Enviar agora',
              disabled: busy,
              onClick: async () => {
                if (!sendTarget) return;
                setBusy(true);
                setError('');
                try {
                  const result = await api.post(
                    `${path}/${sendTarget.id}/send-now`,
                    { requestId: sendRequestId },
                  );
                  setNotice(
                    result.data.status === 'SENT'
                      ? 'PDF aceito pelo serviço de e-mail para envio ao gestor.'
                      : result.data.status === 'PROCESSING'
                        ? 'O envio já está em processamento. Consulte o último resultado antes de tentar novamente.'
                        : 'Não foi possível confirmar o envio. Consulte o último resultado antes de fazer uma nova tentativa.',
                  );
                  setSendTarget(null);
                  await query.refetch();
                } catch (e) {
                  fail(e);
                } finally {
                  setBusy(false);
                }
              },
            },
          ]}
        />
      </Dialog>
      <Dialog
        open={!!removeId}
        onClose={() => {
          if (!busy) setRemoveId(null);
        }}
      >
        <DialogTitle>Remover envio automático?</DialogTitle>
        <DialogContent>
          Este gestor deixará de receber o acompanhamento desta campanha.
        </DialogContent>
        <SModalButtons
          sx={{ p: 6, mt: 0 }}
          buttons={[
            {
              text: 'Cancelar',
              disabled: busy,
              onClick: () => setRemoveId(null),
            },
            {
              text: 'Remover',
              disabled: busy,
              color: 'error',
              onClick: async () => {
                setBusy(true);
                try {
                  await api.delete(`${path}/${removeId}`);
                  setRemoveId(null);
                  await query.refetch();
                } catch (e) {
                  fail(e);
                } finally {
                  setBusy(false);
                }
              },
            },
          ]}
        />
      </Dialog>
    </Box>
    </SToolbarAccordion>
  );
  return content;
}
