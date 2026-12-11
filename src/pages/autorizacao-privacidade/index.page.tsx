import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import axios from 'axios';
import {
  Alert,
  Box,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

const endpoint = `${process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '')}/v2/public/frps-privacy/authorization`;
export default function PublicPrivacyAuthorization() {
  const [token, setToken] = useState('');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [receipt, setReceipt] = useState<any>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [capacity, setCapacity] = useState('');
  const [code, setCode] = useState('');
  const [accepted, setAccepted] = useState(false);
  async function call(action: string, payload: any) {
    return (
      await axios.post(`${endpoint}/${action}`, payload, {
        withCredentials: false,
        timeout: 35000,
      })
    ).data;
  }
  function fail(e: any) {
    const message = e?.response?.data?.message;
    setError(
      Array.isArray(message)
        ? message.join(' ')
        : message || 'Não foi possível concluir. Tente novamente.',
    );
  }
  useEffect(() => {
    const value = window.location.hash.slice(1);
    if (!/^[a-f0-9]{64}$/.test(value)) {
      setError(
        'Link inválido ou incompleto. Solicite um novo link à consultoria.',
      );
      return;
    }
    setToken(value);
    void call('read', { token: value }).then(setData).catch(fail);
  }, []);
  async function send() {
    setBusy(true);
    setError('');
    try {
      await call('code', { token });
      setSent(true);
      setNotice('Código enviado ao e-mail indicado. Ele vale por 10 minutos.');
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }
  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await call('accept', {
        token,
        code,
        name,
        role,
        capacity,
        accepted,
        termsHash: data.termsHash,
      });
      setReceipt(result);
      setToken('');
      window.history.replaceState(null, '', window.location.pathname);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Head>
        <title>Autorização de privacidade — SimpleSST</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="referrer" content="no-referrer" />
      </Head>
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: 'background.default',
          px: 8,
          py: 16,
        }}
      >
        <Paper
          sx={{
            maxWidth: '760px',
            mx: 'auto',
            p: { xs: 8, sm: 16 },
            borderRadius: '24px',
            color: 'text.main',
            '& .MuiOutlinedInput-root': { borderRadius: '999px' },
          }}
        >
          <Typography color="text.main" variant="h5">
            Autorização de privacidade psicossocial
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 4 }}>
            SimpleSST · Não é necessário criar conta
          </Typography>
          {error && (
            <Alert severity="error" sx={{ mt: 8 }}>
              {error}
            </Alert>
          )}
          {receipt ? (
            <Box sx={{ mt: 8 }}>
              <Alert severity="success">
                Autorização registrada e aplicada à empresa{' '}
                {receipt.companyName}.
              </Alert>
              <Typography color="text.main" sx={{ mt: 8 }}>
                Mínimo alterado de {receipt.previousMinimum} para{' '}
                {receipt.requestedMinimum}. Confirmação em{' '}
                {new Date(receipt.acceptedAt).toLocaleString('pt-BR')}.
              </Typography>
              <Typography
                color="text.main"
                sx={{ mt: 4, overflowWrap: 'anywhere' }}
              >
                Protocolo: {receipt.id}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 4 }}>
                Guarde este protocolo. O comprovante também ficou registrado no
                cadastro da empresa.
              </Typography>
            </Box>
          ) : data ? (
            <Box component="form" onSubmit={confirm}>
              <Typography color="text.main" variant="h6" sx={{ mt: 8 }}>
                {data.companyName}
              </Typography>
              <Typography color="text.secondary">
                Solicitado por {data.requesterName}. Responsável legal
                cadastrado: {data.responsibleName || 'não informado'}.
              </Typography>
              <Alert severity="warning" sx={{ mt: 8 }}>
                A mudança vale para todos os formulários desta empresa. Grupos
                pequenos podem permitir identificar indiretamente uma pessoa.
                Apenas abrir este link ou receber um código não autoriza a
                alteração.
              </Alert>
              <SActionButton
                onClick={() =>
                  window.open(
                    '/politica-privacidade-psicossocial',
                    '_blank',
                    'noopener,noreferrer',
                  )
                }
                sx={{ mt: 8 }}
              >
                Ler política de privacidade
              </SActionButton>
              <Typography
                color="text.main"
                sx={{ whiteSpace: 'pre-wrap', my: 8, lineHeight: 1.7 }}
              >
                {data.termsText}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Termos: {data.termsVersion}. Link válido até{' '}
                {new Date(data.expiresAt).toLocaleString('pt-BR')}.
              </Typography>
              <Box sx={{ display: 'grid', gap: 8, mt: 10 }}>
                <TextField
                  required
                  label="Seu nome completo"
                  InputLabelProps={{ shrink: true }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  inputProps={{ maxLength: 150, minLength: 3 }}
                />
                <TextField
                  required
                  label="Cargo ou função na empresa"
                  InputLabelProps={{ shrink: true }}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  inputProps={{ maxLength: 150, minLength: 2 }}
                />
                <TextField
                  select
                  required
                  label="Declaro que sou"
                  InputLabelProps={{ shrink: true }}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                >
                  <MenuItem value="LEGAL_RESPONSIBLE">
                    Responsável legal da empresa
                  </MenuItem>
                  <MenuItem value="AUTHORIZED_REPRESENTATIVE">
                    Representante autorizado do responsável legal
                  </MenuItem>
                </TextField>
                <Typography color="text.secondary">
                  Verificação pelo e-mail {data.recipientEmailMasked}. O
                  endereço foi definido na solicitação e não pode ser alterado
                  aqui. O código comprova acesso à caixa postal; sua condição de
                  representação é declarada por você.
                </Typography>
                <SActionButton disabled={busy} onClick={send}>
                  {sent
                    ? 'Reenviar código por e-mail'
                    : 'Receber código por e-mail'}
                </SActionButton>
                {notice && <Alert severity="info">{notice}</Alert>}
                {sent && (
                  <TextField
                    required
                    label="Código recebido por e-mail"
                    InputLabelProps={{ shrink: true }}
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    inputProps={{
                      inputMode: 'numeric',
                      autoComplete: 'one-time-code',
                      pattern: '[0-9]{6}',
                      maxLength: 6,
                    }}
                  />
                )}
                <FormControlLabel
                  sx={{
                    m: 0,
                    p: 6,
                    alignItems: 'flex-start',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '24px',
                    '& .MuiFormControlLabel-label': {
                      color: 'text.main',
                      lineHeight: 1.6,
                    },
                    '& .MuiCheckbox-root': {
                      mt: -1,
                      mr: 3,
                      color: 'text.secondary',
                    },
                  }}
                  control={
                    <Checkbox
                      icon={<RadioButtonUncheckedIcon />}
                      checkedIcon={<CheckCircleIcon />}
                      checked={accepted}
                      onChange={(_, value) => setAccepted(value)}
                    />
                  }
                  label={
                    <Typography
                      color="text.main"
                      sx={{ lineHeight: 1.6 }}
                    >{`Li e compreendi os termos, declaro ter poderes para representar esta empresa e autorizo reduzir o mínimo de ${data.previousMinimum} para ${data.requestedMinimum} respondente(s) nos fatores de risco.`}</Typography>
                  }
                />
                <SActionButton
                  appearance="brand-heavy"
                  type="submit"
                  loading={busy}
                  disabled={
                    busy ||
                    !sent ||
                    code.length !== 6 ||
                    !name.trim() ||
                    !role.trim() ||
                    !capacity ||
                    !accepted
                  }
                >
                  Confirmar autorização
                </SActionButton>
              </Box>
            </Box>
          ) : !error ? (
            <Typography color="text.main" sx={{ mt: 8 }}>
              Carregando solicitação…
            </Typography>
          ) : null}
        </Paper>
      </Box>
    </>
  );
}
