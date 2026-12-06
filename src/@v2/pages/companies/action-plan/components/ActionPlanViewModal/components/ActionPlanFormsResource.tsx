import { useQueryClient } from '@tanstack/react-query';
import { QueryKeyActionPlanEnum } from '@v2/constants/enums/action-plan-query-key.enum';
import { ExecutionDisclosure } from './ExecutionDisclosure';
import {
  VerificationBuilderDialog,
  VerificationDefinition,
} from './VerificationBuilderDialog';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Button,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import {
  ChecklistReviewDialog,
  checklistControlsSx,
} from './ChecklistReviewDialog';
import { api } from 'core/services/apiClient';
type Scope = {
  workspaceId: string;
  riskDataId: string;
  recommendationId: string;
};
type Review = {
  id: string;
  createdAt: string;
  snapshot: {
    questionId: string;
    text: string;
    type: string;
    answer: string;
  }[];
};
export type VerificationTarget = {
  kind: 'CHANNEL' | 'FORM';
  id: string;
  name: string;
};
type FormLink = {
  verificationTargetKind?: string;
  verificationTargetId?: string;
  id: string;
  unavailable?: boolean;
  applicationId: string;
  name: string;
  status: string;
  format: string;
  internalChecklist: boolean;
  answered: number | null;
  resultsRestricted: boolean;
  reviews: Review[];
};
type Question = {
  id: string;
  text: string;
  type: string;
  required: boolean;
  section?: string;
  options: { id: string; text: string }[];
};
export function ActionPlanFormsResource({
  companyId,
  scope,
  picker = false,
  onLinked,
  refresh = 0,
  applicationId,
  standalone = false,
  verificationTarget,
}: {
  companyId: string;
  scope: Scope;
  picker?: boolean;
  onLinked?: () => void;
  refresh?: number;
  applicationId?: string;
  standalone?: boolean;
  verificationTarget?: VerificationTarget;
}) {
  const [creationOpen, setCreationOpen] = useState(false);
  const [builder, setBuilder] = useState<{
    initial?: VerificationDefinition;
    sourceFormId?: string;
  } | null>(null);
  const [canCreate, setCanCreate] = useState(false);
  const [reviewMeta, setReviewMeta] = useState({
    name: 'Verificação interna',
    instructions: '',
  });
  const { workspaceId, riskDataId, recommendationId } = scope;
  const [links, setLinks] = useState<FormLink[]>([]),
    [applications, setApplications] = useState<{ id: string; name: string }[]>(
      [],
    ),
    [models, setModels] = useState<{ id: string; name: string }[]>([]),
    [selected, setSelected] = useState(''),
    [model, setModel] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [reviewId, setReviewId] = useState(''),
    [questions, setQuestions] = useState<Question[]>([]),
    [draft, setDraft] = useState<Record<string, string>>({});
  const generation = useRef(0),
    submission = useRef('');
  const hasVerificationTarget = !!verificationTarget;
  const queryClient = useQueryClient();
  const url = `/v2/companies/${companyId}/action-plans/forms`;
  const load = useCallback(async () => {
    const request = ++generation.current;
    try {
      const r = await api.get<{ links: FormLink[] }>(url, {
        params: { workspaceId, riskDataId, recommendationId },
      });
      if (request !== generation.current) return;
      setLinks(r.data.links);
      setError('');
      if (picker || hasVerificationTarget) {
        const o = await api.get<{
          applications: { id: string; name: string }[];
          models: { id: string; name: string }[];
          canCreate: boolean;
        }>(`${url}/options`, {
          params: { workspaceId, riskDataId, recommendationId },
        });
        if (request === generation.current) {
          setApplications(o.data.applications);
          setModels(o.data.models);
          setCanCreate(o.data.canCreate);
        }
      }
    } catch {
      if (request === generation.current)
        setError(
          'Não foi possível carregar os formulários. É necessário acesso a Formulários e ao Plano de Ação.',
        );
    }
  }, [
    url,
    workspaceId,
    riskDataId,
    recommendationId,
    picker,
    hasVerificationTarget,
  ]);
  const cancel = useCallback(() => {
    generation.current++;
  }, []);
  useEffect(() => {
    setLinks([]);
    void load();
    return cancel;
  }, [load, cancel, refresh]);
  const mutate = async (kind: 'link' | 'create' | 'unlink', id: string) => {
    setBusy(true);
    setError('');
    try {
      if (kind === 'unlink')
        await api.delete(url, {
          params: {
            workspaceId,
            riskDataId,
            recommendationId,
            applicationId: id,
          },
        });
      else
        await api.post(kind === 'create' ? `${url}/create-checklist` : url, {
          workspaceId,
          riskDataId,
          recommendationId,
          ...(kind === 'create' ? { formId: id } : { applicationId: id }),
        });
      await queryClient.invalidateQueries({
        queryKey: [QueryKeyActionPlanEnum.ACTION_PLAN, companyId],
      });
      await queryClient.invalidateQueries({
        queryKey: [QueryKeyActionPlanEnum.ACTION_PLAN_COMMENT, companyId],
      });
      await load();
      onLinked?.();
    } catch {
      setError(
        'Não foi possível concluir. Confira o formulário, o estabelecimento e sua permissão.',
      );
    } finally {
      setBusy(false);
    }
  };
  const loadModelForCreation = async () => {
    setBusy(true);
    setError('');
    try {
      const result = await api.get<VerificationDefinition>(
        `${url}/verification-model`,
        {
          params: { workspaceId, riskDataId, recommendationId, formId: model },
        },
      );
      setBuilder({ initial: result.data, sourceFormId: model });
    } catch {
      setError(
        'Não foi possível carregar este modelo. Confira seu acesso de coordenador ou master.',
      );
    } finally {
      setBusy(false);
    }
  };
  const openReview = async (id: string) => {
    setBusy(true);
    try {
      const r = await api.get<{
        name: string;
        instructions: string;
        questions: Question[];
      }>(`${url}/checklist`, {
        params: {
          workspaceId,
          riskDataId,
          recommendationId,
          applicationId: id,
        },
      });
      setQuestions(r.data.questions);
      setReviewMeta({ name: r.data.name, instructions: r.data.instructions });
      setDraft({});
      submission.current = crypto.randomUUID();
      setReviewId(id);
      setError('');
    } catch {
      setError('Não foi possível abrir o checklist.');
    } finally {
      setBusy(false);
    }
  };
  const saveReview = async () => {
    setBusy(true);
    try {
      await api.post(`${url}/reviews`, {
        workspaceId,
        riskDataId,
        recommendationId,
        applicationId: reviewId,
        submissionId: submission.current,
        answers: questions.map((q) => ({
          questionId: q.id,
          ...(q.type === 'RADIO'
            ? { optionId: draft[q.id] }
            : { text: draft[q.id] ?? '' }),
        })),
      });
      setReviewId('');
      await load();
    } catch {
      setError(
        'Não foi possível registrar a revisão. Preencha todas as verificações e tente novamente.',
      );
    } finally {
      setBusy(false);
    }
  };
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        ...checklistControlsSx,
      }}
    >
      {error && (
        <Alert severity="error">
          {error}
          <Button onClick={() => void load()}>Atualizar</Button>
        </Alert>
      )}
      {picker ? (
        <>
          {!verificationTarget && (
            <>
              <Typography sx={{ fontWeight: 700 }}>
                Vincular formulário à execução
              </Typography>
              <Typography variant="body2">
                Escolha uma aplicação que ajude a executar esta recomendação. O
                recurso será apresentado como uma etapa de execução. As
                verificações internas são criadas depois, dentro da etapa
                correspondente.
              </Typography>
              <TextField
                select
                label="Formulário aplicado"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                size="small"
                fullWidth
              >
                {applications
                  .filter((a) => !links.some((l) => l.applicationId === a.id))
                  .map((a) => (
                    <MenuItem key={a.id} value={a.id}>
                      {a.name}
                    </MenuItem>
                  ))}
              </TextField>
              {!applications.some(
                (a) => !links.some((l) => l.applicationId === a.id),
              ) && (
                <Typography variant="body2">
                  Nenhuma outra aplicação disponível. Crie ou aplique um
                  formulário no módulo Formulários e atualize esta lista.
                </Typography>
              )}
              <Button
                disabled={busy || !selected}
                variant="outlined"
                onClick={() => void mutate('link', selected)}
              >
                Vincular formulário
              </Button>
            </>
          )}
          {verificationTarget && (
            <>
              <Typography variant="body2">
                Etapa: {verificationTarget.name}. Esta verificação acompanha a
                execução desta etapa. Você pode criar vários checklists; cada um
                mantém suas próprias revisões.
              </Typography>
              {canCreate && (
                <>
                  <Typography sx={{ fontWeight: 700, mt: '8px' }}>
                    Criar verificação interna desta etapa
                  </Typography>
                  <Typography variant="body2">
                    Use um modelo ou comece do zero para definir os pontos a
                    conferir nesta etapa. A verificação ficará associada a esta
                    etapa de execução. A criação não envia convites nem preenche
                    respostas.
                  </Typography>
                  <TextField
                    select
                    label="Modelo de checklist"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    size="small"
                    fullWidth
                  >
                    {models.map((m) => (
                      <MenuItem key={m.id} value={m.id}>
                        {m.name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    disabled={busy || !model}
                    variant="outlined"
                    onClick={() => void loadModelForCreation()}
                  >
                    Usar e personalizar modelo
                  </Button>
                  <Button disabled={busy} onClick={() => setBuilder({})}>
                    Começar do zero
                  </Button>
                  <Typography variant="body2">
                    Personalize título, orientações, pontos e alternativas. Cada
                    aplicação preserva sua própria versão e as revisões
                    anteriores.
                  </Typography>
                </>
              )}
              {!canCreate && (
                <Typography variant="body2">
                  A criação de verificações é feita pelo coordenador deste plano
                  ou usuário master.
                </Typography>
              )}
              <Button
                component="a"
                href={`/dashboard/empresas/${companyId}/formularios/modelos`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir biblioteca de modelos
              </Button>
            </>
          )}
        </>
      ) : (
        <>
          {verificationTarget && (
            <>
              <Typography variant="body2">
                Confira a implantação e o funcionamento desta etapa. Preencher o
                checklist registra evidências; a conclusão de eficácia permanece
                na avaliação da recomendação.
              </Typography>
              {canCreate && (
                <Button
                  variant="outlined"
                  onClick={() => setCreationOpen(true)}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  {links.some(
                    (l) =>
                      l.internalChecklist &&
                      l.verificationTargetKind === verificationTarget.kind &&
                      l.verificationTargetId === verificationTarget.id,
                  )
                    ? '+ Adicionar outra verificação'
                    : 'Criar verificação interna'}
                </Button>
              )}
              {!canCreate && (
                <Typography variant="body2">
                  O coordenador do plano ou master pode criar verificações desta
                  etapa.
                </Typography>
              )}
            </>
          )}
          {links
            .filter((link) =>
              applicationId
                ? link.applicationId === applicationId
                : verificationTarget
                  ? link.internalChecklist &&
                    link.verificationTargetKind === verificationTarget.kind &&
                    link.verificationTargetId === verificationTarget.id
                  : !link.internalChecklist || !link.verificationTargetId,
            )
            .map((link) => (
              <Box
                key={link.id}
                component={standalone ? 'div' : 'details'}
                open={standalone ? undefined : true}
                sx={{
                  ml: standalone ? 0 : { xs: '8px', sm: '16px' },
                  '& > summary': {
                    cursor: 'pointer',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    pb: '10px',
                    fontSize: link.internalChecklist ? '14px' : '16px',
                    fontWeight: 700,
                    lineHeight: 1.5,
                    overflowWrap: 'anywhere',
                    '&:focus-visible': {
                      outline: '2px solid',
                      outlineColor: 'primary.main',
                    },
                  },
                  '&[open] > summary': { mb: '12px' },
                  p: standalone ? { xs: '16px', sm: '24px' } : '8px 0',
                }}
              >
                {!standalone && (
                  <Box component="summary">
                    {link.name || 'Recurso indisponível'}
                  </Box>
                )}
                {link.unavailable ? (
                  <Typography>
                    Formulário vinculado indisponível. O vínculo foi preservado.
                  </Typography>
                ) : (
                  <>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {link.internalChecklist
                        ? 'Verificação da etapa · '
                        : 'Etapa de execução · Formulários · '}
                      {link.internalChecklist
                        ? 'Verificação interna do coordenador'
                        : link.format === 'CHECKLIST'
                          ? 'Checklist'
                          : 'Pesquisa'}
                    </Typography>
                    {standalone && (
                      <Typography sx={{ fontWeight: 700 }}>
                        {link.name}
                      </Typography>
                    )}
                    <Typography variant="body2">
                      {link.resultsRestricted
                        ? 'Resultados ainda indisponíveis para apresentação agregada.'
                        : `${link.internalChecklist ? 'Revisões registradas' : 'Respostas válidas'}: ${link.answered ?? 0}`}
                    </Typography>
                    <Typography variant="body2">
                      {link.internalChecklist
                        ? 'Preenchimento pelo coordenador ou responsável pelo acompanhamento. Registre as verificações realizadas e acompanhe o histórico aqui.'
                        : 'O acompanhamento refere-se à aplicação inteira. Respostas e participação não comprovam eficácia por si só.'}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        my: '8px',
                      }}
                    >
                      {link.internalChecklist && (
                        <Button
                          disabled={busy}
                          variant="outlined"
                          onClick={() => void openReview(link.applicationId)}
                        >
                          Preencher verificação interna
                        </Button>
                      )}
                      {(standalone || verificationTarget) && (
                        <Button
                          disabled={busy}
                          variant="outlined"
                          onClick={() => void load()}
                        >
                          Atualizar revisões
                        </Button>
                      )}
                      {!standalone && (
                        <Button
                          component="a"
                          href={`/dashboard/empresas/${companyId}/formularios/aplicados/${link.applicationId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.internalChecklist
                            ? 'Abrir verificação e histórico'
                            : 'Abrir pesquisa e resultados'}
                        </Button>
                      )}
                      {!standalone && (
                        <Button
                          disabled={busy}
                          onClick={() =>
                            void mutate('unlink', link.applicationId)
                          }
                        >
                          {link.internalChecklist
                            ? 'Desvincular verificação'
                            : 'Desvincular formulário'}
                        </Button>
                      )}
                    </Box>
                    {!link.internalChecklist && !standalone && (
                      <ActionPlanFormsResource
                        companyId={companyId}
                        scope={scope}
                        verificationTarget={{
                          kind: 'FORM',
                          id: link.id,
                          name: link.name,
                        }}
                        refresh={refresh}
                      />
                    )}
                    {link.internalChecklist && (
                      <>
                        <Typography variant="body2">
                          {link.reviews.length
                            ? 'Revisões do coordenador — até 20 mais recentes, sem nota única ou aprovação automática.'
                            : 'Checklist ainda não respondido pelo coordenador.'}
                        </Typography>
                        {link.reviews[0] && (
                          <Box sx={{ my: '8px' }}>
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 700 }}
                            >
                              Situação na revisão mais recente
                            </Typography>
                            {[
                              ...new Set(
                                link.reviews[0].snapshot
                                  .filter((a) => a.type === 'RADIO' && a.answer)
                                  .map((a) => a.answer),
                              ),
                            ].map((label) => (
                              <Typography key={label} variant="body2">
                                {label}:{' '}
                                {
                                  link.reviews[0].snapshot.filter(
                                    (a) =>
                                      a.type === 'RADIO' && a.answer === label,
                                  ).length
                                }
                              </Typography>
                            ))}
                            <Typography variant="body2">
                              Confira as respostas e evidências à luz dos
                              critérios planejados. O preenchimento não aprova a
                              eficácia automaticamente.
                            </Typography>
                          </Box>
                        )}
                        {link.reviews.map((r, i) => (
                          <Box
                            component="details"
                            key={r.id}
                            sx={{
                              mt: '8px',
                              p: '8px',
                              '& > summary': {
                                pb: '8px',
                                borderBottom: '1px solid',
                                borderColor: 'divider',
                              },
                            }}
                          >
                            <Box
                              component="summary"
                              sx={{ cursor: 'pointer', fontWeight: 700 }}
                            >
                              {i === 0
                                ? 'Revisão mais recente'
                                : 'Revisão anterior'}{' '}
                              · {new Date(r.createdAt).toLocaleString('pt-BR')}
                            </Box>
                            {r.snapshot
                              .filter((a) => a.answer)
                              .map((a) => (
                                <Box key={a.questionId} sx={{ mt: '12px' }}>
                                  <Typography
                                    variant="body2"
                                    sx={{ fontWeight: 700 }}
                                  >
                                    {a.text}
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    sx={{ whiteSpace: 'pre-wrap' }}
                                  >
                                    {a.answer}
                                  </Typography>
                                </Box>
                              ))}
                          </Box>
                        ))}
                      </>
                    )}
                  </>
                )}
              </Box>
            ))}
          {links.some((l) => !l.internalChecklist) &&
            !standalone &&
            !verificationTarget && (
              <Button
                disabled={busy}
                onClick={() => void load()}
                sx={{ alignSelf: 'flex-start' }}
              >
                Atualizar respostas dos formulários
              </Button>
            )}
        </>
      )}
      {verificationTarget && (
        <Dialog
          open={creationOpen}
          onClose={() => setCreationOpen(false)}
          fullWidth
          maxWidth="sm"
          PaperProps={{ sx: { borderRadius: '28px', ...checklistControlsSx } }}
        >
          <DialogTitle>Criar verificação interna da etapa</DialogTitle>
          <DialogContent sx={{ pt: '12px !important' }}>
            <ActionPlanFormsResource
              picker
              companyId={companyId}
              scope={scope}
              verificationTarget={verificationTarget}
              onLinked={() => {
                setCreationOpen(false);
                void load();
              }}
            />
          </DialogContent>
          <DialogActions sx={{ p: '16px', ...checklistControlsSx }}>
            <Button onClick={() => setCreationOpen(false)}>Fechar</Button>
          </DialogActions>
        </Dialog>
      )}
      {builder && (
        <VerificationBuilderDialog
          companyId={companyId}
          scope={scope}
          verificationTarget={verificationTarget!}
          initial={builder.initial}
          sourceFormId={builder.sourceFormId}
          onClose={() => setBuilder(null)}
          onCreated={() => {
            setBuilder(null);
            void load();
            onLinked?.();
          }}
        />
      )}
      <ChecklistReviewDialog
        name={reviewMeta.name}
        instructions={reviewMeta.instructions}
        open={!!reviewId}
        questions={questions}
        draft={draft}
        busy={busy}
        error={error}
        onChange={(id, value) => setDraft((d) => ({ ...d, [id]: value }))}
        onClose={() => setReviewId('')}
        onSave={() => void saveReview()}
      />
    </Box>
  );
  return verificationTarget && !picker ? (
    <ExecutionDisclosure
      title="Verificações internas desta etapa"
      fontSize={15}
    >
      {content}
    </ExecutionDisclosure>
  ) : (
    content
  );
}
