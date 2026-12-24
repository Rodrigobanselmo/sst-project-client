import { electricityWizardStepError } from './electricity-wizard-flow';
import { Alert, Stack, Typography } from '@mui/material';
import { normalizeElectricityConditionsDraft } from 'core/utils/electricity-conditions';
import {
  evaluateElectricalConditions,
  electricalTechnicalBasis,
} from 'core/utils/electricity-evaluation';

/** Draft-only technical preview. No request, persistence, or interpretation mutation. */
export function ElectricityReview({ value, data }: { value: any; data: any }) {
  const error = electricityWizardStepError(2, value);
  if (error) return <Alert severity="warning">{error}</Alert>;
  const activities = value.activities || [];
  const conditions = normalizeElectricityConditionsDraft(
    value.electricityConditions,
    activities,
  );
  const hypotheses = evaluateElectricalConditions(
    activities,
    conditions,
    data.exposure,
  );
  const sources =
    data.occupationalRiskData?.generateSources || data.generateSources || [];
  const pending = [
    ...new Set([
      ...(!value.realActivity?.trim() ? ['Descrever a atividade real.'] : []),
      ...(!sources.length ? ['Detalhar a fonte geradora.'] : []),
      ...hypotheses.flatMap((h) => h.pending),
    ]),
  ];
  const confirmed = hypotheses.some((h) => h.status === 'CHARACTERIZED');
  const excluded =
    hypotheses.length > 0 &&
    hypotheses.every((h) => h.status === 'NOT_CHARACTERIZED');
  const contextMissing = !value.realActivity?.trim() || !sources.length;
  const headline =
    confirmed && !contextMissing
      ? 'As condições avaliadas caracterizam periculosidade por eletricidade.'
      : excluded && !contextMissing
        ? 'As condições avaliadas não caracterizam as hipóteses de periculosidade selecionadas.'
        : 'Os dados ainda não permitem concluir o enquadramento ou a descaracterização da periculosidade por eletricidade.';
  const choice =
    data.occupationalRiskData?.activities?.periculosidadeInterpretation;
  const professional = choice?.mode === 'PROFESSIONAL';
  return (
    <Stack spacing={6}>
      {value.electricityConditions?.basis?.trim() && (
        <Stack spacing={3}>
          <Typography component="h3" fontWeight={400}>
            Observações complementares
          </Typography>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {value.electricityConditions.basis}
          </Typography>
        </Stack>
      )}
      <Typography component="h3" fontWeight={400}>
        Revisão das condições elétricas — prévia não salva
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Critério preservado:{' '}
        {professional
          ? 'posicionamento técnico próprio'
          : 'enquadramento pela NR-16'}
        . O item 3 do Anexo 4 trata a exposição intermitente; a navegação não
        muda o critério nem a conclusão personalizada.
      </Typography>
      <Typography
        variant="body2"
        sx={(theme) => ({
          fontWeight: 700,
          color:
            theme.palette.mode === 'dark' ? 'primary.main' : 'text.primary',
        })}
      >
        {professional
          ? 'Posicionamento técnico próprio mantido para revisão em Diagnósticos.'
          : headline}
      </Typography>
      {choice?.customConclusion && (
        <Alert severity="info">
          Conclusão personalizada preservada: {choice.customConclusion}
        </Alert>
      )}
      {professional && (
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
          {choice.professionalBasis || 'Fundamentação própria não informada.'}
        </Typography>
      )}
      {!!pending.length && (
        <Stack spacing={3}>
          <Typography component="h3" fontWeight={400}>
            Pendências das condições técnicas
          </Typography>
          {pending.map((text) => (
            <Typography variant="body2" key={text}>
              {text}
            </Typography>
          ))}
        </Stack>
      )}
      {hypotheses
        .flatMap((h) => h.reasons)
        .map((text, index) => (
          <Typography variant="body2" key={index}>
            {text}
          </Typography>
        ))}
      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
        {electricalTechnicalBasis(activities, conditions, data.exposure)}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Esta prévia avalia as condições declaradas. O resultado completo, os
        cargos abrangidos e o critério profissional permanecem em Diagnósticos
        após salvar; não foram atribuídos fatos ausentes nem alterada a
        interpretação existente.
      </Typography>
    </Stack>
  );
}
