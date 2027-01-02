import { heatConfirmationStatus } from './heat-edit-state';
import { heatTechnicalColor } from './heat-technical-color';
import {
  ArrowForward,
  CheckCircleOutline,
  PendingOutlined,
} from '@mui/icons-material';
import { HeatNr15Result } from './HeatNr15Result';
import { Explain } from './HeatResultComparison';
import { unit } from './HeatResultTable';
import { marginText } from './HeatCriteriaPanel';
import React from 'react';
import {
  Alert,
  Box,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SCircularCheckbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';
import type { calculateHeat } from 'core/utils/heat-assessment';
import { reviewNotices } from './heat-review';
import { heatSummaryRows, reviewStamp } from './HeatResultSummary';
export const professionalParts = [
  '4.2.1 Síntese dos resultados',
  '4.2.2 Pontos de atenção para a revisão',
  '4.2.3 Revisão técnica da avaliação',
  '4.2.4 Adoção da conclusão da NR-15',
  '4.2.5 Observações do responsável técnico',
  '4.2.6 Efeitos das decisões profissionais',
];
export function HeatProfessionalReview({
  currentRevision,
  route = 0,
  measuredOn,
  data,
  setData,
  markHeatDecision,
  result: r,
  select,
  technical,
  technicalAllowed,
  legalAllowed,
  legalPending,
  readOnly,
}: Pick<IUseModalQuantity, 'data' | 'setData' | 'markHeatDecision'> & {
  currentRevision?: number;
  route?: number;
  measuredOn?: string;
  result: ReturnType<typeof calculateHeat>;
  select: (step: number, id: string) => void;
  technical: boolean;
  technicalAllowed: boolean;
  legalAllowed: boolean;
  legalPending: boolean;
  readOnly: boolean;
}) {
  const a = data.heatAssessment!;
  const prior = data.professionalReview;
  const original = data.heatOriginalMeasurement;
  const { alerts, findings, calibrationInfo, attention } = reviewNotices(a, r, measuredOn);
  const revision = !readOnly && data.heatFieldOperation === 'CORRECTION' ? currentRevision : undefined;
  const technicalAudit = revision ? original?.professionalReview?.audit : prior?.audit;
  const legalAudit = data.heatFieldOperation === 'NEW_MEASUREMENT' ? undefined : original?.heatReviewAudit;
  const changed =
    prior?.notes !== undefined
      ? prior.notes !== data.heatProfessionalNotes
      : !!data.heatProfessionalNotes;

  const technicalStatus = heatConfirmationStatus(
    technical,
    data.heatTechnicalAction === 'CONFIRM',
    !!technicalAudit, revision,
  );
  const legalStatus = r.nr15.reviewPending
    ? 'Nova revisão necessária'
    : heatConfirmationStatus(a.reviewed, legalPending, !!legalAudit, revision);
  const removeTech = !technical && !!technicalAudit;
  const removeLegal = !a.reviewed && !!legalAudit;
  const declarations = {
    data,
    setData,
    markHeatDecision,
    technical,
    technicalAllowed,
    legalAllowed,
    readOnly,
  };
  const notices = [...alerts, ...findings];
  const destinations: Record<string, [number, string]> = {
    equipment: [1, '2.1 Equipamento e calibração'],
    readings: [0, '1.3 Estabilização e medições'],
    nr15: [2, '3.2 NR-15'],
    nr9: [2, '3.3 NR-9'],
    nho06: [2, '3.4 NHO 06'],
  };
  function block(i: number, content: React.ReactNode) {
    if (route && route !== i) return null;
    return (
      <Stack data-heat-target={i} spacing={2}>
        <Typography component="h3" fontWeight={700}>
          {professionalParts[i - 1]}
        </Typography>
        {content}
      </Stack>
    );
  }
  function link(step: number, id: string, label: string) {
    return (
      <SActionButton
        appearance="command"
        endIcon={<ArrowForward fontSize="small" />}
        sx={{ alignSelf: 'flex-start', whiteSpace: 'normal', height: 'auto' }}
        onClick={() => select(step, id)}
        aria-label={'Consultar ' + label}
      >
        {label}
      </SActionButton>
    );
  }
  return (
    <Stack
      spacing={6}
      sx={{
        minWidth: 0,
        overflowWrap: 'anywhere',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {!route && (
        <Stack data-heat-target={0} spacing={2} role="status">
          {[
            {
              label: 'Revisão técnica',
              status: technicalStatus,
              audit: technicalAudit,
              confirmed: technical && data.heatTechnicalAction === 'KEEP',
            },
            {
              label: 'Adoção da conclusão da NR-15',
              status: legalStatus,
              audit: legalAudit,
              confirmed: a.reviewed && !legalPending && !r.nr15.reviewPending,
            },
          ].map(({ label, status, audit, confirmed }) => (
            <Box
              key={label}
              sx={{ borderBottom: 1, borderColor: 'divider', py: 2 }}
            >
              <Stack
                direction="row"
                flexWrap="wrap"
                justifyContent="space-between"
                gap={2}
              >
                <Typography fontWeight={700}>{label}</Typography>
                <Typography
                  fontWeight={700}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  {confirmed ? (
                    <CheckCircleOutline color="success" sx={{ fontSize: 18 }} />
                  ) : (
                    <PendingOutlined color="warning" sx={{ fontSize: 18 }} />
                  )}
                  {status}
                </Typography>
              </Stack>
              {(confirmed || audit) && (
                <Typography variant="body2">
                  {confirmed
                    ? 'Confirmação desta revisão'
                    : revision ? 'Confirmação da revisão oficial ' + revision + ' preservada' : 'Confirmação anterior'}{' '}
                  ·{' '}
                  {audit && !data.heatActors[audit.actorId]
                    ? 'Autoria indisponível · '
                    : ''}
                  {reviewStamp(data, audit) ||
                    'Dados de autoria e data indisponíveis'}
                </Typography>
              )}
            </Box>
          ))}
          {!readOnly && (removeTech || removeLegal || r.nr15.reviewPending) && (
            <Explain title="Por que é necessária uma nova confirmação?">
              {removeTech && (
                <Typography>
                  {changed
                    ? 'As observações técnicas foram alteradas.'
                    : 'A declaração técnica anterior não está marcada nesta edição.'}{' '}
                  Confira a coleta e as observações antes de confirmar
                  novamente.
                </Typography>
              )}
              {removeLegal && (
                <Typography>
                  A adoção da NR-15 permanece na revisão anterior. Confira a
                  fundamentação em 4.2.4 antes de confirmar a nova versão.
                </Typography>
              )}
              {r.nr15.reviewPending && (
                <Typography>
                  O ajuste por vestimenta exige nova revisão da NR-15.
                </Typography>
              )}
            </Explain>
          )}
        </Stack>
      )}
      {block(
        1,
        <>
          {!r.valid && (
            <Typography>
              Prévia · Confira as pendências antes de concluir.
            </Typography>
          )}
          {heatSummaryRows(r).map(([id, label, text], i) => {
            const { value, limit } = [r.nr15, r.nr9, r.nho06][i];
            const comparable =
              value != null &&
              limit != null &&
              (i !== 0 || (!r.nr15.outOfScope && !r.nr15.scopeMissing.length));
            return (
              <Box
                key={id}
                sx={{ borderBottom: 1, borderColor: 'divider', pb: 2 }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={2}
                >
                  {link(2, id, label)}
                  {comparable && (
                    <Typography variant="body2">
                      IBUTG <strong>{unit(value, '°C')}</strong> · Limite{' '}
                      {unit(limit, '°C')} ·{' '}
                      <strong>{marginText(limit - value)}</strong>
                    </Typography>
                  )}
                </Stack>
                <Typography variant="body2">
                  {i === 0 && legalPending ? 'Prévia · ' : ''}
                  {text}
                </Typography>
              </Box>
            );
          })}
          <Typography>
            Valor teto ·{' '}
            {r.nho06.ceilingExceeded
              ? 'Ultrapassado'
              : r.nho06.ceilingPending || !r.nho06.ceiling.length
                ? 'Verificação pendente'
                : 'Nenhuma ultrapassagem'}
          </Typography>
        </>,
      )}
      {block(
        2,
        <>
          <Typography>{attention}</Typography>
          {Object.entries(destinations).map(([id, [step, label]]) => {
            const group = notices.filter((x) => x.id === id);
            return group.length ? (
              <Alert
                key={id}
                severity={
                  id === 'nho06' && r.nho06.ceilingExceeded
                    ? 'error'
                    : 'warning'
                }
              >
                {group.map((x) => (
                  <Typography variant="body2" key={x.message}>
                    {x.message}
                  </Typography>
                ))}
                {link(step, id, label)}
              </Alert>
            ) : null;
          })}
          {calibrationInfo && <Typography>{calibrationInfo}</Typography>}
          {!notices.length && !r.valid && (
            <Typography>Confira as pendências da coleta antes de interpretar os resultados.</Typography>
          )}
          {link(3, 'pending', '4.1 Pendências e pontos de atenção')}
          <Explain title="O que verificar antes de confirmar?">
            <Typography>
              Confira as condições de uso do equipamento na data da coleta, a
              representatividade dos 60 minutos críticos e os ajustes
              aplicáveis. Examine as ultrapassagens e as condutas indicadas para
              cada critério.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        3,
        <>
          <Typography fontWeight={700}>{technicalStatus}</Typography>
          <HeatDeclarations {...declarations} only="technical" />
          <Explain title="O que estou confirmando ao revisar a avaliação?">
            <Typography>
              Você confirma a análise da coleta, da calibração, das condições de
              exposição e da memória de cálculo. Confira também os resultados
              preventivos e as limitações identificadas. A adoção da conclusão
              de insalubridade é uma decisão independente em 4.2.4.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        4,
        <>
          <Typography fontWeight={700}>{legalStatus}</Typography>
          <HeatNr15Result
            a={a}
            result={r}
            reviewPreview={
              a.reviewed && !legalPending && !r.nr15.reviewPending
                ? 'adopted'
                : legalAllowed && !readOnly
                  ? 'proposed'
                  : 'unavailable'
            }
          />
          {link(2, 'nr15', '3.2 Resultado NR-15 e base normativa')}
          <HeatDeclarations {...declarations} only="legal" />
          <Explain title="O que significa adotar a conclusão da NR-15?">
            <Typography>
              A adoção expressa a decisão profissional sobre o Anexo 3 para as
              condições examinadas. A classificação preventiva do risco tem
              finalidade própria. Sem a declaração marcada, salvar a ficha não
              formaliza uma nova adoção.
            </Typography>
          </Explain>
          <Explain title="Quando preciso revisar novamente?">
            <Typography>
              Se a medição, a atividade, a vestimenta ou outra condição
              relevante mudar, confira novamente a fundamentação. Verifique no
              cabeçalho quais declarações exigem nova confirmação. A revisão
              oficial anterior permanece no histórico.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        5,
        <>
          <Box>
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Observações do responsável técnico (opcional)"
              value={data.heatProfessionalNotes}
              inputProps={{ maxLength: 4000, readOnly }}
              helperText={
                readOnly
                  ? undefined
                  : 'Registre limitações e justificativas. Alterar estas observações exige nova confirmação técnica. ' +
                    data.heatProfessionalNotes.length +
                    ' / 4.000'
              }
              onChange={(e) => {
                const notes = e.target.value;
                setData((old) => ({
                  ...old,
                  heatProfessionalNotes: notes,
                  heatTechnicalAction: old.professionalReview?.audit
                    ? 'CLEAR'
                    : 'KEEP',
                }));
              }}
            />
            {changed ? (
              <Typography variant="caption">
                Alterações ainda não salvas
              </Typography>
            ) : (
              prior?.notesAudit && (
                <Typography variant="caption">
                  {reviewStamp(data, prior.notesAudit)}
                </Typography>
              )
            )}
          </Box>

          <Explain title="Quando registrar observações técnicas?">
            <Typography>
              Descreva limitações de representatividade, particularidades da
              exposição ou justificativas metodológicas. Alterar o texto exige
              nova confirmação técnica. O campo é opcional.
            </Typography>
          </Explain>
        </>,
      )}
      {block(
        6,
        <>
          <Typography>
            Revisão técnica · <strong>{technicalStatus}</strong>
          </Typography>
          <Typography>
            NR-15 · <strong>{legalStatus}</strong>
          </Typography>
          {!readOnly && (
            <Typography>
              Salvar um rascunho preserva a revisão oficial. Confira em 4.4
              as declarações que serão formalizadas na nova versão.
            </Typography>
          )}
          <Typography>
            Os vínculos em 4.3 definem a abrangência da coleta. A transferência
            do resultado para a avaliação de risco depende da aplicação em fluxo
            próprio.
          </Typography>
        </>,
      )}
    </Stack>
  );
}

export function HeatDeclarations({
  data,
  setData,
  markHeatDecision,
  technical,
  technicalAllowed,
  legalAllowed,
  readOnly,
  only,
}: Pick<IUseModalQuantity, 'data' | 'setData' | 'markHeatDecision'> & {
  only?: 'technical' | 'legal';
  technical: boolean;
  technicalAllowed: boolean;
  legalAllowed: boolean;
  readOnly: boolean;
}) {
  const a = data.heatAssessment!;
  return (
    <Box>
      {!only && (
        <Typography variant="h6">
          <Box component="strong" sx={{ color: heatTechnicalColor }}>
            Declarações independentes
          </Box>
        </Typography>
      )}
      {only !== 'legal' && (
        <FormControlLabel
          control={
            <SCircularCheckbox
              disabled={readOnly || (!technical && !technicalAllowed)}
              checked={technical}
              onChange={(e) => {
                markHeatDecision(!e.target.checked);
                const checked = e.target.checked;
                setData((old) => ({
                  ...old,
                  heatTechnicalAction: checked
                    ? 'CONFIRM'
                    : old.professionalReview?.audit
                      ? 'CLEAR'
                      : 'KEEP',
                }));
              }}
            />
          }
          label="Revisei a coleta, as condições de exposição, a memória de cálculo e os resultados da NR-9 e da NHO 06, incluindo os pontos de atenção aplicáveis."
        />
      )}
      {only !== 'technical' && (
        <FormControlLabel
          control={
            <SCircularCheckbox
              disabled={readOnly || (!a.reviewed && !legalAllowed)}
              checked={a.reviewed}
              onChange={(e) => {
                markHeatDecision();
                const checked = e.target.checked;
                setData((old) => ({
                  ...old,
                  heatAssessment: {
                    ...old.heatAssessment!,
                    reviewed: checked,
                    nr15ReviewEdition:
                      checked && a.clothing === 'POLYOLEFIN' ? 2017 : undefined,
                  },
                }));
              }}
            />
          }
          label="Revisei os elementos da avaliação e adoto a conclusão sobre insalubridade por calor do Anexo 3 da NR-15 para as condições examinadas."
        />
      )}
      {only !== 'legal' && !technicalAllowed && (
        <Typography variant="body2">
          Confira as pendências da coleta e do contexto técnico em 4.1.
        </Typography>
      )}
      {only !== 'technical' && !legalAllowed && (
        <Typography variant="body2">
          Confira a identificação, a data quando exigida e as pendências da
          NR-15 antes de adotar a conclusão.
        </Typography>
      )}
    </Box>
  );
}
