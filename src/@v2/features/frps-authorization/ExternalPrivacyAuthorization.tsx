import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import React, { useState, useEffect } from 'react';
import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  Snackbar,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useQuery } from 'react-query';
import { api } from 'core/services/apiClient';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal';

const statusLabel: Record<string, string> = {
  PENDING: 'Aguardando aceite',
  ACCEPTED: 'Autorizada e aplicada',
  CANCELED: 'Cancelada',
  SUPERSEDED: 'Substituída / política alterada',
  DELIVERY_FAILED: 'Falha no envio',
};
const errorText = (error: any) => {
  const message = error?.response?.data?.message;
  return Array.isArray(message)
    ? message.join(' ')
    : message || 'Não foi possível concluir esta ação.';
};
export function ExternalPrivacyAuthorization({
  companyId,
  onApplied,
  request,
  onRequested,
  serverMinimum,
  presentation = 'tracking',
}: {
  companyId: string;
  onApplied: () => void;
  request?: { minimum: number; sequence: number } | null;
  onRequested?: () => void;
  serverMinimum?: number;
  presentation?: 'tracking' | 'action';
}) {
  const base = `v2/companies/${companyId}/frps-privacy/authorizations`;
  const query = useQuery(
    ['frps-external-authorizations', companyId],
    async () => (await api.get(base)).data,
    { retry: false, refetchOnWindowFocus: true },
  );
  const [open, setOpen] = useState(false);
  const [contact, setContact] = useState('');
  const [minimum, setMinimum] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [messages, setMessages] = useState<any[] | null>(null);
  const [receipt, setReceipt] = useState<any>(null);
  const data = query.data;
  const refetchAuthorizations = query.refetch;
  useEffect(() => {
    if (!request) return;
    setMinimum(request.minimum);
    setError('');
    void refetchAuthorizations().then(() => setOpen(true));
  }, [request, refetchAuthorizations]);
  useEffect(() => {
    void refetchAuthorizations();
  }, [serverMinimum, refetchAuthorizations]);
  async function action(run: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await run();
      await query.refetch();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  if (!data)
    return query.isError && (query.error as any)?.response?.status !== 403 ? (
      <Alert severity="warning">
        Não foi possível carregar as autorizações externas.
      </Alert>
    ) : null;
  return (
    <Box
      sx={
        presentation === 'action'
          ? { display: 'contents' }
          : {
              mt: 8,
              p: 8,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '24px',
              color: 'text.main',
            }
      }
    >
      {presentation === 'action' ? (
        <>
          <Tooltip
            arrow
            describeChild
            title={
              data.currentMinimum <= 1
                ? 'O mínimo vigente já é 1 respondente. Não há redução adicional para solicitar.'
                : 'Envia por e-mail um pedido ao responsável legal ou representante da empresa para autorizar a redução do mínimo de respondentes dos fatores de risco. A mudança só é aplicada após a confirmação do e-mail e o aceite.'
            }
          >
            <Box
              component="span"
              tabIndex={busy || data.currentMinimum <= 1 ? 0 : undefined}
              sx={{ display: 'inline-flex' }}
            >
              <SActionButton
                appearance="command"
                startIcon={<MarkEmailReadOutlinedIcon sx={{ fontSize: 18 }} />}
                disabled={busy || data.currentMinimum <= 1}
                onClick={() =>
                  action(async () => {
                    const fresh = await refetchAuthorizations();
                    if (fresh.isError || !fresh.data) {
                      setError(
                        'Não foi possível atualizar a configuração. Tente novamente.',
                      );
                      return;
                    }
                    if (fresh.data.currentMinimum <= 1) {
                      setError(
                        'O mínimo vigente já é 1. Não há redução adicional disponível.',
                      );
                      return;
                    }
                    setMinimum(fresh.data.currentMinimum === 3 ? 2 : 1);
                    setOpen(true);
                  })
                }
              >
                Solicitar autorização
              </SActionButton>
            </Box>
          </Tooltip>
          <Snackbar
            open={!open && Boolean(notice || error)}
            autoHideDuration={8000}
            onClose={() => {
              setNotice('');
              setError('');
            }}
          >
            <Alert
              severity={error ? 'error' : 'success'}
              onClose={() => {
                setNotice('');
                setError('');
              }}
            >
              {error || notice}
            </Alert>
          </Snackbar>
        </>
      ) : (
        <Box>
          <Typography color="text.main" variant="h6">
            Solicitações e comprovantes de autorização
          </Typography>
          <Typography color="text.secondary" sx={{ my: 4 }}>
            Acompanhe os envios, o aceite e os comprovantes. Para iniciar uma
            nova solicitação, selecione uma redução no mínimo de respondentes
            acima e use “Solicitar autorização por e-mail”.
          </Typography>
          {data.localMail && (
            <Alert severity="info" sx={{ mb: 4 }}>
              Ambiente local: os e-mails ficam na caixa de teste abaixo. Nenhuma
              mensagem será enviada aos contatos reais.
            </Alert>
          )}
          {data.testRecipient && (
            <Alert severity="info" sx={{ mb: 4 }}>
              Teste com envio real habilitado somente para {data.testRecipient}.
              O convite e o código chegarão a essa caixa de entrada; o link abre
              este ambiente local.
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ my: 4 }}>
              {error}
            </Alert>
          )}
          {notice && (
            <Alert severity="success" sx={{ my: 4 }}>
              {notice}
            </Alert>
          )}
          <SActionButton
            disabled={busy}
            onClick={() => {
              void query.refetch();
              onApplied();
            }}
          >
            Atualizar situação
          </SActionButton>
          <Box sx={{ display: 'grid', gap: 5, mt: 6 }}>
            {data.requests.map((row: any) => (
              <Box
                key={row.id}
                sx={{
                  p: 6,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '20px',
                }}
              >
                <Typography color="text.main">
                  {row.previousMinimum} → {row.requestedMinimum} respondente(s)
                  ·{' '}
                  {row.state === 'PENDING' &&
                  new Date(row.expiresAt) < new Date()
                    ? 'Expirada'
                    : statusLabel[row.state]}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {row.recipientName} · {row.recipientEmail}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Solicitada por {row.requesterName}, em{' '}
                  {new Date(row.createdAt).toLocaleString('pt-BR')}
                </Typography>
                <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap', mt: 4 }}>
                  {row.state === 'PENDING' && (
                    <SActionButton
                      disabled={busy}
                      onClick={() =>
                        action(async () => {
                          await api.post(`${base}/${row.id}/cancel`);
                          setNotice('Solicitação cancelada.');
                        })
                      }
                    >
                      Cancelar solicitação
                    </SActionButton>
                  )}
                  <SActionButton onClick={() => setReceipt(row)}>
                    Ver{' '}
                    {row.state === 'ACCEPTED'
                      ? 'comprovante'
                      : 'termos da solicitação'}
                  </SActionButton>
                  {data.localMail && (
                    <SActionButton
                      onClick={() =>
                        action(async () => {
                          setMessages(
                            (await api.get(`${base}/${row.id}/local-mail`)).data
                              .messages,
                          );
                        })
                      }
                    >
                      Caixa de e-mail de teste
                    </SActionButton>
                  )}
                </Box>
              </Box>
            ))}
            {!data.requests.length && (
              <Typography color="text.secondary">
                Nenhuma solicitação registrada.
              </Typography>
            )}
          </Box>
        </Box>
      )}
      <Dialog
        open={open}
        onClose={() => !busy && setOpen(false)}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: '24px',
            color: 'text.main',
            '& .MuiOutlinedInput-root': { borderRadius: '999px' },
          },
        }}
      >
        <DialogTitle sx={{ color: 'text.main' }}>
          Solicitar autorização
        </DialogTitle>
        <DialogContent sx={{ pt: '16px !important' }}>
          {presentation === 'action' && data.testRecipient && (
            <Alert severity="info" sx={{ mb: 8 }}>
              Teste local: envio permitido somente para {data.testRecipient}.
            </Alert>
          )}
          <Typography color="text.secondary" sx={{ mb: 8 }}>
            Responsável legal cadastrado:{' '}
            {data.responsibleName || 'não informado'}. Selecione um contato que
            possa representar a empresa. A verificação confirma acesso ao
            e-mail; o poder de representação será declarado pelo destinatário.
          </Typography>
          <TextField
            select
            fullWidth
            label="Contato destinatário"
            value={contact}
            onChange={(e) => setContact(String(e.target.value))}
            sx={{ mb: 8 }}
          >
            {data.contacts
              .filter((c: any) => c.email?.trim())
              .map((c: any) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name || 'Contato'} — {c.email}
                </MenuItem>
              ))}
          </TextField>
          {!data.contacts.length && (
            <Alert severity="warning" sx={{ mb: 8 }}>
              Cadastre um contato da empresa com e-mail antes de solicitar.
            </Alert>
          )}
          <TextField
            select
            fullWidth
            label="Mínimo a autorizar"
            value={minimum}
            onChange={(e) => setMinimum(Number(e.target.value))}
          >
            {[1, 2]
              .filter((n) => n < data.currentMinimum)
              .map((n) => (
                <MenuItem key={n} value={n}>
                  {n} respondente(s)
                </MenuItem>
              ))}
          </TextField>
          <Alert severity="warning" sx={{ mt: 8 }}>
            A redução de {data.currentMinimum} para {minimum} valerá para todos
            os formulários da empresa. O mínimo de 1 pode permitir atribuir o
            resultado a um único empregado. Perguntas, indicadores, respostas
            individuais e acesso à identidade não serão liberados.
          </Alert>
          <Typography color="text.secondary" sx={{ mt: 4 }}>
            Destinatário:{' '}
            {data.contacts.find((c: any) => String(c.id) === contact)?.email ||
              'selecione um contato acima'}
            .<br />
            Enviar uma nova solicitação substitui os links ainda pendentes.
            Nenhuma configuração muda até o aceite verificado.
          </Typography>
          {error && (
            <Alert severity="error" sx={{ mt: 4 }}>
              {error}
            </Alert>
          )}
          <SModalButtons
            loading={busy}
            onClose={() => setOpen(false)}
            buttons={[
              { text: 'Cancelar', disabled: busy },
              {
                text: 'Enviar solicitação',
                disabled: busy || !contact || minimum >= data.currentMinimum,
                onClick: () =>
                  action(async () => {
                    await api.post(base, {
                      contactId: Number(contact),
                      minimum,
                    });
                    setOpen(false);
                    onRequested?.();
                    setNotice(
                      data.localMail
                        ? 'Solicitação disponível na caixa de teste.'
                        : 'Solicitação enviada ao e-mail do contato.',
                    );
                  }),
              },
            ]}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!messages}
        onClose={() => setMessages(null)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: '24px', color: 'text.main' } }}
      >
        <DialogTitle sx={{ color: 'text.main' }}>
          Caixa de e-mail de teste local
        </DialogTitle>
        <DialogContent>
          {messages?.map((message, i) => (
            <Box key={i} sx={{ mb: 8 }}>
              <Typography color="text.main">{message.subject}</Typography>
              <Typography color="text.secondary">Para: {message.to}</Typography>
              <Typography
                color="text.main"
                component="pre"
                sx={{
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  fontFamily: 'inherit',
                  mt: 4,
                }}
              >
                {message.text}
              </Typography>
              {message.text.match(
                /http:\/\/localhost:3000\/autorizacao-privacidade#[a-f0-9]{64}/,
              )?.[0] && (
                <SActionButton
                  onClick={() =>
                    window.open(
                      message.text.match(
                        /http:\/\/localhost:3000\/autorizacao-privacidade#[a-f0-9]{64}/,
                      )[0],
                      '_blank',
                      'noopener,noreferrer',
                    )
                  }
                >
                  Abrir link de teste
                </SActionButton>
              )}
            </Box>
          ))}
          <SModalButtons
            onClose={() => setMessages(null)}
            buttons={[{ text: 'Fechar' }]}
          />
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!receipt}
        onClose={() => setReceipt(null)}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: '24px', color: 'text.main' } }}
      >
        <DialogTitle sx={{ color: 'text.main' }}>
          {receipt?.state === 'ACCEPTED'
            ? 'Comprovante de autorização externa'
            : 'Termos da solicitação'}
        </DialogTitle>
        <DialogContent>
          {receipt?.acceptedAt && (
            <Alert severity="success">
              Aceite externo em{' '}
              {new Date(receipt.acceptedAt).toLocaleString('pt-BR')}, por{' '}
              {receipt.declaredName}, {receipt.declaredRole} (
              {receipt.declaredCapacity === 'LEGAL_RESPONSIBLE'
                ? 'responsável legal declarado'
                : 'representante autorizado declarado'}
              ). E-mail verificado: {receipt.recipientEmail}.
            </Alert>
          )}
          <Typography
            color="text.main"
            component="pre"
            sx={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', my: 6 }}
          >
            {receipt?.termsText}
          </Typography>
          <Typography
            color="text.main"
            variant="caption"
            sx={{ overflowWrap: 'anywhere' }}
          >
            Protocolo: {receipt?.id}
            <br />
            Versão: {receipt?.termsVersion}
            <br />
            SHA-256: {receipt?.termsHash}
          </Typography>
          <SModalButtons
            onClose={() => setReceipt(null)}
            buttons={[{ text: 'Fechar' }]}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
}
