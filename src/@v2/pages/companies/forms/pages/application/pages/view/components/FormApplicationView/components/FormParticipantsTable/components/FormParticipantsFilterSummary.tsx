import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SPaper } from '@v2/components/atoms/SPaper/SPaper';
import { SText } from '@v2/components/atoms/SText/SText';
import { getResponseRateBarColor } from '@v2/models/form/helpers/form-participants-response-rate-colors';
import type { IFormParticipantsAdherenceEvolutionModel } from '@v2/models/form/models/form-participants/form-participants-adherence-evolution.model';
import type { IFormParticipantsFilterSummary } from '@v2/models/form/models/form-participants/form-participants-browse.model';
import { RECORTE_DIAGNOSTIC_FILTER_EVOLUTION_UNAVAILABLE_MESSAGE } from '@v2/models/form/helpers/form-participants-diagnostic-group-filters';
import { Box, LinearProgress, Typography } from '@mui/material';
import dynamic from 'next/dynamic';

const FormParticipantsAdherenceEvolutionChart = dynamic(
  () =>
    import('./FormParticipantsAdherenceEvolutionChart').then(
      (mod) => mod.FormParticipantsAdherenceEvolutionChart,
    ),
  { ssr: false },
);

type Props = {
  unframed?: boolean;
  summary: IFormParticipantsFilterSummary;
  isLoading?: boolean;
  evolution?: IFormParticipantsAdherenceEvolutionModel;
  evolutionLoading?: boolean;
  evolutionError?: boolean;
  hideEvolutionForGroupFilter?: boolean;
};

export const FormParticipantsFilterSummary = ({
  summary,
  unframed = false,
  isLoading,
  evolution,
  evolutionLoading,
  evolutionError,
  hideEvolutionForGroupFilter,
}: Props) => {
  const pct = summary.responseRatePercent;
  const barPct = Math.min(100, Math.max(0, pct));
  const barColor = getResponseRateBarColor(pct);
  const showEvolutionChart =
    !evolutionLoading &&
    !evolutionError &&
    !!evolution &&
    evolution.series.length > 0 &&
    (evolution.totalParticipants > 0 || !!summary.hasUnidentifiedResponses);

  return (
    <SPaper
      className={unframed ? undefined : 'polished-form-panel'}
      sx={{
        px: 2.5,
        pt: 2,
        pb: 2,
        mb: 2,
        borderRadius: 2,
        border: '2px solid',
        borderColor: 'divider',
        backgroundColor: 'transparent',
        backgroundImage: 'none',
        ...(unframed && {
          border: 0,
          borderRadius: 0,
          boxShadow: 'none',
          WebkitBoxShadow: 'none',
          px: 0,
        }),
      }}
    >
      <Typography
        variant="subtitle1"
        fontWeight={600}
        color="text.secondary"
        sx={{ mb: 1 }}
      >
        Resumo do recorte filtrado
      </Typography>
      {summary.hasUnidentifiedResponses && (
        <SText color="text.secondary" sx={{ mb: 2 }}>
          Link compartilhado: o acompanhamento inclui envios sem identificação.
          A taxa compara respostas recebidas ao público previsto; não identifica
          funcionários nem garante respondentes únicos. O saldo indica respostas
          para atingir o público previsto.
        </SText>
      )}
      {summary.responseTrackingUnavailable ? (
        <SText color="text.secondary">
          As respostas sem identificação não podem ser atribuídas a este filtro.
          Remova os filtros para acompanhar o total da campanha.
        </SText>
      ) : isLoading ? (
        <SText color="text.secondary">Carregando indicadores…</SText>
      ) : summary.hasUnidentifiedResponses &&
        summary.totalParticipants === 0 ? (
        <Box textAlign="center">
          <Typography variant="h5" color="text.primary">
            {summary.respondedCount} respostas recebidas
          </Typography>
          <SText color="text.secondary">
            Sem estimativa de público para este recorte. A estimativa geral pode
            ser definida na edição da campanha.
          </SText>
        </Box>
      ) : (
        <Box maxWidth={760} mx="auto">
          <Typography
            variant="body2"
            textAlign="center"
            color={unframed ? 'text.secondary' : 'warning.main'}
            fontWeight={700}
            mb={0.75}
          >
            Taxa de resposta no recorte
          </Typography>
          <Box width="100%">
            <LinearProgress
              variant="determinate"
              value={barPct}
              sx={{
                height: 28,
                borderRadius: 14,
                backgroundColor: 'action.selected',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: barColor,
                  borderRadius: 14,
                },
              }}
            />
            <Typography
              textAlign="center"
              mt={1}
              sx={{
                color: barColor,
                fontWeight: 800,
                fontSize: { xs: '2rem', sm: '2.35rem' },
                lineHeight: 1.15,
              }}
            >
              {pct.toLocaleString('pt-BR', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 1,
              })}
              %
            </Typography>
            <Typography
              variant="body2"
              textAlign="center"
              color="text.secondary"
              mt={0.5}
            >
              Total: {summary.totalParticipants} participantes |{' '}
              {summary.hasUnidentifiedResponses
                ? 'Respostas recebidas:'
                : 'Responderam:'}{' '}
              {summary.respondedCount} |{' '}
              {summary.hasUnidentifiedResponses
                ? 'Saldo para o público previsto:'
                : 'Não responderam:'}{' '}
              {summary.notRespondedCount}
            </Typography>
          </Box>
          <SFlex gap={3} flexWrap="wrap" justifyContent="center" mt={1.25}>
            <Box textAlign="center">
              <SText fontSize={11} color="text.secondary">
                Participantes
              </SText>
              <Typography variant="h6" component="span" color="text.primary">
                {summary.totalParticipants}
              </Typography>
            </Box>
            <Box textAlign="center">
              <SText fontSize={11} color="text.secondary">
                {summary.hasUnidentifiedResponses
                  ? 'Respostas recebidas'
                  : 'Responderam'}
              </SText>
              <Typography
                variant="h6"
                component="span"
                color="success.main"
                sx={
                  unframed
                    ? {
                        color: (theme) =>
                          theme.palette.success[
                            theme.palette.mode === 'dark' ? 'light' : 'dark'
                          ],
                      }
                    : undefined
                }
              >
                {summary.respondedCount}
              </Typography>
            </Box>
            <Box textAlign="center">
              <SText fontSize={11} color="text.secondary">
                {summary.hasUnidentifiedResponses
                  ? 'Saldo para o público previsto'
                  : 'Não responderam'}
              </SText>
              <Typography variant="h6" component="span" color="text.secondary">
                {summary.notRespondedCount}
              </Typography>
            </Box>
          </SFlex>
        </Box>
      )}

      <Box mt={isLoading ? 1.5 : 2.25}>
        <Typography
          variant="subtitle2"
          fontWeight={700}
          color="text.primary"
          textAlign="center"
          sx={{ mb: 0.5 }}
        >
          Evolução da adesão
        </Typography>
        {evolution?.responseTrackingUnavailable ? (
          <SText color="text.secondary" textAlign="center">
            Evolução indisponível neste filtro: os envios não identificam o
            respondente.
          </SText>
        ) : hideEvolutionForGroupFilter ? (
          <SText color="text.secondary" textAlign="center">
            {RECORTE_DIAGNOSTIC_FILTER_EVOLUTION_UNAVAILABLE_MESSAGE}
          </SText>
        ) : evolutionLoading ? (
          <SText color="text.secondary" textAlign="center">
            Carregando evolução…
          </SText>
        ) : evolutionError ? (
          <SText color="text.secondary" textAlign="center">
            Não foi possível carregar a evolução da adesão.
          </SText>
        ) : evolution &&
          evolution.totalParticipants === 0 &&
          !summary.hasUnidentifiedResponses ? (
          <SText color="text.secondary" textAlign="center">
            Nenhum participante no recorte atual.
          </SText>
        ) : showEvolutionChart && evolution ? (
          <>
            <FormParticipantsAdherenceEvolutionChart evolution={evolution} />
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              textAlign="center"
              mt={0.75}
            >
              {summary.hasUnidentifiedResponses
                ? 'Evolução das respostas recebidas. A taxa geral utiliza a estimativa informada na campanha.'
                : 'Evolução calculada com base nos participantes atuais do recorte.'}
            </Typography>
          </>
        ) : (
          <SText color="text.secondary" textAlign="center">
            Sem dados de evolução para o período da campanha.
          </SText>
        )}
      </Box>
    </SPaper>
  );
};
