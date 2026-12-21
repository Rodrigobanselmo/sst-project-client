import type { ReactNode } from 'react';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import { SToolbarAccordion } from '@v2/components/organisms/SToolbarAccordion/SToolbarAccordion';
import { PrivateParticipationRecorteExport } from './components/PrivateParticipationRecorteExport';
import { ParticipationStatusReports } from './components/ParticipationStatusReports';
import type { ParticipationQuestionGroup } from './components/QuestionParticipationTable';
import { Fragment, useState } from 'react';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { ParticipantCampaignEmailActions } from './components/ParticipantCampaignEmailActions';
import { PrivateHierarchyParticipationTable } from './components/PrivateHierarchyParticipationTable';
import { individualPanelUrl } from '../../../../../clinical/ClinicalParticipantsTable';
import { stripHtmlForDisplay } from '../FormQuestionsDashboard/components/FormRisksAnalysis/frps-explainability/strip-html-for-display.util';
import { useQuery } from 'react-query';
import {
  alpha,
  Alert,
  Box,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { api } from 'core/services/apiClient';
import { FormParticipantsFilterSummary } from './components/FormParticipantsFilterSummary';
import { useFetchFormParticipantsAdherenceEvolution } from '@v2/services/forms/form-participants/adherence-evolution/hooks/useFetchFormParticipantsAdherenceEvolution';
import { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';

export const participantPrivacyPath = (
  companyId: string,
  applicationId: string,
) =>
  `v2/companies/${companyId}/forms/applications/${applicationId}/participants`;
export type ParticipantAccess = {
  canViewIdentity: boolean;
  canViewIndividualAnswers: boolean;
  answerCompanyIds: string[];
  restricted: boolean;
};
export function useParticipantAccess(companyId: string, applicationId: string) {
  return useQuery<ParticipantAccess>(
    ['frps-participant-access', companyId, applicationId],
    async () =>
      (
        await api.get(
          `${participantPrivacyPath(companyId, applicationId)}/access`,
        )
      ).data,
    {
      staleTime: 0,
      cacheTime: 0,
      refetchOnWindowFocus: 'always',
      refetchInterval: 15000,
      retry: false,
    },
  );
}

export function RestrictedParticipantView({
  companyId,
  applicationId,
  formApplication,
  exportOnly = false,
  scopeCommands,
}: {
  companyId: string;
  applicationId: string;
  formApplication?: FormApplicationReadModel;
  exportOnly?: boolean;
  scopeCommands?: ReactNode;
}) {
  const [sectorId, setSectorId] = useState('');
  const [exportContainer, setExportContainer] = useState<HTMLDivElement | null>(
    null,
  );
  const [chosenQuestionId, setChosenQuestionId] = useState<string | null>(null);
  const withoutIdentification = !!formApplication?.isShareableLink;
  const report = useQuery(
    ['frps-private-participation', companyId, applicationId],
    async () =>
      (
        await api.get(
          `${participantPrivacyPath(companyId, applicationId)}/participation-report`,
        )
      ).data,
    { staleTime: 0, refetchOnWindowFocus: true },
  );
  const questionGroups: ParticipationQuestionGroup[] =
    report.data?.questionGroups ?? [];
  const defaultQuestion = questionGroups.find(
    (group) =>
      stripHtmlForDisplay(group.label)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[:\s]+$/g, '')
        .toLocaleLowerCase('pt-BR') === 'unidade de trabalho',
  );
  const questionId = withoutIdentification
    ? (chosenQuestionId ?? defaultQuestion?.id ?? '')
    : '';
  const {
    evolution,
    isLoading: evolutionLoading,
    isError: evolutionError,
  } = useFetchFormParticipantsAdherenceEvolution({
    companyId,
    applicationId,
    filters: {
      ...(withoutIdentification && !questionId && sectorId
        ? { hierarchyIds: [sectorId] }
        : {}),
    },
  });
  const summary = report.data?.summary;
  const sectors = (report.data?.hierarchyAggregates?.rows ?? []).flatMap(
    (row: any) =>
      row.levels.filter(
        (level: any) => level.kind === 'SECTOR' && level.key !== 'missing',
      ),
  );
  const selectedRows = (report.data?.hierarchyAggregates?.rows ?? []).filter(
    (row: any) =>
      row.levels.some(
        (level: any) => level.kind === 'SECTOR' && level.key === sectorId,
      ),
  );
  const eligible = withoutIdentification
    ? !questionId && sectorId
      ? 0
      : (formApplication?.estimatedParticipants ?? 0)
    : (summary?.eligibleTotal ?? 0);
  const responses =
    !questionId && sectorId
      ? selectedRows.reduce(
          (sum: number, row: any) => sum + (row.respondents ?? 0),
          0,
        )
      : (summary?.respondents ?? 0);

  const exportRecorte = (
    rows: {
      label: string;
      total: number;
      responded: number | null;
      depth: number;
    }[],
    title: string,
    search = '',
  ) => (
    <PrivateParticipationRecorteExport
      disabled={
        report.isLoading ||
        report.isError ||
        (!report.data?.hierarchyAggregates?.complete && !questionId)
      }
      companyId={companyId}
      applicationId={applicationId}
      formApplication={formApplication}
      summary={{
        totalParticipants: eligible,
        respondedCount: responses,
        notRespondedCount: Math.max(0, eligible - responses),
        responseRatePercent: eligible ? (100 * responses) / eligible : 0,
        hasUnidentifiedResponses: withoutIdentification,
        responseTrackingUnavailable:
          !!summary?.shouldHideData ||
          (withoutIdentification && !questionId && !!sectorId),
      }}
      rows={rows}
      title={title}
      search={search}
      responseBased={!!report.data?.hierarchyAggregates?.responseBased}
      question={questionGroups.find((group) => group.id === questionId)}
      responseTotal={summary?.respondents ?? 0}
      evolution={!evolutionLoading && !evolutionError ? evolution : undefined}
    />
  );
  if (report.isLoading)
    return (
      <Alert severity="info">
        Carregando participação e agrupamentos da campanha…
      </Alert>
    );
  if (report.isError && !report.data)
    return (
      <Alert severity="error">
        Não foi possível carregar a participação. Atualize a página para tentar
        novamente.
      </Alert>
    );
  if (exportOnly)
    return (
      <Box sx={{ mb: 6 }}>
        {exportRecorte(
          (report.data?.hierarchyAggregates?.rows ?? []).map((row: any) => ({
            label: row.levels.map((level: any) => level.label).join(' / '),
            total: row.eligibleTotal,
            responded: row.respondents,
            depth: 0,
          })),
          'Estrutura organizacional',
        )}
      </Box>
    );
  return (
    <Box>
      <Box sx={{ mb: 12 }}>
      <ParticipationStatusReports
        companyId={companyId}
        applicationId={applicationId}
        questionId={questionId}
      />
      </Box>
      <SToolbarAccordion title="Participantes" icon={<PeopleOutlineIcon sx={{ fontSize: 24 }} />} commands={scopeCommands}>
      <Box sx={{ px: 6, pt: 6, pb: 8 }}>
      <Alert severity="info" sx={{ mb: 6 }}>
        {withoutIdentification
          ? 'Este formulário não exige identificação. As respostas podem ser agrupadas pela estrutura informada ou por perguntas do formulário, sem vínculo com empregados. Os números representam respostas recebidas; não é possível identificar quem respondeu.'
          : 'A empresa restringiu a identificação dos participantes. Seu acesso permite acompanhar a adesão e os resultados agregados. Nomes, dados de contato e status individuais não são exibidos.'}
      </Alert>
      {withoutIdentification && !report.isLoading && !questionId && (
        <TextField
          select
          label="Setor das respostas"
          value={sectorId}
          onChange={(event) => setSectorId(event.target.value)}
          size="small"
          sx={{
            mb: 6,
            minWidth: 280,
            '& .MuiOutlinedInput-root': { borderRadius: '999px' },
          }}
        >
          <MenuItem value="">Todos os setores</MenuItem>
          {sectors.map((sector: any) => (
            <MenuItem key={sector.key} value={sector.key}>
              {sector.label}
            </MenuItem>
          ))}
        </TextField>
      )}
      {summary?.shouldHideData && (
        <Alert severity="info" sx={{ mb: 6 }}>
          Participação protegida: este recorte não atende ao mínimo de três
          participantes.
        </Alert>
      )}
      {report.isError ? (
        <Alert severity="error">
          Não foi possível carregar a participação. Tente atualizar a página.
        </Alert>
      ) : (
        <FormParticipantsFilterSummary
          summary={{
            totalParticipants: eligible,
            respondedCount: responses,
            notRespondedCount: Math.max(0, eligible - responses),
            responseRatePercent: eligible ? (100 * responses) / eligible : 0,
            hasUnidentifiedResponses: withoutIdentification,
          }}
          isLoading={report.isLoading}
          evolution={evolution}
          evolutionLoading={evolutionLoading}
          evolutionError={evolutionError}
        />
      )}
      <Box
        sx={{
          my: 6,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 4,
        }}
      >
        <div ref={setExportContainer} />
        <Box sx={{ ml: 'auto' }}>
          <ParticipantCampaignEmailActions
            companyId={companyId}
            applicationId={applicationId}
            formApplication={formApplication}
          />
          {!withoutIdentification && (
            <Typography
              color="text.secondary"
              sx={{ mt: 4, textAlign: 'right' }}
            >
              O reforço é direcionado pelo sistema, sem revelar os
              destinatários.
            </Typography>
          )}
        </Box>
      </Box>

      <PrivateHierarchyParticipationTable
        renderExport={exportRecorte}
        exportContainer={exportContainer}
        data={report.data?.hierarchyAggregates}
        sectorId={questionId ? '' : sectorId}
        questionGroups={questionGroups}
        questionId={questionId}
        onQuestionChange={
          withoutIdentification
            ? (id) => {
                setChosenQuestionId(id);
                setSectorId('');
              }
            : undefined
        }
        responseTotal={summary?.respondents ?? 0}
      />
      </Box>
      </SToolbarAccordion>
    </Box>
  );
}

type AnswerResult = {
  employee: { id: number; name: string };
  submissions: {
    id: string;
    createdAt: string;
    status: string;
    answers: {
      id: string;
      section?: 'POPULATION' | 'COPSOQ' | 'OTHER';
      question: string;
      value: string | null;
      options: string[];
    }[];
  }[];
};
export function ParticipantAnswersDialog({
  companyId,
  applicationId,
  employee,
  onClose,
}: {
  companyId: string;
  applicationId: string;
  employee: { id: number; name: string } | null;
  onClose: () => void;
}) {
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({});
  const query = useQuery<AnswerResult>(
    ['frps-individual-answers', companyId, applicationId, employee?.id],
    async () =>
      (
        await api.get(
          `${participantPrivacyPath(companyId, applicationId)}/${employee!.id}/answers`,
        )
      ).data,
    { enabled: !!employee, retry: false, cacheTime: 0, staleTime: 0 },
  );
  return (
    <Dialog
      open={!!employee}
      onClose={onClose}
      maxWidth="xl"
      fullWidth
      aria-labelledby="participant-answers-title"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          bgcolor: 'background.paper',
          color: 'text.primary',
          border: '1px solid',
          borderColor: 'divider',
          m: 8,
          width: 'calc(100% - 32px)',
          '& .MuiTypography-root': { color: 'text.primary' },
          '& .MuiTypography-caption': { color: 'text.secondary' },
          '& .MuiButton-root': {
            borderRadius: '999px',
            textTransform: 'none',
            minHeight: 40,
            px: 8,
          },
          '& .MuiAlert-root': { borderRadius: '16px', color: 'text.primary' },
          '& a:not(.MuiButton-root)': {
            color: 'text.primary',
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          },
        },
      }}
    >
      <DialogTitle
        id="participant-answers-title"
        sx={{
          p: 8,
          pb: 6,
          color: 'text.primary',
          fontWeight: 600,
          overflowWrap: 'anywhere',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          flexWrap: 'wrap',
        }}
      >
        Respostas individuais — {employee?.name}
        {employee && (
          <Button
            component="a"
            href={individualPanelUrl(companyId, applicationId, employee.id)}
            target="_blank"
            rel="noopener noreferrer"
            variant="contained"
            sx={{ width: 'fit-content', flexShrink: 0 }}
          >
            Abrir painel individual
          </Button>
        )}
      </DialogTitle>
      <DialogContent sx={{ px: 8, pb: 4 }}>
        <Alert severity="warning" sx={{ mb: 6 }}>
          <Typography fontWeight={600} sx={{ mb: 3 }}>
            Acesso individual sob sigilo profissional
          </Typography>
          <Typography variant="body2">
            Esta visualização exige autorização específica da empresa e
            destina-se ao médico do trabalho responsável, para finalidade
            assistencial e de proteção à saúde do trabalhador. As informações
            são confidenciais: utilize apenas o necessário para essa finalidade
            e preserve o sigilo perante gestores e terceiros.
          </Typography>
          <Typography variant="body2" sx={{ mt: 3 }}>
            A LGPD (art. 11, II, “f”) prevê o tratamento indispensável à tutela
            da saúde em procedimentos realizados por profissionais ou serviços
            de saúde. O Código de Ética Médica (Resolução CFM nº 2.217/2018,
            arts. 73 e 76) estabelece os deveres de sigilo. A permissão no
            sistema não substitui a verificação da finalidade, da base legal e
            da responsabilidade profissional em cada caso.
          </Typography>
          <Typography variant="body2" sx={{ mt: 3 }}>
            A consulta é registrada com usuário, campanha e participante.
            Referências:{' '}
            <a
              href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm"
              target="_blank"
              rel="noopener noreferrer"
            >
              LGPD
            </a>{' '}
            ·{' '}
            <a
              href="https://portal.cfm.org.br/images/PDF/cem2019.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Código de Ética Médica
            </a>
            .
          </Typography>
        </Alert>
        {query.isLoading && <CircularProgress size={24} />}
        {query.isError && (
          <Alert severity="error">
            Não foi possível consultar as respostas. Confirme sua autorização e
            se o participante possui respostas identificadas nesta campanha.
          </Alert>
        )}
        {!query.isError &&
          query.data?.submissions.map((submission) => (
            <Box key={submission.id} sx={{ mb: 6 }}>
              <Typography fontWeight={600} sx={{ mb: 4 }}>
                Envio em{' '}
                {new Date(submission.createdAt).toLocaleString('pt-BR')} ·{' '}
                {submission.status === 'TESTING' ? 'Teste' : 'Válido'}
              </Typography>
              <Box sx={{ overflowX: 'auto' }}>
                <Table
                  size="small"
                  aria-label="Respostas individuais do participante"
                  sx={{
                    minWidth: 560,
                    tableLayout: 'fixed',
                    borderCollapse: 'separate',
                    borderSpacing: 0,
                    bgcolor: 'transparent',
                    '& .MuiTableCell-root': {
                      bgcolor: 'transparent',
                      color: 'text.primary',
                      py: 4,
                      px: 5,
                      verticalAlign: 'top',
                      overflowWrap: 'anywhere',
                      whiteSpace: 'pre-wrap',
                    },
                    '& .MuiTableHead-root .MuiTableCell-root': {
                      fontWeight: 700,
                      borderBottom: '4px solid',
                      borderBottomColor: 'text.primary',
                    },
                    '& .MuiTableBody-root .MuiTableCell-root': {
                      borderBottom: '1px solid',
                      borderBottomColor: (theme) =>
                        alpha(theme.palette.text.primary, 0.1),
                    },
                    '@media (hover: hover)': {
                      '&& .MuiTableBody-root .MuiTableRow-root:hover > .MuiTableCell-root':
                        {
                          bgcolor: (theme) =>
                            alpha(
                              '#eeff00',
                              theme.palette.mode === 'dark' ? 0.32 : 0.48,
                            ),
                          '&:first-child': {
                            borderTopLeftRadius: 999,
                            borderBottomLeftRadius: 999,
                          },
                          '&:last-child': {
                            borderTopRightRadius: 999,
                            borderBottomRightRadius: 999,
                          },
                        },
                    },
                  }}
                >
                  <colgroup>
                    <col style={{ width: '6%' }} />
                    <col style={{ width: '78%' }} />
                    <col style={{ width: '16%' }} />
                  </colgroup>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ textAlign: 'center' }}>
                        Questão
                      </TableCell>
                      <TableCell>Pergunta</TableCell>
                      <TableCell>Resposta do participante</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(
                      [
                        {
                          key: 'POPULATION',
                          title: 'Levantamento populacional',
                        },
                        {
                          key: 'COPSOQ',
                          title: 'COPSOQ III — Perguntas psicossociais',
                        },
                        { key: 'OTHER', title: 'Outras perguntas' },
                      ] as const
                    ).map((section) => {
                      const answers = submission.answers
                        .map((answer, index) => ({ answer, number: index + 1 }))
                        .filter(
                          ({ answer }) =>
                            (answer.section ?? 'OTHER') === section.key,
                        );
                      if (!answers.length) return null;
                      const sectionId = `${submission.id}-${section.key}`;
                      const expanded = !collapsedSections[sectionId];
                      return (
                        <Fragment key={sectionId}>
                          <TableRow>
                            <TableCell colSpan={3} sx={{ py: 3 }}>
                              <Button
                                aria-expanded={expanded}
                                aria-controls={`answers-${sectionId}`}
                                onClick={() =>
                                  setCollapsedSections((current) => ({
                                    ...current,
                                    [sectionId]: expanded,
                                  }))
                                }
                                startIcon={
                                  <KeyboardArrowRightIcon
                                    sx={{
                                      transform: expanded
                                        ? 'rotate(90deg)'
                                        : 'none',
                                      transition: 'transform 150ms ease',
                                    }}
                                  />
                                }
                                sx={{
                                  color: 'text.primary',
                                  fontWeight: 700,
                                  px: 3,
                                  justifyContent: 'flex-start',
                                }}
                              >
                                {section.title}
                              </Button>
                            </TableCell>
                          </TableRow>
                          {expanded &&
                            answers.map(({ answer, number }, index) => (
                              <TableRow
                                key={answer.id}
                                id={
                                  index === 0
                                    ? `answers-${sectionId}`
                                    : undefined
                                }
                              >
                                <TableCell sx={{ textAlign: 'center' }}>
                                  {number}
                                </TableCell>
                                <TableCell>
                                  {stripHtmlForDisplay(answer.question)}
                                </TableCell>
                                <TableCell>
                                  {[answer.value ?? '', ...answer.options]
                                    .map(stripHtmlForDisplay)
                                    .filter(Boolean)
                                    .join('; ') || 'Sem resposta'}
                                </TableCell>
                              </TableRow>
                            ))}
                        </Fragment>
                      );
                    })}
                  </TableBody>
                </Table>
              </Box>
            </Box>
          ))}
      </DialogContent>
      <DialogActions sx={{ p: 8, pt: 4 }}>
        <Button variant="outlined" onClick={onClose}>
          Fechar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
