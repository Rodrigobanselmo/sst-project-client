import { PsychosocialPrivacyPolicyButton } from '@v2/features/frps-authorization/PsychosocialPrivacyPolicy';
import { ExternalPrivacyAuthorization } from '@v2/features/frps-authorization/ExternalPrivacyAuthorization';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SModalButtons } from 'components/molecules/SModal/components/SModalButtons';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { STSwitch } from 'components/atoms/SSwitch/styles';
import React, { useImperativeHandle, useMemo, useRef, useState } from 'react';

import {
  Alert,
  Box,
  Checkbox,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import { useAccess } from 'core/hooks/useAccess';
import {
  medicalRegistrationIssueLabels,
  FrpsRiskAnalysisAiMinParticipants,
  FrpsParticipantGrant,
} from 'core/interfaces/api/IFrpsPrivacySettings';
import { useMutUpdateFrpsPrivacySettings } from 'core/services/hooks/mutations/company/useMutUpdateFrpsPrivacySettings/useMutUpdateFrpsPrivacySettings';
import { useQueryFrpsPrivacySettings } from 'core/services/hooks/queries/useQueryFrpsPrivacySettings/useQueryFrpsPrivacySettings';
import { canManageFrpsRiskAnalysisPrivacy } from 'core/utils/auth/frps-privacy-auth';
import { requiresFrpsRiskAnalysisPrivacyConfirmation } from 'core/utils/auth/frps-privacy-confirmation';
import { selectUserRoles } from 'store/reducers/user/userSlice';
import { useAppSelector } from 'core/hooks/useAppSelector';

export type SaveFrpsPrivacy = (onSaved: () => void) => void;

type Props = {
  saveRef?: React.Ref<SaveFrpsPrivacy>;
  companyId?: string;
  /**
   * Mantém o estado do modal alinhado após "Salvar privacidade",
   * evitando que o "Salvar" geral reenvie frpsPrivacy stale.
   */
  onPrivacySaved?: (
    riskAnalysisAiMinParticipants: FrpsRiskAnalysisAiMinParticipants,
  ) => void;
};

const AI_OPTIONS: FrpsRiskAnalysisAiMinParticipants[] = [1, 2, 3];

function formatMinimumParticipants(minimum: number) {
  return `Mínimo ${minimum} participante${minimum === 1 ? '' : 's'}`;
}

function buildReduceConfirmMessage(next: FrpsRiskAnalysisAiMinParticipants) {
  return [
    `Você está definindo o mínimo da Análise de Riscos com IA para ${next} participante(s).`,
    'Grupos menores aumentam o risco de identificação indireta dos respondentes.',
    'A empresa assume a decisão de reduzir o mínimo e deve manter o controle de acesso e o sigilo dos dados sensíveis. A confirmação não afasta as obrigações de proteção dos dados nem autoriza a divulgação de respostas individuais.',
    'Esta alteração afeta somente fatores de risco. Ao definir o mínimo de 1, resultados de setores com um único empregado e uma resposta válida também serão liberados, podendo ser atribuídos a essa pessoa. As proteções de perguntas, gráficos e indicadores permanecem inalteradas.',
  ].join('\n\n');
}

export function FrpsPrivacySettingsBlock({
  companyId,
  onPrivacySaved,
  saveRef,
}: Props) {
  const roles = useAppSelector(selectUserRoles);
  const { isMaster } = useAccess();
  // Apresentação antecipada (antes/sem resposta da API). Fonte de verdade = data.canEdit.
  const canEditHint = isMaster || canManageFrpsRiskAnalysisPrivacy(roles ?? []);

  const { data, isLoading, isFetched, isFetching, isError, refetch } =
    useQueryFrpsPrivacySettings(companyId);
  const mutation = useMutUpdateFrpsPrivacySettings();
  const [aiLevelsDraft, setAiLevelsDraft] = useState<number[] | null>(null);
  const aiLevels = aiLevelsDraft ?? data.aiGenerationAdditionalLevels ?? [];
  const aiLevelsChanged =
    isMaster &&
    aiLevelsDraft !== null &&
    JSON.stringify([...aiLevels].sort()) !==
      JSON.stringify([...(data.aiGenerationAdditionalLevels ?? [])].sort());
  const [medicalChecks, setMedicalChecks] = useState<
    Record<
      number,
      {
        status: 'loading' | 'found' | 'missing' | 'error';
      }
    >
  >({});

  const checkMedicalRegistration = async (userId: number) => {
    setMedicalChecks((current) => ({
      ...current,
      [userId]: { status: 'loading' },
    }));
    try {
      const result = await refetch();
      if (result.isError || !result.data)
        throw new Error('Consulta indisponível');
      const found = result.data.eligibleUsers?.find(
        (user) => user.userId === userId,
      );
      setMedicalChecks((current) => ({
        ...current,
        [userId]: { status: found?.medicalRegistration ? 'found' : 'missing' },
      }));
    } catch {
      setMedicalChecks((current) => ({
        ...current,
        [userId]: { status: 'error' },
      }));
    }
  };

  const serverValue = data.riskAnalysisAiMinParticipants;
  const canEdit = isFetched ? Boolean(data.canEdit) : canEditHint;

  const [draft, setDraft] = useState<FrpsRiskAnalysisAiMinParticipants | null>(
    null,
  );
  const [emailAuthorization, setEmailAuthorization] = useState(true);
  const [emailRequest, setEmailRequest] = useState<{
    minimum: number;
    sequence: number;
  } | null>(null);
  const [emailFlowNotice, setEmailFlowNotice] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingValue, setPendingValue] =
    useState<FrpsRiskAnalysisAiMinParticipants | null>(null);

  const [partialResultsDraft, setPartialResultsDraft] = useState<
    boolean | null
  >(null);
  const serverPartialResults = data.allowPartialResults === true;
  const partialResults = partialResultsDraft ?? serverPartialResults;
  const partialResultsChanged = partialResults !== serverPartialResults;

  const [restrictedDraft, setRestrictedDraft] = useState<boolean | null>(null);
  const [grantsDraft, setGrantsDraft] = useState<FrpsParticipantGrant[] | null>(
    null,
  );
  const restricted =
    restrictedDraft ?? data.restrictParticipantIdentity === true;
  const grants = grantsDraft ?? data.participantGrants ?? [];
  const policyChanged =
    restricted !== (data.restrictParticipantIdentity === true) ||
    JSON.stringify(grants) !== JSON.stringify(data.participantGrants ?? []);
  const newIndividualAccess = grants.some(
    (g) =>
      g.level === 'ANSWERS' &&
      !(data.participantGrants ?? []).some(
        (old) => old.userId === g.userId && old.level === 'ANSWERS',
      ),
  );
  const setGrant = (
    userId: number,
    level: FrpsParticipantGrant['level'] | null,
  ) => {
    setGrantsDraft(
      [
        ...grants.filter((g) => g.userId !== userId),
        ...(level ? [{ userId, level }] : []),
      ].sort((a, b) => a.userId - b.userId),
    );
  };

  const current = draft ?? serverValue;

  const dirty = useMemo(
    () => draft != null && draft !== serverValue,
    [draft, serverValue],
  );

  const handleSelect = (next: FrpsRiskAnalysisAiMinParticipants) => {
    if (!canEdit) return;
    setDraft(next);
    setEmailAuthorization(true);
    setEmailFlowNotice('');
  };

  const pendingOnSaved = useRef<(() => void) | undefined>(undefined);

  const closeConfirmation = () => {
    pendingOnSaved.current = undefined;
    setConfirmOpen(false);
    setPendingValue(null);
  };

  const requestSave = (onSaved?: () => void) => {
    if (mutation.isLoading) return;
    if (
      !dirty &&
      !partialResultsChanged &&
      !policyChanged &&
      !aiLevelsChanged
    ) {
      onSaved?.();
      return;
    }
    if (!canEdit) return;
    const next = draft ?? serverValue;
    if (dirty && next < serverValue && emailAuthorization) {
      if (partialResultsChanged || policyChanged || aiLevelsChanged) {
        setEmailFlowNotice(
          'Salve separadamente as outras alterações de privacidade antes de solicitar a redução por e-mail. Nenhuma alteração foi aplicada.',
        );
        return;
      }
      setEmailRequest({ minimum: next, sequence: Date.now() });
      return;
    }
    if (
      newIndividualAccess ||
      requiresFrpsRiskAnalysisPrivacyConfirmation({
        current: serverValue,
        next,
      })
    ) {
      pendingOnSaved.current = onSaved;
      setPendingValue(next);
      setConfirmOpen(true);
      return;
    }
    persist(next, onSaved);
  };

  const persist = (
    next: FrpsRiskAnalysisAiMinParticipants,
    onSaved?: () => void,
  ) => {
    mutation.mutate(
      {
        companyId,
        ...(aiLevelsChanged && { aiGenerationAdditionalLevels: aiLevels }),
        ...(policyChanged && {
          restrictParticipantIdentity: restricted,
          participantGrants: grants,
          confirmIndividualAccess: newIndividualAccess,
        }),
        ...(dirty && {
          riskAnalysisAiMinParticipants: next,
          confirmRiskMinimumReduction: next < serverValue,
        }),
        ...(partialResultsChanged && { allowPartialResults: partialResults }),
      },
      {
        onSuccess: (result) => {
          if (!result) return;
          if (dirty) onPrivacySaved?.(next);
          setAiLevelsDraft(null);
          setRestrictedDraft(null);
          setGrantsDraft(null);
          setPartialResultsDraft(null);
          setDraft(null);
          closeConfirmation();
          onSaved?.();
        },
      },
    );
  };

  useImperativeHandle(saveRef, () => requestSave);

  if (isLoading && !data) {
    return null;
  }

  return (
    <Box>
      <Box sx={{ mb: 8 }}>
        <PsychosocialPrivacyPolicyButton />
      </Box>
      <Box
        sx={{
          mb: 8,
          p: 6,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '20px',
        }}
      >
        <Typography color="text.primary" fontWeight={400}>
          Faixas liberadas para geração de FRPS com IA
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ my: 3 }}>
          Alto e Muito alto estão sempre liberados. As faixas adicionais valem
          em todos os formulários desta empresa. Se ela é uma consultoria, seus
          usuários autorizados também podem utilizá-las nos clientes com vínculo
          ativo, respeitando suas permissões de acesso e de IA.
        </Typography>
        {isError && (
          <Alert severity="error">
            Não foi possível carregar as liberações de IA.
          </Alert>
        )}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 3,
            '& .MuiFormControlLabel-label': { color: 'text.primary' },
          }}
        >
          {[
            { level: 5, label: 'Muito alto' },
            { level: 4, label: 'Alto' },
            { level: 3, label: 'Moderado' },
            { level: 2, label: 'Baixo' },
            { level: 1, label: 'Muito baixo' },
          ].map(({ level, label }) => (
            <FormControlLabel
              key={level}
              label={label}
              control={
                <Checkbox
                  icon={<RadioButtonUncheckedIcon />}
                  checkedIcon={<CheckCircleIcon />}
                  checked={level >= 4 || aiLevels.includes(level)}
                  disabled={
                    level >= 4 ||
                    !isMaster ||
                    !isFetched ||
                    isFetching ||
                    isError ||
                    mutation.isLoading
                  }
                  onChange={(_, checked) =>
                    setAiLevelsDraft(
                      checked
                        ? [...aiLevels, level]
                        : aiLevels.filter((value) => value !== level),
                    )
                  }
                />
              }
            />
          ))}
        </Box>
        {!isMaster && (
          <Typography variant="caption" color="text.secondary">
            Somente o MASTER do sistema pode alterar as liberações de IA.
          </Typography>
        )}
        {data.aiGenerationInheritedSources?.map((source) => (
          <Typography
            key={source.companyId}
            variant="body2"
            color="text.primary"
            sx={{ mt: 3 }}
          >
            {source.levels
              .map(
                (level) =>
                  ({ 1: 'Muito baixo', 2: 'Baixo', 3: 'Moderado' })[level],
              )
              .join(', ')}
            : autorização da consultoria {source.name}, exclusiva dos usuários
            autorizados dela. Não altera as liberações próprias deste cliente.
          </Typography>
        ))}
      </Box>
      <Typography color="text.secondary" variant="body2" mb={6}>
        Critérios por resultado e proteção da identidade. Empregados no grupo e
        respondentes são contagens diferentes. Perguntas, gráficos e indicadores
        mantêm a proteção de grupos com um único empregado. Nos fatores de
        risco, o mínimo autorizado de 1 permite resultados nesses grupos, com
        ciência e responsabilidade da empresa.
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
          gap: 6,
        }}
      >
        {[
          'Perguntas — alternativas',
          'Indicadores — dimensões e escalas',
          'Fatores de risco',
        ].map((title) => (
          <Typography
            key={title}
            fontWeight={600}
            color="text.primary"
            sx={{ display: { xs: 'none', md: 'block' } }}
          >
            {title}
          </Typography>
        ))}
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            p: 6,
          }}
        >
          <Typography fontWeight={600} color="text.primary">
            Perguntas · identidade visível
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Mínimo de 3 respondentes válidos por pergunta. Oculta unanimidade e
            comparações que reconstruam grupos protegidos.
          </Typography>
        </Box>
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            p: 6,
          }}
        >
          <Typography fontWeight={600} color="text.primary">
            Indicadores · identidade visível
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Mínimo de 3 respondentes válidos. Setores com um empregado ficam
            protegidos.
          </Typography>
        </Box>
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            p: 6,
          }}
        >
          <Typography fontWeight={600} color="text.primary" mb={4}>
            Fatores de risco · identidade visível
          </Typography>
          <FormControl
            fullWidth
            size="small"
            disabled={!canEdit || mutation.isLoading}
          >
            <InputLabel id="frps-ai-min-label">
              Mínimo de respondentes
            </InputLabel>
            <Select
              labelId="frps-ai-min-label"
              label="Mínimo de respondentes"
              value={current}
              onChange={(e) =>
                handleSelect(
                  Number(e.target.value) as FrpsRiskAnalysisAiMinParticipants,
                )
              }
            >
              {AI_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option} respondente(s)
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {dirty && current < serverValue && (
            <Box sx={{ mt: 6 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    icon={<RadioButtonUncheckedIcon />}
                    checkedIcon={<CheckCircleIcon />}
                    checked={emailAuthorization}
                    onChange={(_, checked) => setEmailAuthorization(checked)}
                  />
                }
                label={
                  <Typography color="text.main">
                    Solicitar autorização por e-mail
                  </Typography>
                }
              />
              <Typography variant="body2" color="text.secondary">
                {emailAuthorization
                  ? `O mínimo vigente permanece ${serverValue}. Selecione o contato na próxima etapa; a redução só será aplicada após a confirmação por e-mail e o aceite.`
                  : 'A redução será confirmada diretamente pelo Administrador Máximo / MASTER e ficará registrada.'}
              </Typography>
            </Box>
          )}
          <Typography variant="caption" color="text.secondary">
            Padrão: 3. A redução pode ser autorizada pelo cliente por link e
            confirmação de e-mail, ou pelo Administrador Máximo / MASTER. A
            autorização fica registrada. O mínimo de 1 também permite resultado
            de fator de risco em setor com um único empregado; a empresa assume
            o risco de atribuição do resultado a essa pessoa.
          </Typography>
        </Box>
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            p: 6,
          }}
        >
          <Typography fontWeight={600} color="text.primary">
            Perguntas · identidade protegida
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Pelo menos 2 empregados no grupo e 2 respondentes válidos com
            respostas diferentes. Oculta resposta única, unanimidade e
            comparações que reconstruam um resultado protegido.
          </Typography>
        </Box>
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            p: 6,
          }}
        >
          <Typography fontWeight={600} color="text.primary">
            Indicadores · identidade protegida
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Pelo menos 2 empregados no grupo e 1 respondente válido. Não exige
            mínimo de 3 respostas.
          </Typography>
        </Box>
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 3,
            p: 6,
          }}
        >
          <Typography fontWeight={600} color="text.primary">
            Fatores de risco · identidade protegida
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Com identidade protegida, é necessária ao menos uma resposta válida
            e pelo menos 2 empregados no grupo. Exceção: se a empresa autorizar
            o mínimo de 1 para fatores de risco, um grupo com um único empregado
            também poderá ter seu resultado exibido.
          </Typography>
          <Typography variant="caption" color="text.secondary">
            A exceção para um único empregado vale somente com o mínimo de 1
            expressamente autorizado. População não verificável permanece
            protegida. Isso não libera respostas individuais nem altera as
            permissões de acesso à identidade dos participantes.
          </Typography>
        </Box>
      </Box>
      <Typography variant="body2" color="text.secondary" mt={5}>
        Identidade protegida: não coletada ou restrita exclusivamente a usuários
        autorizados com cadastro médico ativo e CRM/UF. Cadastros sem população
        verificável não recebem a flexibilização. Agrupe setores pequenos com
        similaridade organizacional e reavalie o grupo resultante.
      </Typography>
      <SFlex gap={5} flexWrap="wrap" align="flex-start" mt={5}>
        {canEdit && (
          <SActionButton
            disabled={
              (!dirty &&
                !partialResultsChanged &&
                !policyChanged &&
                !aiLevelsChanged) ||
              mutation.isLoading
            }
            onClick={() => requestSave()}
          >
            {dirty && current < serverValue && emailAuthorization
              ? 'Solicitar autorização por e-mail'
              : 'Salvar privacidade'}
          </SActionButton>
        )}
      </SFlex>

      {emailFlowNotice && (
        <Alert severity="info" sx={{ mt: 6 }}>
          {emailFlowNotice}
        </Alert>
      )}
      {companyId && (
        <ExternalPrivacyAuthorization
          companyId={companyId}
          request={emailRequest}
          serverMinimum={serverValue}
          onRequested={() => {
            setDraft(null);
            setEmailRequest(null);
            setEmailFlowNotice(
              'Convite enviado. O mínimo vigente permanece inalterado até o aceite do destinatário.',
            );
          }}
          onApplied={() => {
            void refetch();
          }}
        />
      )}

      <Box mt={3}>
        <FormControlLabel
          control={
            <STSwitch
              checked={partialResults}
              onChange={(_, checked) => setPartialResultsDraft(checked)}
              disabled={!canEdit || isLoading || mutation.isLoading}
            />
          }
          label="Exibir Gráficos e Indicadores antes da conclusão"
          sx={{
            '& .MuiFormControlLabel-label:not(.Mui-disabled)': {
              color: 'text.primary',
            },
          }}
        />
        <Typography display="block" variant="caption" color="text.secondary">
          Campanhas concluídas seguem os critérios acima. A exibição antecipada
          não dispensa os bloqueios de privacidade nem os requisitos técnicos de
          cálculo.
        </Typography>
      </Box>

      <Box
        mt={8}
        sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 6 }}
      >
        <FormControlLabel
          control={
            <STSwitch
              checked={restricted}
              disabled={!canEdit || mutation.isLoading}
              onChange={(_, checked) => {
                setRestrictedDraft(checked);
                if (!checked) setGrantsDraft([]);
              }}
            />
          }
          label="Restringir a identificação dos participantes a usuários autorizados"
          sx={{
            '& .MuiFormControlLabel-label, & .MuiFormControlLabel-label.Mui-disabled':
              { color: 'text.primary' },
          }}
        />
        <Typography variant="body2" color="text.secondary">
          Desativado: mantém a identificação disponível conforme as permissões
          atuais. Ativado: somente os usuários selecionados abaixo veem quem
          respondeu. As regras dos resultados agregados permanecem.
        </Typography>
        {restricted && (
          <Box mt={6}>
            <Typography fontWeight={600} color="text.primary" mb={4}>
              Usuários autorizados nesta empresa
            </Typography>
            {(data.eligibleUsers ?? []).map((user) => {
              const grant = grants.find((g) => g.userId === user.userId);
              return (
                <Box
                  key={user.userId}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 6,
                    py: 4,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <FormControlLabel
                    sx={{ flex: '1 1 240px' }}
                    control={
                      <Checkbox
                        icon={<RadioButtonUncheckedIcon />}
                        checkedIcon={<CheckCircleIcon />}
                        disabled={!canEdit || mutation.isLoading}
                        checked={!!grant}
                        onChange={(_, checked) =>
                          setGrant(user.userId, checked ? 'IDENTITY' : null)
                        }
                      />
                    }
                    label={
                      <Box>
                        <Typography color="text.primary">
                          {user.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {user.email}
                        </Typography>
                      </Box>
                    }
                  />
                  {grant && (
                    <FormControl
                      size="small"
                      sx={{ minWidth: 260, flex: '1 1 300px' }}
                      disabled={!canEdit || mutation.isLoading}
                    >
                      <InputLabel id={`frps-grant-${user.userId}`}>
                        Nível de acesso
                      </InputLabel>
                      <Select
                        labelId={`frps-grant-${user.userId}`}
                        label="Nível de acesso"
                        value={grant.level}
                        onChange={(e) =>
                          setGrant(
                            user.userId,
                            e.target.value as FrpsParticipantGrant['level'],
                          )
                        }
                      >
                        <MenuItem value="IDENTITY">
                          Identificação e participação
                        </MenuItem>
                        <MenuItem
                          value="ANSWERS"
                          disabled={!user.medicalRegistration}
                        >
                          Acesso completo às respostas individuais
                        </MenuItem>
                      </Select>
                    </FormControl>
                  )}
                  {grant && !user.medicalRegistration && (
                    <Box sx={{ flexBasis: '100%' }}>
                      <Typography variant="caption" color="warning.main">
                        {user.medicalRegistrationStatus?.accountLinked
                          ? 'Conta vinculada; cadastro médico ainda não apto para acesso completo.'
                          : 'Conta sem vínculo médico apto para acesso completo.'}{' '}
                        CPF e anexo não são exigidos.
                      </Typography>
                      <Typography
                        display="block"
                        variant="caption"
                        color="text.secondary"
                      >
                        A consulta apenas verifica o cadastro salvo. Ela não
                        cria vínculos, não altera permissões e não libera o
                        acesso completo automaticamente.
                      </Typography>
                      {user.medicalRegistrationStatus?.issues.map((issue) => (
                        <Typography
                          key={issue}
                          display="block"
                          variant="caption"
                          color="warning.main"
                        >
                          {medicalRegistrationIssueLabels[issue] ||
                            'Revise o cadastro médico.'}
                        </Typography>
                      ))}
                      {isMaster && companyId && (
                        <Box mt={2}>
                          <SActionButton
                            disabled={isFetching}
                            onClick={() =>
                              void checkMedicalRegistration(user.userId)
                            }
                            size="small"
                          >
                            {medicalChecks[user.userId]?.status === 'loading'
                              ? 'Consultando vínculo médico…'
                              : 'Consultar vínculo médico novamente'}
                          </SActionButton>
                        </Box>
                      )}
                    </Box>
                  )}
                  {grant && medicalChecks[user.userId] && (
                    <Alert
                      role="status"
                      aria-live="polite"
                      severity={
                        medicalChecks[user.userId].status === 'found'
                          ? 'success'
                          : medicalChecks[user.userId].status === 'error'
                            ? 'error'
                            : 'info'
                      }
                      sx={{ flexBasis: '100%', borderRadius: '16px' }}
                    >
                      {medicalChecks[user.userId].status === 'loading' &&
                        'Consultando o vínculo médico salvo…'}
                      {medicalChecks[user.userId].status === 'found' &&
                        'Vínculo médico encontrado: cadastro ativo com CRM e UF. Agora você pode selecionar “Acesso completo às respostas individuais” e salvar a privacidade.'}
                      {medicalChecks[user.userId].status === 'missing' &&
                        (user.medicalRegistrationStatus
                          ? `Cadastro médico não apto. ${user.medicalRegistrationStatus.issues.map((issue) => medicalRegistrationIssueLabels[issue] || 'Revise o cadastro médico.').join(' ')}`
                          : 'Não foi encontrado um vínculo médico apto. Confira cadastro ativo, profissão Médico, CRM/UF e conta vinculada. Os detalhes da pendência não estão disponíveis nesta consulta.')}
                      {medicalChecks[user.userId].status === 'error' &&
                        'Não foi possível consultar o vínculo médico. Tente novamente. Nenhuma permissão foi alterada.'}
                    </Alert>
                  )}
                  {grant &&
                    !user.medicalRegistration &&
                    isMaster &&
                    companyId && (
                      <Box sx={{ flexBasis: '100%' }}>
                        <SActionButton
                          onClick={() =>
                            window.open(
                              `/dashboard/empresas/${encodeURIComponent(companyId)}/profissionais/todos`,
                              '_blank',
                              'noopener,noreferrer',
                            )
                          }
                          size="small"
                        >
                          Abrir cadastros profissionais para vincular
                        </SActionButton>
                        <Typography
                          display="block"
                          variant="caption"
                          color="text.secondary"
                        >
                          Abra o cadastro do médico e, em “Conta de acesso deste
                          profissional e documentos”, selecione a conta de{' '}
                          {user.name} e confirme que ela pertence ao
                          profissional. Depois, volte a esta tela e selecione o
                          acesso completo.
                        </Typography>
                      </Box>
                    )}
                  {grant && user.medicalRegistration && (
                    <Typography variant="caption" color="text.secondary">
                      CRM-{user.medicalRegistration.councilUF}{' '}
                      {user.medicalRegistration.councilId} · informado no
                      cadastro
                    </Typography>
                  )}
                </Box>
              );
            })}
            <Typography variant="body2" color="text.secondary" mt={4}>
              Identificação e participação permite ver quem respondeu. Acesso
              completo também permite consultar todas as respostas identificadas
              de cada empregado, desde que haja cadastro de médico ativo com CRM
              e UF vinculado à conta. O registro é informado no cadastro, sem
              verificação automática no conselho. Sem usuários selecionados,
              ninguém terá acesso nominal.
            </Typography>
          </Box>
        )}
      </Box>

      {!canEdit && (
        <Typography mt={2} variant="caption" color="text.secondary">
          Somente Administrador Máximo da empresa ou MASTER do sistema podem
          alterar estas configurações.
        </Typography>
      )}

      <Dialog
        open={confirmOpen}
        onClose={closeConfirmation}
        fullWidth
        maxWidth="sm"
        aria-labelledby="frps-privacy-confirm-title"
        aria-describedby="frps-privacy-confirm-description"
        PaperProps={{
          sx: {
            borderRadius: '24px',
            bgcolor: 'background.paper',
            color: 'text.primary',
            border: '1px solid',
            borderColor: 'divider',
            m: 8,
            width: 'calc(100% - 32px)',
            '& .MuiButton-root': {
              borderRadius: '999px',
              textTransform: 'none',
              minHeight: 40,
              px: 8,
            },
          },
        }}
      >
        <DialogTitle
          id="frps-privacy-confirm-title"
          sx={{ color: 'text.primary', p: 8, pb: 6, fontWeight: 600 }}
        >
          Confirmar alteração de privacidade
        </DialogTitle>
        <DialogContent sx={{ px: 8, pb: 6 }}>
          <Typography
            id="frps-privacy-confirm-description"
            color="text.primary"
            whiteSpace="pre-line"
          >
            {newIndividualAccess
              ? `Você está liberando acesso a todas as respostas individuais identificadas dos empregados para: ${grants
                  .filter((g) => g.level === 'ANSWERS')
                  .map(
                    (g) =>
                      data.eligibleUsers?.find((u) => u.userId === g.userId)
                        ?.name ?? g.userId,
                  )
                  .join(
                    ', ',
                  )}. Essa autorização e seu responsável serão registrados.`
              : pendingValue != null
                ? buildReduceConfirmMessage(pendingValue)
                : ''}
          </Typography>
        </DialogContent>
        <SModalButtons
          sx={{ p: 8, pt: 4 }}
          buttons={[
            { text: 'Cancelar', onClick: closeConfirmation },
            {
              text: 'Confirmar e salvar',
              disabled: mutation.isLoading || pendingValue == null,
              onClick: () =>
                pendingValue != null &&
                persist(pendingValue, pendingOnSaved.current),
            },
          ]}
        />
      </Dialog>
    </Box>
  );
}
