import { useQueryFrpsPrivacySettings } from 'core/services/hooks/queries/useQueryFrpsPrivacySettings/useQueryFrpsPrivacySettings';
import { medicalRegistrationIssueLabels } from 'core/interfaces/api/IFrpsPrivacySettings';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import { SAccordion } from '@v2/components/organisms/SAccordion/SAccordion';
import { ReactNode, useState } from 'react';
import { useQuery } from 'react-query';
import { queryClient } from 'core/services/queryClient';
import { QueryEnum } from 'core/enums/query.enums';
import {
  Alert,
  Box,
  Button,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { api } from 'core/services/apiClient';
import { queryUsers } from 'core/services/hooks/queries/useQueryUsers';
import { useAccess } from 'core/hooks/useAccess';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
export function ProfessionalDocuments({
  professionalId,
  companyId,
  professionalName,
  professionalEmail,
  children,
}: {
  professionalId: number;
  companyId: string;
  professionalName?: string;
  professionalEmail?: string;
  children?: ReactNode;
}) {
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [selected, setSelected] = useState('');
  const { isMaster } = useAccess();
  const { companyId: currentCompanyId } = useGetCompanyId();
  const accountCompanyId = currentCompanyId || companyId;
  const medicalPrivacy = useQueryFrpsPrivacySettings(accountCompanyId, isMaster && !!professionalId);

  const base = `v2/companies/${companyId}/professionals/${professionalId}`;
  const query = useQuery<{
    userId: number | null;
    documents: { id: string; name: string; created_at: string }[];
  }>(
    ['professional-documents', companyId, professionalId],
    async () => (await api.get(`${base}/documents`)).data,
    {
      enabled: !!professionalId && !!companyId,
      cacheTime: 0,
      staleTime: 0,
      retry: false,
    },
  );
  const users = useQuery(
    ['professional-document-users', accountCompanyId],
    () => queryUsers(accountCompanyId),
    { enabled: isMaster && !!accountCompanyId, cacheTime: 0, retry: false },
  );
  const medicalStatus = medicalPrivacy.data.eligibleUsers?.find(user => user.userId === query.data?.userId)?.medicalRegistrationStatus;
  const emailMatch = professionalEmail?.trim()
    ? users.data?.find(
        (u) =>
          u.email?.trim().toLowerCase() ===
          professionalEmail.trim().toLowerCase(),
      )
    : undefined;
  const nameTokens = (value?: string) =>
    value
      ?.normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .split(/\s+/)
      .filter((x) => x.length > 2 && !['dos', 'das'].includes(x)) ?? [];
  const professionalTokens = nameTokens(professionalName);
  const nameCandidates =
    professionalTokens.length >= 3
      ? (users.data?.filter((u) => {
          const tokens = nameTokens(u.name);
          return (
            tokens.length >= 3 &&
            tokens.every((t) => professionalTokens.includes(t))
          );
        }) ?? [])
      : [];
  const nameMatch = nameCandidates.length === 1 ? nameCandidates[0] : undefined;
  const accountId =
    selected ||
    String(query.data?.userId ?? emailMatch?.id ?? nameMatch?.id ?? '');
  const account = users.data?.find((u) => String(u.id) === accountId);
  if (!professionalId)
    return (
      <Box>
        {children}
        <Alert severity="info">
          Salve o cadastro profissional para vincular um usuário e anexar
          documentos.
        </Alert>
      </Box>
    );
  const act = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await work();
      await query.refetch();
    } catch (e: any) {
      setError(
        e.response?.data?.message ??
          'Não foi possível concluir a operação. Confira seu acesso.',
      );
    } finally {
      setBusy(false);
    }
  };
  if (query.isError)
    return (
      <Box>
        {children}
        <Alert severity="info">
          Documentos restritos ao profissional e à administração autorizada.
        </Alert>
      </Box>
    );
  return (
    <Box sx={{ my: 8, color: 'text.primary' }}>
      <SAccordion
        defaultExpanded={false}
        expandIcon={<ArrowRightIcon fontSize="small" />}
        title={
          <Typography
            component="h2"
            variant="subtitle1"
            fontWeight={600}
            color="text.primary"
          >
            Vínculo entre usuário do sistema e cadastro profissional
          </Typography>
        }
        subtitle={
          <Typography variant="body2" color="text.secondary">
            Conta de acesso, CRM e documentos opcionais
          </Typography>
        }
        accordionProps={{
          sx: {
            boxShadow: 'none',
            border: 0,
            backgroundColor: 'transparent',
            '&::before': { display: 'none' },
            '&.Mui-expanded': { m: 0 },
            '& > .MuiAccordionSummary-root': {
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '999px',
              px: 6,
              minHeight: 64,
              '&.Mui-expanded': {
                minHeight: 64,
                backgroundColor: 'action.hover',
              },
            },
            '& > .MuiAccordionSummary-root > .MuiAccordionSummary-expandIconWrapper':
              {
                order: -1,
                mr: 4,
                color: 'text.primary',
                transform: 'rotate(0deg)',
                '&.Mui-expanded': { transform: 'rotate(90deg)' },
              },
            '& .MuiAccordionSummary-content, & .MuiAccordionSummary-content.Mui-expanded':
              { my: 4, minWidth: 0 },
          },
        }}
      >
        <Box sx={{ p: { xs: 6, sm: 8 } }}>
          <Typography variant="body2" color="text.secondary" sx={{ my: 4 }}>
            O cadastro profissional reúne os dados técnicos, os conselhos e o
            CRM usados na documentação da empresa. A conta de usuário é usada
            para entrar no sistema. São registros distintos: ter o mesmo nome ou
            e-mail não confirma o vínculo automaticamente.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Selecione abaixo a conta de usuário deste mesmo profissional e
            clique em “Confirmar vínculo da conta”. Essa confirmação associa os
            dois registros e permite reconhecer o CRM na conta de acesso. CPF e
            anexos não são obrigatórios.
          </Typography>
          {isMaster && (
            <Box sx={{ my: 4 }}>
              <Typography variant="body2" color="text.primary">
                Cadastro profissional:{' '}
                {professionalName || 'Nome não informado'} —{' '}
                {professionalEmail || 'E-mail não informado'}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 6,
                  my: 6,
                }}
              >
                <TextField
                  select
                  size="small"
                  label="Usuário do sistema correspondente a este profissional"
                  value={accountId}
                  onChange={(e) => setSelected(e.target.value)}
                  disabled={!!query.data?.userId}
                  sx={{
                    width: '100%',
                    '& .MuiFormHelperText-root': { color: 'text.secondary' },
                    '& .MuiSelect-select': {
                      whiteSpace: 'normal',
                      overflowWrap: 'anywhere',
                    },
                  }}
                  helperText="Selecione a conta da mesma pessoa na empresa atual. O e-mail pode ser diferente do cadastro profissional."
                >
                  <MenuItem value="">
                    Selecione a conta do próprio profissional
                  </MenuItem>
                  {users.data?.map((u) => (
                    <MenuItem key={u.id} value={String(u.id)}>
                      {u.name} — {u.email}
                    </MenuItem>
                  ))}
                  {query.data?.userId && !account && (
                    <MenuItem value={String(query.data.userId)}>
                      Conta associada #{query.data.userId}
                    </MenuItem>
                  )}
                </TextField>
                <Button
                  variant="contained"
                  type="button"
                  sx={{ borderRadius: '999px', px: 8, py: 4 }}
                  disabled={
                    busy ||
                    query.isLoading ||
                    !accountId ||
                    !!query.data?.userId
                  }
                  onClick={() =>
                    void act(() =>
                      api
                        .post(`${base}/link-user`, {
                          userId: Number(accountId),
                          accountCompanyId,
                        })
                        .then(async () => {
                          await Promise.all([
                            queryClient.invalidateQueries([
                              QueryEnum.FRPS_PRIVACY,
                            ]),
                            queryClient.invalidateQueries([
                              QueryEnum.PROFESSIONALS,
                            ]),
                          ]);
                        }),
                    )
                  }
                >
                  {query.data?.userId
                    ? 'Conta vinculada'
                    : busy
                      ? 'Vinculando…'
                      : 'Confirmar vínculo da conta'}
                </Button>
              </Box>
              {account && (
                <Alert severity={query.data?.userId ? 'success' : 'info'}>
                  {query.data?.userId
                    ? 'Conta já associada'
                    : 'Conta selecionada para conferência'}
                  : {account.name} — {account.email}.{' '}
                  {query.data?.userId
                    ? 'O vínculo da conta está salvo. Isso, por si só, não confirma que o cadastro médico está apto para respostas individuais.'
                    : 'Confira se é a mesma pessoa e clique em “Confirmar vínculo da conta” acima. Essa ação salva a associação imediatamente; a autorização às respostas é definida separadamente na privacidade da empresa.'}
                </Alert>
              )}
              {query.data?.userId && (
                <Alert severity={medicalStatus?.eligible ? 'success' : 'warning'} sx={{ mt: 4 }}>
                  {medicalPrivacy.isFetching ? 'Consultando aptidão do cadastro médico salvo…'
                    : medicalStatus?.eligible
                      ? 'Cadastro médico apto: ativo, profissão Médico e CRM/UF válidos. O acesso às respostas ainda depende de autorização na privacidade da empresa.'
                      : medicalStatus
                        ? `Cadastro médico não apto. ${medicalStatus.issues.map(issue => medicalRegistrationIssueLabels[issue] || 'Revise o cadastro médico.').join(' ')} Salve as correções e consulte novamente na privacidade.`
                        : 'Aptidão médica ainda não confirmada. Consulte o vínculo na privacidade da empresa; a associação da conta não valida o CRM.'}
                </Alert>
              )}
              {!users.isLoading && !accountId && (
                <Typography variant="body2" color="text.secondary">
                  Não foi encontrada uma conta com o mesmo e-mail. Confira nome
                  e e-mail e selecione a conta do próprio médico.
                </Typography>
              )}
            </Box>
          )}
          {children}
          <Box
            sx={{
              mt: 8,
              pt: 6,
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography
              component="h3"
              variant="body1"
              fontWeight={600}
              color="text.primary"
              sx={{ mb: 2 }}
            >
              Documentos opcionais
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Currículo e documentos de formação em PDF, até 10 MB. Acesso
              privado. Anexar documentos não vincula a conta nem é requisito
              para a permissão.
            </Typography>
            <Button
              variant="outlined"
              component="label"
              disabled={busy || query.isLoading}
              sx={{ my: 4 }}
            >
              Anexar documento PDF
              <input
                type="file"
                hidden
                accept="application/pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  if (file.size > 10 * 1024 * 1024) {
                    setError('O limite é 10 MB.');
                    return;
                  }
                  void act(async () => {
                    const body = new FormData();
                    body.append('file', file);
                    await api.post(`${base}/documents`, body);
                  });
                }}
              />
            </Button>
            {query.data?.documents.map((d) => (
              <Box key={d.id} sx={{ my: 3 }}>
                <Button
                  disabled={busy}
                  onClick={() =>
                    void act(async () => {
                      const response = await api.get(
                        `${base}/documents/${d.id}`,
                      );
                      window.open(
                        response.data.url,
                        '_blank',
                        'noopener,noreferrer',
                      );
                    })
                  }
                >
                  Consultar {d.name}
                </Button>
                <Typography variant="caption" color="text.secondary">
                  Anexado em{' '}
                  {new Date(d.created_at).toLocaleDateString('pt-BR')}
                </Typography>
              </Box>
            ))}
            {!query.isLoading && !query.data?.documents.length && (
              <Typography variant="body2" color="text.secondary">
                Nenhum documento anexado.
              </Typography>
            )}
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
        </Box>
      </SAccordion>
    </Box>
  );
}
