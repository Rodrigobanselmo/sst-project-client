import {
  isRadiationRisk,
  radiationSelections,
  RADIATION_BASIS_TEMPLATE,
} from 'core/utils/radiation-conditions';
import { selectedTrafficAgentActivity } from 'core/utils/traffic-agent-conditions';
import { Link } from '@mui/material';
import { selectedMotorcycleActivity } from 'core/utils/motorcycle-conditions';
import { periculosidadeConclusionEmphasis } from 'core/utils/periculosidade-conclusion-emphasis';
import {
  selectedRobberyOperations,
  ROBBERY_PUBLIC_SOURCE,
} from 'core/utils/robbery-conditions';
import { selectedFlammablesOperations } from 'core/utils/flammables-conditions';
import { FLAMMABLES_PUBLIC_SOURCE as FLAMMABLES_SOURCE } from 'core/utils/flammables-conditions';
import { selectedExplosivesOperations } from 'core/utils/explosives-operations';
import { isExplosivesLoadingActivity } from 'core/utils/explosives-loading';
import { isExplosivesPrimingActivity } from 'core/utils/explosives-priming';
import EditOutlined from '@mui/icons-material/EditOutlined';
import RestoreRounded from '@mui/icons-material/RestoreRounded';
import RefreshRounded from '@mui/icons-material/RefreshRounded';
import { useState } from 'react';
import { useQuery } from 'react-query';
import {
  Alert,
  Box,
  Radio,
  RadioGroup,
  TextField,
  FormControlLabel,
  CircularProgress,
  Stack,
  Typography,
  Tooltip,
} from '@mui/material';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { api } from 'core/services/apiClient';
import type { PericulosidadeInterpretation } from 'core/interfaces/api/IRiskData';
import {
  isElectricalPericulosidadeRisk,
  selectedElectricalHypotheses,
} from 'core/utils/electricity-conditions';
import { isExplosivesStorageActivity } from 'core/utils/explosives-storage';
import { isExplosivesTransportActivity } from 'core/utils/explosives-transport';
import { IRiskData } from 'core/interfaces/api/IRiskData';
import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import { ExposureTypeMap } from 'core/enums/exposure.enum';
import { EsocialFormSection } from './EsocialFormSection';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';

type Diagnostic = {
  automaticActivityConclusion?: string | null;
  conclusionCustomized?: boolean;
  status:
    | 'PROFESSIONAL_OPINION'
    | 'ACTIVITY_NOT_CHARACTERIZED'
    | 'ACTIVITY_CHARACTERIZED'
    | 'REQUIRES_REVIEW'
    | 'OUT_OF_SCOPE'
    | 'MISSING_ACTIVITY'
    | 'NO_JOBS'
    | 'FAVORABLE_REPORT';
  exposure: IRiskData['exposure'];
  exposurePreview?: boolean;
  interpretationPreview?: boolean;
  interpretation?: {
    considerSumula364: boolean;
    mode?: 'TST_364' | 'CLT_193_LITERAL' | 'PROFESSIONAL';
    professionalBasis?: string;
    explicit: boolean;
    reviewedAt?: string;
    reviewedByUserId?: number;
  };
  professionalReferences?: {
    note: { url: string; label: string };
    references: { id: string; title: string; url: string; scope: string }[];
  };
  normativeAssessment?: {
    status: string;
    conclusion?: string;
    pending?: string[];
    technicalBasis?: string;
  };
  hypotheses?: {
    hypothesis: string;
    status: string;
    pending: string[];
    reasons: string[];
  }[];
  conditions?: { basis?: string };
  technicalBasis?: string;
  pending?: string[];
  sources?: string[];
  appendix: string | null;
  includedInReport: boolean;
  conclusion: string | null;
  activityConclusion?: string;
  limitation: string;
  jobs: { id: string; name: string }[];
  realActivity: string | null;
  normativeActivities: { description?: string; subActivity?: string }[];
  workspace: { id: string; name: string };
  origin: { id: string; name: string };
};
function emphasizeConclusion(text: string) {
  const [range] = periculosidadeConclusionEmphasis(text);
  if (!range) return text;
  return (
    <>
      {text.slice(0, range.offset)}
      <Box
        component="strong"
        sx={(theme) => ({
          color:
            theme.palette.mode === 'dark'
              ? theme.palette.primary.main
              : 'inherit',
          fontWeight: 700,
        })}
      >
        {text.slice(range.offset, range.offset + range.length)}
      </Box>
      {text.slice(range.offset + range.length)}
    </>
  );
}
// The summary reflects the assessment status, never a fragment of its explanation.
function conclusionParagraphs(text: string, diagnostic: Diagnostic) {
  const headline = diagnostic.conclusionCustomized
    ? 'Conclusão personalizada pelo profissional.'
    : diagnostic.status === 'PROFESSIONAL_OPINION'
      ? 'Posicionamento técnico próprio registrado.'
      : diagnostic.status === 'ACTIVITY_CHARACTERIZED' ||
          diagnostic.status === 'FAVORABLE_REPORT'
        ? 'Caracterizada a periculosidade.'
        : diagnostic.status === 'ACTIVITY_NOT_CHARACTERIZED'
          ? 'Não caracterizada a periculosidade.'
          : 'Conclusão de periculosidade pendente.';
  const explanation = text;
  return (
    <Stack spacing={3} sx={{ overflowWrap: 'anywhere' }}>
      <Typography
        variant="body2"
        component="p"
        sx={(theme) => ({
          color:
            theme.palette.mode === 'dark'
              ? theme.palette.primary.main
              : theme.palette.text.primary,
          fontWeight: 700,
          whiteSpace: 'pre-wrap',
        })}
      >
        {headline}
      </Typography>
      {explanation && (
        <Typography
          variant="body2"
          color="text.primary"
          sx={{ whiteSpace: 'pre-wrap' }}
        >
          {explanation}
        </Typography>
      )}
    </Stack>
  );
}
export function PericulosidadeDiagnostic({
  row,
  risk,
  companyId,
  workspaceId,
  readOnly = false,
  onInterpretationChange,
}: {
  row: Partial<IRiskData>;
  risk: IRiskFactors;
  companyId: string;
  workspaceId?: string;
  readOnly?: boolean;
  onInterpretationChange?: (
    choice: PericulosidadeInterpretation,
  ) => Promise<void>;
}) {
  const electrical =
    isElectricalPericulosidadeRisk(risk) ||
    selectedElectricalHypotheses(row.activities?.activities || []).length > 0;
  const trafficAgent =
    selectedTrafficAgentActivity(row.activities?.activities) ||
    risk.otherAppendix === 'NR 16 Anexo VI';
  const motorcycle =
    risk.otherAppendix === 'NR 16 Anexo 5' ||
    selectedMotorcycleActivity(row.activities?.activities);
  const normativeFrequency = electrical;
  const sumulaTooltip = motorcycle
    ? 'No Anexo V, o item 3.2(d) exclui o uso eventual/fortuito e o habitual por tempo extremamente reduzido. A conclusão usa a regra do próprio anexo; a Súmula 364 não substitui suas condições.'
    : 'Nesta avaliação de eletricidade, o item 3 do Anexo 4 da NR-16 já equipara a exposição intermitente à permanente e exclui a eventual, fortuita ou fora da rotina. A Súmula 364 é dispensável para esse critério; esta opção não altera o enquadramento previsto na norma.';
  const flammables =
    risk.otherAppendix === 'NR 16 Anexo 2' ||
    selectedFlammablesOperations(row.activities?.activities).length > 0;
  const robbery =
    risk.otherAppendix === 'NR 16 Anexo 3' ||
    selectedRobberyOperations(row.activities?.activities).length > 0;
  const radiation =
    isRadiationRisk(risk) ||
    radiationSelections(row.activities?.activities).length > 0;
  const supportsLiteral =
    radiation ||
    trafficAgent ||
    motorcycle ||
    robbery ||
    flammables ||
    !!selectedExplosivesOperations(row.activities?.activities).length ||
    row.activities?.activities?.some(
      (a) =>
        isExplosivesStorageActivity(a) ||
        isExplosivesTransportActivity(a) ||
        isExplosivesPrimingActivity(a) ||
        isExplosivesLoadingActivity(a),
    );
  const supportsInterpretation =
    radiation ||
    !!risk.otherAppendix?.includes('NR 16') ||
    !!risk.activities?.some((a) => a.activityType === 'PERICULOSIDADE') ||
    !!row.activities?.activities?.some(
      (a) => a.activityType === 'PERICULOSIDADE',
    );
  const choice = row.activities?.periculosidadeInterpretation;
  const mode =
    choice?.mode ||
    (choice?.considerSumula364 === false ? 'CLT_193_LITERAL' : 'TST_364');
  const [conclusionDraft, setConclusionDraft] = useState<string | null>(null);
  const [basisDraft, setBasisDraft] = useState<string | null>(null);
  const basisTemplate = radiation
    ? RADIATION_BASIS_TEMPLATE
    : 'A menor frequência ou duração da exposição pode reduzir a probabilidade de ocorrência, mas não elimina, por si só, o potencial de consequências graves ou fatais de um evento perigoso. Um único evento pode produzir danos relevantes, sem exigir exposição habitual, permanente ou crônica. Adoto esse critério técnico próprio para o cenário caracterizado, considerando a atividade, a fonte geradora, o mecanismo do evento e os controles existentes, reconhecendo que esse posicionamento pode divergir dos critérios legais e jurisprudenciais de concessão do adicional.';
  const updateMode = async (
    next: 'TST_364' | 'CLT_193_LITERAL' | 'PROFESSIONAL',
  ) => {
    setChoiceBusy(true);
    setChoiceError(false);
    try {
      const { professionalBasis, ...previous } = choice || {};
      await onInterpretationChange?.({
        ...previous,
        version: 1,
        considerSumula364: next === 'TST_364',
        mode: next,
        ...(next === 'PROFESSIONAL'
          ? { professionalBasis: professionalBasis || basisTemplate }
          : {}),
      });
      setBasisDraft(null);
      setConclusionDraft(null);
    } catch {
      setChoiceError(true);
    } finally {
      setChoiceBusy(false);
    }
  };
  const [choiceBusy, setChoiceBusy] = useState(false);
  const [choiceError, setChoiceError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [conclusionExpanded, setConclusionExpanded] = useState(true);
  const [basisExpanded, setBasisExpanded] = useState(false);
  const query = useQuery<Diagnostic>(
    [
      'periculosidade-report-diagnostic',
      companyId,
      workspaceId,
      row.id,
      row.riskFactorGroupDataId,
      row.exposure ?? 'UNSPECIFIED',
      JSON.stringify(row.activities),
      JSON.stringify(row.applicableJobs),
    ],
    async ({ signal }) =>
      (
        await api.get(
          `${ApiRoutesEnum.RISK_DATA}/${companyId}/${row.riskFactorGroupDataId}/assessment/${row.id}/periculosidade`,
          {
            params: {
              workspaceId,
              exposure: row.exposure ?? 'UNSPECIFIED',
              ...(supportsInterpretation && choice
                ? { interpretationMode: mode }
                : {}),
            },
            signal,
          },
        )
      ).data,
    {
      enabled:
        expanded &&
        !!companyId &&
        !!workspaceId &&
        !!row.id &&
        !!row.riskFactorGroupDataId,
      staleTime: 0,
      refetchOnWindowFocus: true,
    },
  );
  const data = query.data;
  const jobs =
    data?.jobs.filter(
      (job) =>
        !row.applicableJobs ||
        row.applicableJobs.some((item) => item.id === job.id),
    ) || [];
  const scopedConclusion = data?.activityConclusion
    ? `${data.activityConclusion}\n\n${
        jobs.length
          ? `Esta conclusão aplica-se às condições da atividade descrita para os seguintes cargos abrangidos:\n${jobs.map((job) => `• ${job.name}`).join('\n')}`
          : 'Ainda não há cargos abrangidos. A conclusão refere-se às condições da atividade descrita.'
      }`
    : data?.conclusion;
  const quietFieldSx = {
    '&&&& .MuiInputBase-root': {
      backgroundColor: 'transparent',
      borderRadius: '8px',
      fontSize: '12px',
      lineHeight: 1.6,
      p: '12px',
    },
    '&&&& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
      borderColor: (theme: any) => `${theme.palette.divider} !important`,
      borderWidth: '1px !important',
    },
    '&&&& textarea': {
      padding: '0 !important',
      fontSize: 'inherit',
      lineHeight: 'inherit',
    },
  };
  const saveConclusion = async (text?: string) => {
    setChoiceBusy(true);
    setChoiceError(false);
    try {
      const { customConclusion, ...previous } = choice || {
        version: 1 as const,
        considerSumula364: true,
      };
      await onInterpretationChange?.({
        ...previous,
        ...(text ? { customConclusion: text.trim() } : {}),
      });
      setConclusionDraft(null);
    } catch {
      setChoiceError(true);
    } finally {
      setChoiceBusy(false);
    }
  };
  const favorable =
    data?.status === 'ACTIVITY_CHARACTERIZED' ||
    data?.status === 'FAVORABLE_REPORT';
  const value = (label: string, text: string) => (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="body2"
        color="text.primary"
        sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
      >
        {emphasizeConclusion(text)}
      </Typography>
    </Box>
  );
  return (
    <EsocialFormSection
      title="Diagnóstico de periculosidade"
      expanded={expanded}
      onChange={setExpanded}
    >
      <Stack spacing={6}>
        {!workspaceId && (
          <Alert severity="info">
            Selecione o estabelecimento para consultar o diagnóstico.
          </Alert>
        )}
        {query.isLoading && workspaceId && <CircularProgress size={20} />}
        {query.isError && (
          <Alert severity="error">
            Não foi possível consultar o diagnóstico neste contexto.{' '}
            <SActionButton onClick={() => query.refetch()}>
              Tentar novamente
            </SActionButton>
          </Alert>
        )}
        {data && !query.isError && (
          <>
            <EsocialFormSection
              title="Conclusão"
              headerAction={
                <Stack
                  direction="row"
                  alignItems="center"
                  flexWrap="wrap"
                  spacing={4}
                >
                  <SActionButton
                    appearance="command"
                    aria-label="Atualizar conclusão"
                    title="Atualizar conclusão"
                    aria-busy={query.isFetching}
                    disabled={!workspaceId || query.isFetching}
                    onClick={() => query.refetch()}
                    sx={{
                      minWidth: 24,
                      minHeight: 24,
                      width: 24,
                      height: 24,
                      p: 0,
                      '&&, &&:hover, &&:active, &&.Mui-disabled': {
                        background: 'transparent',
                        border: 0,
                        boxShadow: 'none',
                        backdropFilter: 'none',
                      },
                    }}
                  >
                    {query.isFetching ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <RefreshRounded sx={{ fontSize: 16 }} />
                    )}
                  </SActionButton>
                  {supportsInterpretation && (
                    <RadioGroup
                      row
                      aria-label="Critério da conclusão de periculosidade"
                      value={mode}
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                      onChange={(_, next) =>
                        updateMode(
                          next as
                            | 'TST_364'
                            | 'CLT_193_LITERAL'
                            | 'PROFESSIONAL',
                        )
                      }
                    >
                      {[
                        ...(normativeFrequency
                          ? [
                              {
                                value: 'TST_364',
                                label: 'Enquadramento pela NR-16',
                              },
                            ]
                          : []),
                        {
                          value: normativeFrequency
                            ? 'SUMULA_NOT_REQUIRED'
                            : 'TST_364',
                          label: 'Considerar Súmula 364, I, do TST',
                          unavailable: normativeFrequency,
                        },
                        ...(supportsLiteral
                          ? [
                              {
                                value: 'CLT_193_LITERAL',
                                label: 'Leitura literal da CLT',
                              },
                            ]
                          : []),
                        {
                          value: 'PROFESSIONAL',
                          label: 'Posicionamento técnico próprio',
                        },
                      ].map(
                        ({
                          value,
                          label,
                          unavailable = false,
                        }: {
                          value: string;
                          label: string;
                          unavailable?: boolean;
                        }) => (
                          <Tooltip
                            key={value}
                            title={unavailable ? sumulaTooltip : ''}
                            arrow
                          >
                            <Box
                              component="span"
                              tabIndex={unavailable ? 0 : undefined}
                              aria-label={
                                unavailable ? sumulaTooltip : undefined
                              }
                              sx={{ display: 'inline-flex' }}
                            >
                              <FormControlLabel
                                value={value}
                                label={label}
                                disabled={
                                  unavailable ||
                                  readOnly ||
                                  choiceBusy ||
                                  !onInterpretationChange
                                }
                                sx={{
                                  m: 0,
                                  mr: 4,
                                  '& .MuiFormControlLabel-label': {
                                    fontSize: 12,
                                    color: unavailable
                                      ? 'text.disabled'
                                      : 'text.primary',
                                  },
                                }}
                                control={<Radio size="small" />}
                              />
                            </Box>
                          </Tooltip>
                        ),
                      )}
                    </RadioGroup>
                  )}
                </Stack>
              }
              expanded={conclusionExpanded}
              onChange={setConclusionExpanded}
            >
              {choiceError && (
                <Alert severity="error">
                  Não foi possível salvar a alteração. A versão anterior foi
                  preservada.
                </Alert>
              )}
              {supportsInterpretation && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mb: 4 }}
                >
                  {mode === 'PROFESSIONAL'
                    ? 'Posicionamento técnico do profissional; pode divergir do enquadramento normativo e jurisprudencial. Não altera a exposição nem registra decisão de pagamento da empresa.'
                    : !supportsLiteral
                      ? 'Resultado do enquadramento disponível no sistema, sujeito às condições e limitações de cada hipótese.'
                      : mode === 'TST_364'
                        ? 'Critério: CLT e NR-16, com a interpretação da Súmula 364.'
                        : 'Critério: leitura literal do art. 193 da CLT e da NR-16. Apenas exposição habitual/permanente atende ao requisito de frequência neste modo.'}{' '}
                  A escolha pertence somente a esta avaliação. O registro de
                  usuário e data aparece na base técnica.
                </Typography>
              )}
              {mode === 'PROFESSIONAL' && (
                <Stack spacing={4} sx={{ mb: 6 }}>
                  <TextField
                    variant="outlined"
                    sx={quietFieldSx}
                    multiline
                    minRows={3}
                    fullWidth
                    label="Fundamentação própria do profissional"
                    value={
                      basisDraft ?? (choice?.professionalBasis || basisTemplate)
                    }
                    onChange={(event) => setBasisDraft(event.target.value)}
                    disabled={readOnly || choiceBusy}
                    inputProps={{ maxLength: 6000 }}
                    helperText="Registre como o mecanismo do evento, a fonte geradora e os controles do cenário sustentam sua conclusão. As referências ficam na base técnica."
                  />
                  {basisDraft !== null && (
                    <SActionButton
                      disabled={
                        readOnly || choiceBusy || basisDraft.trim().length < 30
                      }
                      onClick={async () => {
                        setChoiceBusy(true);
                        setChoiceError(false);
                        try {
                          await onInterpretationChange?.({
                            ...choice,
                            version: 1,
                            considerSumula364: false,
                            mode: 'PROFESSIONAL',
                            professionalBasis: basisDraft,
                          });
                          setBasisDraft(null);
                        } catch {
                          setChoiceError(true);
                        } finally {
                          setChoiceBusy(false);
                        }
                      }}
                    >
                      Registrar fundamentação
                    </SActionButton>
                  )}
                </Stack>
              )}
              {(data.exposurePreview || data.interpretationPreview) && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mb: 4 }}
                >
                  Prévia com os critérios selecionados. Salve a avaliação para
                  confirmar essa alteração.
                </Typography>
              )}
              <Stack
                direction="row"
                spacing={4}
                sx={{ mb: 4, flexWrap: 'wrap', gap: 4 }}
              >
                {conclusionDraft === null && (
                  <SActionButton
                    size="small"
                    startIcon={<EditOutlined />}
                    disabled={
                      readOnly ||
                      choiceBusy ||
                      !onInterpretationChange ||
                      !data.activityConclusion
                    }
                    onClick={() =>
                      setConclusionDraft(data.activityConclusion || '')
                    }
                  >
                    Editar conclusão
                  </SActionButton>
                )}
                {(data.conclusionCustomized || conclusionDraft !== null) && (
                  <SActionButton
                    size="small"
                    startIcon={<RestoreRounded />}
                    disabled={readOnly || choiceBusy}
                    onClick={() =>
                      data.conclusionCustomized
                        ? saveConclusion()
                        : setConclusionDraft(null)
                    }
                  >
                    Restaurar conclusão automática
                  </SActionButton>
                )}
                {data.conclusionCustomized && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ alignSelf: 'center' }}
                  >
                    Conclusão personalizada pelo profissional
                  </Typography>
                )}
              </Stack>
              {conclusionDraft !== null ? (
                <Stack spacing={4}>
                  <TextField
                    variant="outlined"
                    sx={quietFieldSx}
                    multiline
                    minRows={5}
                    fullWidth
                    label="Conclusão personalizada"
                    value={conclusionDraft}
                    onChange={(e) => setConclusionDraft(e.target.value)}
                    inputProps={{ maxLength: 12000 }}
                    disabled={readOnly || choiceBusy}
                    helperText="Texto da conclusão sob responsabilidade do profissional. Os cargos abrangidos continuam vinculados à avaliação."
                  />
                  <Stack direction="row" spacing={4}>
                    <SActionButton
                      appearance="brand-heavy"
                      disabled={
                        readOnly ||
                        choiceBusy ||
                        conclusionDraft.trim().length < 10
                      }
                      onClick={() => saveConclusion(conclusionDraft)}
                    >
                      Salvar conclusão
                    </SActionButton>
                    <SActionButton
                      appearance="brand-light"
                      disabled={choiceBusy}
                      onClick={() => setConclusionDraft(null)}
                    >
                      Cancelar
                    </SActionButton>
                  </Stack>
                </Stack>
              ) : (
                conclusionParagraphs(
                  scopedConclusion ||
                    'Ainda não há conclusão disponível para este cadastro.',
                  data,
                )
              )}
            </EsocialFormSection>
            <EsocialFormSection
              title="Base técnica e legal"
              expanded={basisExpanded}
              onChange={setBasisExpanded}
            >
              <Stack spacing={6}>
                <Typography variant="body2" color="text.secondary">
                  Diagnóstico com a exposição selecionada na tela e as
                  atividades e fontes do cadastro salvo. Alterações nas
                  atividades ou fontes precisam ser salvas para entrar nesta
                  consulta.
                </Typography>
                <Alert severity={favorable ? 'warning' : 'info'}>
                  {data.status === 'PROFESSIONAL_OPINION'
                    ? 'Conclusão técnica própria registrada. O enquadramento normativo do sistema permanece disponível abaixo.'
                    : favorable
                      ? 'A atividade apresenta enquadramento de periculosidade nas condições cadastradas.'
                      : data.status === 'ACTIVITY_NOT_CHARACTERIZED'
                        ? 'As condições avaliadas não caracterizam as hipóteses selecionadas.'
                        : data.status === 'REQUIRES_REVIEW'
                          ? 'A conclusão da atividade depende do esclarecimento das condições abaixo.'
                          : data.status === 'MISSING_ACTIVITY'
                            ? 'O fator possui enquadramento NR-16, mas não entra na seleção atual do laudo porque não há dados de atividade salvos.'
                            : data.status === 'OUT_OF_SCOPE'
                              ? 'O fator não foi reconhecido pela seleção atual de anexos do laudo de periculosidade.'
                              : 'Não há cargos abrangidos identificados neste contexto para emitir a conclusão.'}
                </Alert>
                {data.conclusionCustomized &&
                  value(
                    'Conclusão automática preservada',
                    data.automaticActivityConclusion ||
                      'Sem conclusão automática disponível.',
                  )}
                {value('Fator de risco', risk.name)}
                {value(
                  'Origem da avaliação / estabelecimento',
                  `${data.origin.name} / ${data.workspace.name}`,
                )}
                {value(
                  'Referência usada pelo gerador',
                  data.appendix || 'Não informada',
                )}
                {data.hypotheses?.map((h) =>
                  value(
                    (
                      {
                        HIGH_VOLTAGE: 'Alta tensão — 1a',
                        PROXIMITY: 'Proximidade — 1b',
                        LOW_VOLTAGE: 'Baixa tensão no SEC — 1c',
                        SEP: 'Atividades e áreas do SEP — 1d / Quadro I',
                      } as Record<string, string>
                    )[h.hypothesis] || h.hypothesis,
                    [
                      (
                        {
                          CHARACTERIZED:
                            'Caracterizada nas condições caracterizadas',
                          NOT_CHARACTERIZED:
                            'Não caracterizada nas condições avaliadas',
                          PENDING: 'Pendente de esclarecimento',
                        } as Record<string, string>
                      )[h.status],
                      ...h.reasons,
                      ...h.pending,
                    ].join('\n'),
                  ),
                )}
                {data.interpretation &&
                  !data.interpretationPreview &&
                  value(
                    'Critério de interpretação registrado',
                    `${data.interpretation.mode === 'PROFESSIONAL' ? 'Posicionamento técnico próprio' : data.interpretation.considerSumula364 ? 'Enquadramento do sistema' : 'Leitura literal da CLT, sem aplicar Súmula 364'}${data.interpretation.reviewedAt ? ` · registrado em ${new Date(data.interpretation.reviewedAt).toLocaleString('pt-BR')}, usuário ${data.interpretation.reviewedByUserId}` : ' · padrão anterior, sem confirmação registrada'}`,
                  )}
                {data.normativeAssessment &&
                  value(
                    'Resultado do enquadramento do sistema — preservado para comparação',
                    data.normativeAssessment.conclusion ||
                      data.normativeAssessment.status,
                  )}
                {data.interpretation?.professionalBasis &&
                  value(
                    'Fundamentação registrada pelo profissional',
                    data.interpretation.professionalBasis,
                  )}
                {electrical && (
                  <Box>
                    <Typography variant="body2">
                      Base técnica e legal — NR-16, Anexo IV
                    </Typography>
                    {[
                      [
                        'NR-16 — hipóteses, exclusões e frequência',
                        '/biblioteca/nr16-texto-oficial-2025.pdf#page=13',
                      ],
                      [
                        'NR-16 — atividades do SEP',
                        '/biblioteca/nr16-texto-oficial-2025.pdf#page=14',
                      ],
                      [
                        'NR-16 — Quadro I: atividades e áreas do SEP',
                        '/biblioteca/nr16-texto-oficial-2025.pdf#page=15',
                      ],
                      [
                        'NR-16 — Quadro I: continuação do treinamento',
                        '/biblioteca/nr16-texto-oficial-2025.pdf#page=16',
                      ],
                      [
                        'NR-10 — definições de alta e baixa tensão',
                        '/biblioteca/nr10-texto-oficial-2019.pdf#page=11',
                      ],
                      [
                        'NR-10 — definição de extra-baixa tensão',
                        '/biblioteca/nr10-texto-oficial-2019.pdf#page=12',
                      ],
                      [
                        'NR-10 — medidas de proteção coletiva (10.2.8)',
                        '/biblioteca/nr10-texto-oficial-2019.pdf#page=2',
                      ],
                      [
                        'NR-10 — desenergização e liberação',
                        '/biblioteca/nr10-texto-oficial-2019.pdf#page=5',
                      ],
                      [
                        'NR-10 — definições de proximidade e SEP',
                        '/biblioteca/nr10-texto-oficial-2019.pdf#page=13',
                      ],
                      [
                        'NR-10 — zonas e distâncias',
                        '/biblioteca/nr10-texto-oficial-2019.pdf#page=14',
                      ],
                    ].map(([label, url]) => (
                      <Box
                        key={url}
                        component="a"
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          display: 'block',
                          color: 'text.primary',
                          textDecoration: 'underline',
                          fontSize: 13,
                        }}
                      >
                        {label}
                      </Box>
                    ))}
                    <Typography variant="body2">
                      NR-10: redação de 2019 vigente até 31/05/2027. A nova
                      redação tem vigência em 01/06/2027 e não foi antecipada
                      neste diagnóstico. O item 3 do Anexo IV equipara a
                      exposição intermitente à permanente; a Súmula 364 não é
                      necessária para essa equiparação.
                    </Typography>
                  </Box>
                )}
                {radiation && (
                  <Stack spacing={3} sx={{ mt: 6 }}>
                    <Typography variant="subtitle2" color="text.primary">
                      Base técnica e legal — NR-16, Anexo (*)
                    </Typography>
                    <Typography variant="body2">
                      O enquadramento depende da atividade, da fonte e da área
                      de risco confirmadas. Para raios X móveis de diagnóstico
                      médico, distinguir o operador de quem apenas permanece na
                      área (Nota Explicativa e Tema 10). Períodos anteriores a
                      07/04/2003 exigem análise específica (OJ 345 e Tema 248).
                    </Typography>
                    {[18, 19, 20, 21, 22].map((page) => (
                      <Link
                        key={page}
                        href={
                          '/biblioteca/nr16-texto-oficial-2025.pdf#page=' + page
                        }
                        target="_blank"
                        rel="noreferrer"
                      >
                        NR-16, Anexo (*) — página física {page}
                      </Link>
                    ))}
                    <Link
                      href="/biblioteca/tst-tema-10-raios-x-moveis.pdf#page=1"
                      target="_blank"
                      rel="noreferrer"
                    >
                      TST, Tema 10 — página física 1
                    </Link>
                    <Link
                      href="/biblioteca/tst-tema-248-radiacoes.pdf#page=1"
                      target="_blank"
                      rel="noreferrer"
                    >
                      TST, Tema 248 — página física 1
                    </Link>
                  </Stack>
                )}
                {trafficAgent && (
                  <Alert severity="info">
                    Anexo VI: analisar exposição a acidentes ou violências
                    independentemente do local (item 3.2.1), inclusive em
                    atividades internas. A condição profissional segue o CTB;
                    outras relações jurídicas dependem dos termos previstos em
                    lei (item 2.2).{' '}
                    <Link
                      href="/biblioteca/nr16-texto-oficial-2025.pdf#page=17"
                      target="_blank"
                      rel="noreferrer"
                    >
                      NR-16, página física 17
                    </Link>{' '}
                    <Link
                      href="/biblioteca/nr16-texto-oficial-2025.pdf#page=18"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Página física 18
                    </Link>
                  </Alert>
                )}
                {motorcycle && (
                  <Stack spacing={3} sx={{ mt: 6 }}>
                    <Typography variant="subtitle2" color="text.primary">
                      Base técnica e legal — NR-16, Anexo V
                    </Typography>
                    <Link
                      href="/biblioteca/nr16-texto-oficial-2025.pdf#page=16"
                      target="_blank"
                      rel="noreferrer"
                    >
                      NR-16 — campo de aplicação e exclusões, página física 16
                    </Link>
                    <Link
                      href="/biblioteca/nr16-texto-oficial-2025.pdf#page=17"
                      target="_blank"
                      rel="noreferrer"
                    >
                      NR-16 — exclusões e laudo, página física 17
                    </Link>
                    <Typography variant="caption">
                      Redação da Portaria MTE 2.021/2025, vigente desde
                      03/04/2026. A versão de 2014, anulada, não é aplicada. As
                      exclusões decorrem dos itens 2.3 e 3.2; controles e
                      probabilidade residual não as substituem. O item 4.1 exige
                      laudo do profissional habilitado.
                    </Typography>
                  </Stack>
                )}
                {robbery && (
                  <Box>
                    <Typography variant="body2">
                      Base técnica e legal — NR-16, Anexo III
                    </Typography>
                    <Box
                      component="a"
                      href={ROBBERY_PUBLIC_SOURCE}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        display: 'block',
                        color: 'text.primary',
                        textDecoration: 'underline',
                        fontSize: 13,
                      }}
                    >
                      Atividades e condições dos itens 1–3 — página física 12
                    </Box>
                    <Typography variant="body2">
                      O item 2(a) mantém referência à Lei 7.102/1983, revogada
                      pela Lei 14.967/2024. Verificar documentação e autorização
                      no regime vigente.
                    </Typography>
                    <Box
                      component="a"
                      href="https://www.gov.br/pf/pt-br/assuntos/seguranca-privada/legislacao-normas-e-orientacoes/leis"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Polícia Federal — legislação de segurança privada
                    </Box>
                  </Box>
                )}
                {flammables && (
                  <Box>
                    <Typography variant="body2" color="text.primary">
                      Base técnica e legal — NR-16, Anexo II
                    </Typography>
                    {[
                      ['Parte geral: itens 16.6–16.8', 2],
                      ['Atividades e definições', 4],
                      ['Áreas de risco', 7],
                      ['Exceções e Quadro I', 9],
                    ].map(([label, page]) => (
                      <Box
                        key={label}
                        component="a"
                        href={`${FLAMMABLES_SOURCE}#page=${page}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{
                          display: 'block',
                          color: 'text.primary',
                          textDecoration: 'underline',
                          fontSize: 13,
                        }}
                      >
                        {label} — página física {page}
                      </Box>
                    ))}
                  </Box>
                )}
                {data.professionalReferences && (
                  <Box>
                    <Typography variant="body2" color="text.primary">
                      Referências técnicas complementares — uso opcional
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Apoio ao debate e a mecanismos específicos; não comprovam
                      os fatos desta avaliação nem equivalem a norma ou consenso
                      sobre adicional.
                    </Typography>
                    <Box
                      component="a"
                      href={data.professionalReferences.note.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        color: 'text.primary',
                        textDecoration: 'underline',
                        fontSize: 13,
                      }}
                    >
                      Consultar síntese técnica e referências
                    </Box>
                  </Box>
                )}
                {data.technicalBasis &&
                  value(
                    'Fundamentação técnica composta pelo sistema',
                    data.technicalBasis,
                  )}
                {data.conditions?.basis &&
                  value(
                    'Observações complementares informadas',
                    data.conditions.basis,
                  )}
                {data.pending?.length
                  ? value('Condições a esclarecer', data.pending.join('\n'))
                  : null}
                {data.sources &&
                  value(
                    'Fontes geradoras consideradas',
                    data.sources.join('\n') || 'Não informadas',
                  )}
                {value(
                  'Atividade real salva',
                  data.realActivity || 'Não informada',
                )}
                {value(
                  'Atividades normativas vinculadas',
                  data.normativeActivities.length
                    ? data.normativeActivities
                        .map((a) =>
                          [a.subActivity, a.description]
                            .filter(Boolean)
                            .join(' — '),
                        )
                        .join('\n')
                    : 'Nenhuma atividade normativa vinculada',
                )}
                {value(
                  'Exposição informada na avaliação',
                  data.exposure
                    ? ExposureTypeMap[data.exposure]?.name || data.exposure
                    : 'Não informada',
                )}
                {value(
                  'Probabilidade atual / residual exibida',
                  `${row.probability ?? 'Não informada'} / ${row.probabilityAfter ?? 'Não informada'}`,
                )}
                {value(
                  'Controles vinculados',
                  `EPI: ${row.epis?.length || 0} · EPC / engenharia: ${row.engs?.length || 0} · Medidas administrativas: ${row.adms?.length || 0}`,
                )}
                <Alert severity="warning">{data.limitation}</Alert>
              </Stack>
            </EsocialFormSection>
          </>
        )}
      </Stack>
    </EsocialFormSection>
  );
}
