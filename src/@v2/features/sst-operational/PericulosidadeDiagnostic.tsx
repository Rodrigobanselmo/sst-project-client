import {
  PericulosidadePresentation,
  periculosidadeActivityPresentation,
  withPericulosidadeCoverage,
} from 'core/utils/periculosidade-presentation';
import { Sumula364Tooltip } from './Sumula364Tooltip';
import { CltLiteralTooltip } from './CltLiteralTooltip';
import {
  isRadiationRisk,
  radiationSelections,
  RADIATION_BASIS_TEMPLATE,
} from 'core/utils/radiation-conditions';
import { selectedTrafficAgentActivity } from 'core/utils/traffic-agent-conditions';
import { Link } from '@mui/material';
import { selectedMotorcycleActivity } from 'core/utils/motorcycle-conditions';
import { periculosidadeConclusionEmphasis } from 'core/utils/periculosidade-conclusion-emphasis';
import { selectedRobberyOperations } from 'core/utils/robbery-conditions';
import { selectedFlammablesOperations } from 'core/utils/flammables-conditions';
import { selectedExplosivesOperations } from 'core/utils/explosives-operations';
import { isExplosivesLoadingActivity } from 'core/utils/explosives-loading';
import { isExplosivesPrimingActivity } from 'core/utils/explosives-priming';
import RestoreRounded from '@mui/icons-material/RestoreRounded';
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
  presentation?: PericulosidadePresentation;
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
function conclusionPresentation(p: PericulosidadePresentation) {
  return (
    <Stack spacing={6} sx={{ overflowWrap: 'anywhere' }}>
      <Typography
        variant="body2"
        component="p"
        sx={(theme) => ({
          color:
            theme.palette.mode === 'dark'
              ? theme.palette.primary.main
              : theme.palette.text.primary,
          fontWeight: 700,
        })}
      >
        {p.headline}
      </Typography>
      {p.paragraphs.map((text, index) => (
        <Typography
          key={index}
          variant="body2"
          component="p"
          sx={{ whiteSpace: 'pre-wrap' }}
        >
          {text}
        </Typography>
      ))}
      <Typography
        variant="body2"
        component="h4"
        sx={(theme) => ({
          color:
            theme.palette.mode === 'dark'
              ? theme.palette.primary.main
              : theme.palette.text.primary,
          fontWeight: 700,
        })}
      >
        Conclusão Final
      </Typography>
      <Typography variant="body2" component="p">
        {p.finalIntroduction}
      </Typography>
      {!!p.jobs.length && (
        <Box component="ul" sx={{ m: 0, pl: 10 }}>
          {p.jobs.map((job) => (
            <Typography component="li" variant="body2" key={job.id}>
              {job.sector ? `${job.name} (${job.sector})` : job.name}
            </Typography>
          ))}
        </Box>
      )}
    </Stack>
  );
}
function presentationReferences(
  paragraphs: string[],
  sources: PericulosidadePresentation['sources'],
) {
  return (
    <Stack spacing={6}>
      {paragraphs.map((text, index) => (
        <Typography
          key={index}
          component="p"
          variant="body2"
          sx={{ whiteSpace: 'pre-wrap' }}
        >
          {text}
        </Typography>
      ))}
      {sources.map((source) => (
        <Link
          key={source.url}
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ fontSize: 13 }}
        >
          {source.label}
        </Link>
      ))}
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
  onReview,
}: {
  row: Partial<IRiskData>;
  risk: IRiskFactors;
  companyId: string;
  workspaceId?: string;
  readOnly?: boolean;
  onReview?: () => void;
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
  const presentation = data?.presentation
    ? withPericulosidadeCoverage(data.presentation, jobs)
    : undefined;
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
      title="Diagnóstico de periculosidade — NR-16"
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
                        ...(supportsLiteral
                          ? [
                              {
                                value: 'CLT_193_LITERAL',
                                label: 'Leitura literal da CLT',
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
                            title={
                              value === 'CLT_193_LITERAL' ? (
                                <CltLiteralTooltip />
                              ) : (value === 'TST_364' &&
                                  !normativeFrequency) ||
                                value === 'SUMULA_NOT_REQUIRED' ? (
                                <Sumula364Tooltip
                                  note={unavailable ? sumulaTooltip : undefined}
                                />
                              ) : (
                                ''
                              )
                            }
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
                  usuário e data aparece em Dados da avaliação — consulta.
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
                {onReview && (
                  <SActionButton
                    glassRelief
                    disabled={readOnly || choiceBusy}
                    onClick={onReview}
                  >
                    Revisar avaliação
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
              ) : presentation ? (
                conclusionPresentation(presentation)
              ) : (
                <Typography variant="body2">
                  Os elementos técnicos disponíveis ainda não permitem emitir a
                  conclusão da avaliação.
                </Typography>
              )}
            </EsocialFormSection>
            {presentation && (
              <>
                <EsocialFormSection
                  title="Base técnica e legal"
                  expanded={basisExpanded}
                  onChange={setBasisExpanded}
                >
                  {presentationReferences(
                    presentation.basisParagraphs,
                    presentation.sources,
                  )}
                </EsocialFormSection>
                {!!presentation.complementarySources.length && (
                  <EsocialFormSection title="Referências técnicas complementares">
                    {presentationReferences(
                      presentation.complementaryParagraphs,
                      presentation.complementarySources,
                    )}
                  </EsocialFormSection>
                )}
              </>
            )}
            <EsocialFormSection title="Dados da avaliação — consulta">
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
                  periculosidadeActivityPresentation(data.realActivity || 'Não informada'),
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
