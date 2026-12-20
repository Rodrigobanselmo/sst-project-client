import AddCommentOutlinedIcon from '@mui/icons-material/AddCommentOutlined';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { CompanyWorkspaceContextualNavBar } from 'components/organisms/main/CompanyFlow/CompanyWorkspaceContextualNavBar';
import { api } from 'core/services/apiClient';
const QRCode = dynamic(
  () => import('@rc-component/qrcode').then((m) => ({ default: m.QRCodeSVG })),
  { ssr: false },
);
type User = { id: number; name: string | null };
type Channel = {
  id: string;
  name: string;
  objective: string;
  instructions: string;
  identification: string;
  active: boolean;
  ownerId: number;
  operatorIds: number[];
  _count: { messages: number };
};
type Message = {
  id: string;
  status: string;
  createdAt: string;
  version: number;
};
type Detail = Message & {
  text: string;
  identity: { name: string } | null;
  attachments: { id: string; type: string; size: number }[];
  events: {
    id: string;
    userId: number;
    status: string;
    note: string;
    createdAt: string;
  }[];
  notifications: { state: string }[];
  notificationsEnabled: boolean;
};
const modes: Record<string, string> = {
  NONE: 'Sem identificação',
  OPTIONAL: 'Identificação opcional',
  REQUIRED: 'Identificação obrigatória',
};
const states: Record<string, string> = {
  RECEIVED: 'Recebida',
  IN_PROGRESS: 'Em tratamento',
  CLOSED: 'Encerrada',
};
const blank = {
  name: '',
  objective: '',
  instructions: '',
  identification: 'NONE',
  active: true,
  operatorIds: [] as number[],
};
const errorMessage = (e: unknown) => {
  const m = (e as { response?: { data?: { message?: string | string[] } } })
    ?.response?.data?.message;
  return Array.isArray(m)
    ? m.join(' ')
    : m || 'Não foi possível concluir. Tente novamente.';
};
const date = (s: string) => new Date(s).toLocaleString('pt-BR');
export function CommunicationChannelsPage() {
  const router = useRouter();
  const companyId =
    typeof router.query.companyId === 'string' ? router.query.companyId : '';
  const base = `/v2/companies/${companyId}/communication-channels`;
  const [channels, setChannels] = useState<Channel[]>([]),
    [users, setUsers] = useState<User[]>([]),
    [me, setMe] = useState(0),
    [selected, setSelected] = useState(''),
    [messages, setMessages] = useState<Message[]>([]),
    [cursor, setCursor] = useState<string | null>(null),
    [detail, setDetail] = useState<Detail | null>(null);
  const [editor, setEditor] = useState(false),
    [editing, setEditing] = useState<string | null>(null),
    [draft, setDraft] = useState(blank),
    [share, setShare] = useState<Channel | null>(null),
    [origin, setOrigin] = useState(''),
    [status, setStatus] = useState('RECEIVED'),
    [note, setNote] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [feedback, setFeedback] = useState('');
  const request = useRef(0);
  const selectedChannel = channels.find((c) => c.id === selected);
  const load = useCallback(async () => {
    if (!companyId) return;
    const [a, b] = await Promise.all([
      api.get<{ channels: Channel[]; currentUserId: number }>(base),
      api.get<{ users: User[]; currentUserId: number }>(`${base}/operators`),
    ]);
    setChannels(a.data.channels);
    setUsers(b.data.users);
    setMe(a.data.currentUserId);
  }, [companyId, base]);
  useEffect(() => {
    setOrigin(window.location.origin);
    void load().catch((e) => setError(errorMessage(e)));
  }, [load]);
  const inbox = useCallback(
    async (id: string, after?: string) => {
      const version = ++request.current;
      const r = await api.get<{
        messages: Message[];
        nextCursor: string | null;
      }>(`${base}/${id}/messages`, {
        params: after ? { cursor: after } : undefined,
      });
      if (version === request.current) {
        setMessages((old) =>
          after ? [...old, ...r.data.messages] : r.data.messages,
        );
        setCursor(r.data.nextCursor);
        await load();
      }
    },
    [base, load],
  );
  const cancelInbox = useCallback(() => {
    request.current++;
  }, []);
  useEffect(() => {
    setDetail(null);
    setMessages([]);
    setCursor(null);
    if (selected) void inbox(selected).catch((e) => setError(errorMessage(e)));
    return cancelInbox;
  }, [selected, inbox, cancelInbox]);
  useEffect(() => {
    const target = router.query.channel;
    if (typeof target === 'string' && channels.some((c) => c.id === target))
      setSelected(target);
  }, [router.query.channel, channels]);
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await fn();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const openDetail = (id: string) =>
    run(async () => {
      const r = await api.get<Detail>(`${base}/${selected}/messages/${id}`);
      setDetail(r.data);
      setStatus(r.data.status);
      setNote('');
    });
  const save = () =>
    run(async () => {
      if (editing) await api.patch(`${base}/${editing}`, draft);
      else await api.post(base, draft);
      setEditor(false);
      await load();
      setFeedback('Canal salvo.');
    });
  const openEditor = (c?: Channel) => {
    setError('');
    setEditing(c?.id || null);
    setDraft(
      c
        ? {
            name: c.name,
            objective: c.objective,
            instructions: c.instructions,
            identification: c.identification,
            active: c.active,
            operatorIds: c.operatorIds,
          }
        : { ...blank, operatorIds: [me] },
    );
    setEditor(true);
  };
  return (
    <>
      <Box sx={{ px: { xs: '20px', md: '30px' } }}>
        <CompanyWorkspaceContextualNavBar companyId={companyId} mb={8} />
      </Box>
      <Box
        sx={{
          p: { xs: '16px', md: '24px' },
          maxWidth: '1440px',
          mx: 'auto',
          '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
          color: 'text.primary',
          '& .MuiTypography-root': { color: 'text.primary' },
          '& .MuiPaper-root': { backgroundImage: 'none' },
        }}
      >
        <Head>
          <title>Canais de comunicação · SimpleSST</title>
          <meta name="referrer" content="no-referrer" />
        </Head>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          gap="16px"
          sx={{ mb: '20px', flexWrap: 'wrap' }}
        >
          <Box>
            <Typography sx={{ mt: '8px', color: 'text.secondary' }}>
              Receba, organize e acompanhe comunicações com acesso restrito.
            </Typography>
          </Box>
          <SActionButton
            appearance="brand-icon"
            startIcon={<AddCommentOutlinedIcon />}
            disabled={!me || busy}
            onClick={() => openEditor()}
          >
            Criar canal
          </SActionButton>
        </Stack>
        {error && (
          <Alert severity="error" sx={{ mb: '16px' }}>
            {error}
          </Alert>
        )}
        {feedback && (
          <Alert severity="success" sx={{ mb: '16px' }}>
            {feedback}
          </Alert>
        )}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '320px minmax(0,1fr)' },
            gap: '20px',
          }}
        >
          <Stack gap="12px">
            {!channels.length && (
              <Paper
                variant="outlined"
                sx={{ p: '20px', borderRadius: '20px' }}
              >
                <Typography>
                  Nenhum canal disponível para seu acesso.
                </Typography>
                <Typography variant="body2" sx={{ mt: '8px' }}>
                  Crie um canal ou peça ao criador para designar você como
                  responsável.
                </Typography>
              </Paper>
            )}
            {channels.map((c) => (
              <Paper
                key={c.id}
                variant="outlined"
                sx={{
                  p: '16px',
                  borderRadius: '20px',
                  borderColor: selected === c.id ? 'primary.main' : 'divider',
                }}
              >
                <Typography fontWeight={700}>{c.name}</Typography>
                <Typography variant="body2" sx={{ my: '8px' }}>
                  {c.objective}
                </Typography>
                <Chip
                  size="small"
                  label={
                    c.active ? modes[c.identification] : 'Recebimento pausado'
                  }
                />
                <Typography variant="body2" sx={{ mt: '10px' }}>
                  {c._count.messages} comunicações
                </Typography>
                <Stack
                  direction="row"
                  gap="4px"
                  flexWrap="wrap"
                  sx={{ mt: '10px' }}
                >
                  <Button disabled={busy} onClick={() => setSelected(c.id)}>
                    Abrir caixa de entrada
                  </Button>
                  <Button onClick={() => setShare(c)}>Link e QR Code</Button>
                  {c.ownerId === me && (
                    <Button onClick={() => openEditor(c)}>Configurar</Button>
                  )}
                </Stack>
              </Paper>
            ))}
          </Stack>
          <Paper
            variant="outlined"
            sx={{
              p: { xs: '16px', md: '24px' },
              borderRadius: '24px',
              minWidth: 0,
            }}
          >
            {!selectedChannel ? (
              <Typography sx={{ color: 'text.secondary' }}>
                Selecione um canal para acompanhar as comunicações.
              </Typography>
            ) : (
              <>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  gap="12px"
                  sx={{ mb: '16px' }}
                >
                  <Typography variant="h6" fontWeight={700}>
                    {selectedChannel.name}
                  </Typography>
                  <Button
                    disabled={busy}
                    onClick={() => void run(() => inbox(selected))}
                  >
                    Atualizar
                  </Button>
                </Stack>
                {detail ? (
                  <>
                    <Button onClick={() => setDetail(null)}>
                      ← Voltar à caixa de entrada
                    </Button>
                    <Stack
                      direction="row"
                      gap="12px"
                      alignItems="center"
                      sx={{ my: '16px' }}
                    >
                      <Chip label={states[detail.status]} />
                      <Typography variant="body2">
                        {date(detail.createdAt)}
                      </Typography>
                    </Stack>
                    <Typography fontWeight={700} sx={{ mb: '12px' }}>
                      {detail.identity
                        ? `Identificação confirmada: ${detail.identity.name}`
                        : 'Enviado sem identificação'}
                    </Typography>
                    <Typography
                      sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                    >
                      {detail.text || 'Comunicação enviada com anexo.'}
                    </Typography>
                    {detail.attachments.map((f, i) => (
                      <Button
                        key={f.id}
                        disabled={busy}
                        sx={{ my: '8px' }}
                        onClick={() =>
                          void run(async () => {
                            const r = await api.get<Blob>(
                              `${base}/${selected}/messages/${detail.id}/files/${f.id}`,
                              { responseType: 'blob' },
                            );
                            const url = URL.createObjectURL(r.data);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `anexo-${i + 1}.${f.type.split('/')[1]}`;
                            link.click();
                            window.setTimeout(
                              () => URL.revokeObjectURL(url),
                              1000,
                            );
                          })
                        }
                      >
                        Abrir anexo {i + 1} · {f.type} ·{' '}
                        {(f.size / 1024 / 1024).toFixed(1)} MB
                      </Button>
                    ))}
                    <Typography variant="h6" sx={{ mt: '24px', mb: '12px' }}>
                      Histórico de tratamento
                    </Typography>
                    {!detail.events.length && (
                      <Typography variant="body2">
                        Nenhum tratamento registrado.
                      </Typography>
                    )}
                    {detail.events.map((e) => (
                      <Box
                        key={e.id}
                        sx={{
                          borderLeft: '2px solid',
                          borderColor: 'divider',
                          pl: '12px',
                          my: '12px',
                        }}
                      >
                        <Typography variant="body2" fontWeight={700}>
                          {states[e.status]} · {date(e.createdAt)} ·{' '}
                          {users.find((u) => u.id === e.userId)?.name ||
                            'Responsável'}
                        </Typography>
                        <Typography
                          sx={{
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere',
                          }}
                        >
                          {e.note}
                        </Typography>
                      </Box>
                    ))}
                    <Typography
                      variant="body2"
                      sx={{ my: '16px', color: 'text.secondary' }}
                    >
                      Notificações:{' '}
                      {
                        detail.notifications.filter((n) => n.state === 'QUEUED')
                          .length
                      }{' '}
                      encaminhadas para envio;{' '}
                      {
                        detail.notifications.filter(
                          (n) => n.state === 'PENDING',
                        ).length
                      }{' '}
                      pendentes.{' '}
                      {!detail.notificationsEnabled &&
                        'No ambiente local os e-mails não são enviados.'}
                    </Typography>
                    <Stack gap="16px" sx={{ mt: '24px' }}>
                      <TextField
                        select
                        label="Situação"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                      >
                        {Object.entries(states).map(([v, l]) => (
                          <MenuItem key={v} value={v}>
                            {l}
                          </MenuItem>
                        ))}
                      </TextField>
                      <TextField
                        label="Observação interna de tratamento"
                        multiline
                        minRows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        inputProps={{ maxLength: 4000 }}
                        helperText="Visível somente aos responsáveis autorizados. Não é enviada ao trabalhador."
                      />
                      <Button
                        variant="contained"
                        disabled={busy || note.trim().length < 3}
                        onClick={() =>
                          void run(async () => {
                            await api.patch(
                              `${base}/${selected}/messages/${detail.id}`,
                              { status, note, version: detail.version },
                            );
                            const r = await api.get<Detail>(
                              `${base}/${selected}/messages/${detail.id}`,
                            );
                            setDetail(r.data);
                            setNote('');
                            await inbox(selected);
                            setFeedback('Tratamento registrado.');
                          })
                        }
                      >
                        Registrar tratamento
                      </Button>
                    </Stack>
                  </>
                ) : (
                  <>
                    <Typography variant="body2" sx={{ mb: '12px' }}>
                      Somente as pessoas designadas para este canal podem
                      consultar os relatos e anexos.
                    </Typography>
                    {!messages.length && (
                      <Typography sx={{ py: '24px', color: 'text.secondary' }}>
                        Nenhuma comunicação recebida.
                      </Typography>
                    )}
                    {messages.map((m) => (
                      <Box
                        key={m.id}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          py: '14px',
                          borderBottom: '1px solid',
                          borderColor: 'divider',
                        }}
                      >
                        <Box>
                          <Typography>{date(m.createdAt)}</Typography>
                          <Chip
                            size="small"
                            label={states[m.status]}
                            sx={{ mt: '6px' }}
                          />
                        </Box>
                        <Button
                          disabled={busy}
                          onClick={() => void openDetail(m.id)}
                        >
                          Consultar
                        </Button>
                      </Box>
                    ))}
                    {cursor && (
                      <Button
                        disabled={busy}
                        onClick={() => void run(() => inbox(selected, cursor))}
                      >
                        Carregar mais
                      </Button>
                    )}
                  </>
                )}
              </>
            )}
          </Paper>
        </Box>
        <Dialog
          open={editor}
          onClose={() => !busy && setEditor(false)}
          fullWidth
          maxWidth="sm"
          PaperProps={{
            sx: {
              borderRadius: '24px',
              '& .MuiTypography-root': { color: 'text.primary' },
            },
          }}
        >
          <DialogTitle>
            {editing ? 'Configurar canal' : 'Criar canal de comunicação'}
          </DialogTitle>
          <DialogContent>
            {error && (
              <Alert severity="error" sx={{ mb: '16px' }}>
                {error}
              </Alert>
            )}
            <Stack gap="20px" sx={{ pt: '12px' }}>
              <TextField
                label="Nome do canal"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                inputProps={{ maxLength: 120 }}
              />
              <TextField
                label="Objetivo"
                multiline
                minRows={2}
                value={draft.objective}
                onChange={(e) =>
                  setDraft({ ...draft, objective: e.target.value })
                }
                inputProps={{ maxLength: 1000 }}
              />
              <TextField
                label="Orientações para quem envia"
                multiline
                minRows={3}
                value={draft.instructions}
                onChange={(e) =>
                  setDraft({ ...draft, instructions: e.target.value })
                }
                inputProps={{ maxLength: 2000 }}
              />
              <TextField
                select
                label="Identificação do trabalhador"
                value={draft.identification}
                onChange={(e) =>
                  setDraft({ ...draft, identification: e.target.value })
                }
              >
                {Object.entries(modes).map(([v, l]) => (
                  <MenuItem key={v} value={v}>
                    {l}
                  </MenuItem>
                ))}
              </TextField>
              <Typography variant="body2">
                Fotos, voz, vídeo e o próprio relato podem revelar a identidade
                mesmo quando o envio não solicita identificação.
              </Typography>
              <Box>
                <Typography fontWeight={700}>
                  Responsáveis por receber e tratar
                </Typography>
                <Typography variant="body2" sx={{ mb: '6px' }}>
                  A seleção concede acesso aos relatos e anexos. O criador
                  permanece responsável.
                </Typography>
                {users.map((u) => (
                  <FormControlLabel
                    key={u.id}
                    control={
                      <Checkbox
                        disabled={u.id === me}
                        checked={draft.operatorIds.includes(u.id)}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            operatorIds: e.target.checked
                              ? [...draft.operatorIds, u.id]
                              : draft.operatorIds.filter((id) => id !== u.id),
                          })
                        }
                      />
                    }
                    label={u.name || `Usuário ${u.id}`}
                  />
                ))}
              </Box>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={draft.active}
                    onChange={(e) =>
                      setDraft({ ...draft, active: e.target.checked })
                    }
                  />
                }
                label="Canal aberto para receber comunicações"
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: '16px' }}>
            <Button disabled={busy} onClick={() => setEditor(false)}>
              Cancelar
            </Button>
            <Button
              disabled={
                busy ||
                draft.name.trim().length < 3 ||
                draft.objective.trim().length < 3 ||
                !draft.operatorIds.length
              }
              variant="contained"
              onClick={() => void save()}
            >
              {busy ? 'Salvando…' : 'Salvar canal'}
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
          open={!!share}
          onClose={() => setShare(null)}
          fullWidth
          maxWidth="xs"
          PaperProps={{
            sx: {
              borderRadius: '24px',
              '& .MuiTypography-root': { color: 'text.primary' },
            },
          }}
        >
          <DialogTitle>{share?.name}</DialogTitle>
          <DialogContent sx={{ textAlign: 'center' }}>
            <Typography sx={{ mb: '16px' }}>
              Compartilhe este acesso com os trabalhadores.
            </Typography>
            {share && origin && (
              <QRCode value={`${origin}/canal/${share.id}`} size={220} />
            )}
            <Typography sx={{ my: '16px', overflowWrap: 'anywhere' }}>
              {origin}/canal/{share?.id}
            </Typography>
            <Button
              onClick={() =>
                void navigator.clipboard
                  .writeText(`${origin}/canal/${share?.id}`)
                  .then(() => setFeedback('Link copiado.'))
                  .catch(() =>
                    setError(
                      'Não foi possível copiar. Selecione o endereço exibido.',
                    ),
                  )
              }
            >
              Copiar link
            </Button>
            <Button
              href={`/canal/${share?.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir página pública
            </Button>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShare(null)}>Fechar</Button>
          </DialogActions>
        </Dialog>
        {busy && (
          <CircularProgress
            size={20}
            aria-label="Processando"
            sx={{ position: 'fixed', bottom: '20px', right: '20px' }}
          />
        )}
      </Box>
    </>
  );
}
