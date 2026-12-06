import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { SstDateField } from '@v2/features/sst-operational/SstDateField';
import { api } from 'core/services/apiClient';
import axios from 'axios';
// Public channel submissions never inherit the coordinator's authorization header.
const publicApi = axios.create({
  baseURL: api.defaults.baseURL,
  withCredentials: false,
});
type PublicChannel = {
  id: string;
  name: string;
  objective: string;
  instructions: string;
  identification: 'NONE' | 'OPTIONAL' | 'REQUIRED';
};
export function PublicChannelPage() {
  const router = useRouter();
  const id = typeof router.query.id === 'string' ? router.query.id : '';
  const base = `/v2/public/communication-channels/${id}`;
  const [channel, setChannel] = useState<PublicChannel | null>(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [text, setText] = useState(''),
    [files, setFiles] = useState<File[]>([]),
    [identify, setIdentify] = useState(false),
    [cpf, setCpf] = useState(''),
    [birthday, setBirthday] = useState(''),
    [validDate, setValidDate] = useState(true),
    [token, setToken] = useState('');
  const submissionId = useRef('');
  useEffect(() => {
    if (!id) return;
    let active = true;
    setError('');
    void api
      .get<PublicChannel>(base)
      .then((r) => {
        if (active) {
          setChannel(r.data);
          setIdentify(r.data.identification === 'REQUIRED');
        }
      })
      .catch(() => {
        if (active)
          setError('Este canal não está disponível para receber comunicações.');
      });
    return () => {
      active = false;
    };
  }, [id, base]);
  const fail = (e: unknown) => {
    const m = (e as { response?: { data?: { message?: unknown } } }).response
      ?.data?.message;
    setError(
      typeof m === 'string' ? m : 'Não foi possível concluir. Tente novamente.',
    );
  };
  const confirmIdentity = async () => {
    setBusy(true);
    setError('');
    try {
      const r = await publicApi.post<{ token: string }>(`${base}/identify`, {
        cpf: cpf.replace(/\D/g, ''),
        birthday,
      });
      setToken(r.data.token);
      setCpf('');
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  const send = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      if (!submissionId.current)
        submissionId.current = window.crypto.randomUUID();
      const b = new FormData();
      b.append('submissionId', submissionId.current);
      b.append('text', text);
      if (identify && token) b.append('identityToken', token);
      files.forEach((f) => b.append('files', f));
      await publicApi.post(`${base}/messages`, b);
      setSent(true);
      setText('');
      setFiles([]);
      setToken('');
      setCpf('');
      setBirthday('');
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        color: 'text.primary',
        '& .MuiTypography-root': { color: 'text.primary' },
        '& .MuiFormHelperText-root': { color: 'text.secondary' },
        bgcolor: 'background.default',
        p: { xs: '16px', sm: '32px' },
        '& .MuiButton-root': { borderRadius: '999px', textTransform: 'none' },
      }}
    >
      <Head>
        <title>{channel?.name || 'Canal de comunicação'} · SimpleSST</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="referrer" content="no-referrer" />
      </Head>
      <Paper
        variant="outlined"
        sx={{
          maxWidth: '720px',
          mx: 'auto',
          p: { xs: '20px', sm: '32px' },
          borderRadius: '24px',
        }}
      >
        <Typography variant="body2" color="text.secondary" sx={{ mb: '16px' }}>
          SimpleSST · Canais de comunicação
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: '16px' }}>
            {error}
          </Alert>
        )}
        {!channel && !error && (
          <CircularProgress aria-label="Carregando canal" />
        )}
        {channel && (
          <>
            <Typography variant="h4" fontWeight={700}>
              {channel.name}
            </Typography>
            <Typography
              sx={{
                my: '16px',
                whiteSpace: 'pre-wrap',
                overflowWrap: 'anywhere',
              }}
            >
              {channel.objective}
            </Typography>
            {sent ? (
              <Box role="status">
                <Typography variant="h6" sx={{ my: '24px' }}>
                  Comunicação recebida
                </Typography>
                <Typography>
                  Seu envio foi registrado para tratamento pelas pessoas
                  autorizadas deste canal.
                </Typography>
                <Button
                  sx={{ mt: '20px' }}
                  onClick={() => {
                    setSent(false);
                    submissionId.current = '';
                    setIdentify(channel.identification === 'REQUIRED');
                  }}
                >
                  Enviar outra comunicação
                </Button>
              </Box>
            ) : (
              <Stack gap="20px">
                {channel.instructions && (
                  <Typography
                    sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                  >
                    {channel.instructions}
                  </Typography>
                )}
                <Box
                  sx={{
                    p: '16px',
                    bgcolor: 'action.hover',
                    borderRadius: '16px',
                  }}
                >
                  <Typography fontWeight={700}>
                    <LockOutlinedIcon
                      sx={{ fontSize: 18, verticalAlign: 'middle', mr: '6px' }}
                    />
                    Acesso restrito aos responsáveis deste canal
                  </Typography>
                  <Typography variant="body2" sx={{ mt: '8px' }}>
                    {channel.identification === 'NONE'
                      ? 'Este canal não solicita sua identificação.'
                      : channel.identification === 'OPTIONAL'
                        ? 'Você pode enviar sem identificação ou confirmar seus dados.'
                        : 'Este canal exige confirmação de identificação.'}{' '}
                    O conteúdo do relato, a voz e as imagens podem revelar sua
                    identidade. Evite incluir dados desnecessários.
                  </Typography>
                  <Typography variant="body2" sx={{ mt: '8px' }}>
                    Não é um canal de atendimento imediato. Não há conversa de
                    retorno nesta primeira versão.
                  </Typography>
                </Box>
                {channel.identification === 'OPTIONAL' && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        disabled={busy}
                        checked={identify}
                        onChange={(e) => {
                          setIdentify(e.target.checked);
                          setToken('');
                          setCpf('');
                          setBirthday('');
                        }}
                      />
                    }
                    label="Quero me identificar"
                  />
                )}
                {identify && (
                  <Box
                    sx={{
                      p: '16px',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '16px',
                    }}
                  >
                    {token ? (
                      <Typography role="status">
                        Identificação confirmada para este envio.
                      </Typography>
                    ) : (
                      <Stack gap="16px">
                        <TextField
                          label="CPF"
                          autoComplete="off"
                          value={cpf}
                          onChange={(e) =>
                            setCpf(
                              e.target.value.replace(/\D/g, '').slice(0, 11),
                            )
                          }
                          inputProps={{ inputMode: 'numeric', maxLength: 11 }}
                        />
                        <SstDateField
                          label="Data de nascimento"
                          value={birthday}
                          onChange={setBirthday}
                          onValidityChange={setValidDate}
                        />
                        <Button
                          variant="outlined"
                          disabled={
                            busy || cpf.length !== 11 || !birthday || !validDate
                          }
                          onClick={() => void confirmIdentity()}
                        >
                          Confirmar identificação
                        </Button>
                      </Stack>
                    )}
                  </Box>
                )}
                <TextField
                  label="Sua comunicação"
                  multiline
                  minRows={6}
                  value={text}
                  disabled={busy}
                  onChange={(e) => setText(e.target.value)}
                  inputProps={{ maxLength: 12000 }}
                  helperText={`${text.length}/12000 caracteres. Você também pode enviar somente um anexo.`}
                />
                <Box>
                  <Button component="label" variant="outlined" disabled={busy}>
                    Adicionar imagem, áudio ou vídeo
                    <input
                      aria-label="Adicionar anexos"
                      hidden
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,audio/mpeg,audio/ogg,audio/wav,audio/mp4,audio/webm,video/mp4,video/webm,video/quicktime"
                      onChange={(e) => {
                        const next = [
                          ...files,
                          ...Array.from(e.target.files || []),
                        ];
                        if (
                          next.length > 3 ||
                          next.some((f) => f.size > 20 * 1024 * 1024) ||
                          next.reduce((n, f) => n + f.size, 0) >
                            40 * 1024 * 1024
                        ) {
                          setError(
                            'Envie até 3 arquivos, com até 20 MB por arquivo e 40 MB no total.',
                          );
                        } else {
                          setFiles(next);
                          setError('');
                        }
                        e.target.value = '';
                      }}
                    />
                  </Button>
                  <Typography variant="body2" sx={{ mt: '8px' }}>
                    Até 3 arquivos. Máximo de 20 MB por arquivo e 40 MB no
                    total.
                  </Typography>
                  {files.map((f, i) => (
                    <Box
                      key={`${i}-${f.name}`}
                      sx={{
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'center',
                        mt: '8px',
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ overflowWrap: 'anywhere' }}
                      >
                        {f.name} · {(f.size / 1024 / 1024).toFixed(1)} MB
                      </Typography>
                      <Button
                        disabled={busy}
                        onClick={() =>
                          setFiles(files.filter((_, j) => j !== i))
                        }
                      >
                        Remover
                      </Button>
                    </Box>
                  ))}
                </Box>
                <Button
                  variant="contained"
                  size="large"
                  disabled={
                    busy ||
                    (!text.trim() && !files.length) ||
                    (identify && !token)
                  }
                  onClick={() => void send()}
                >
                  {busy ? 'Processando…' : 'Enviar comunicação'}
                </Button>
                <Typography variant="caption" color="text.secondary">
                  Seu relato não será analisado automaticamente por IA. Somente
                  os responsáveis designados podem consultá-lo.
                </Typography>
              </Stack>
            )}
          </>
        )}
      </Paper>
    </Box>
  );
}
