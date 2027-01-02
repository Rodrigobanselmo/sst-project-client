import { DecisionLine, type ReviewInfo } from './ImpactDecisionDetails';
import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { Explain } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatExplanation';
import type { impactReview } from './impact-navigation';

type Props = {
  info: ReviewInfo;
  withdrawalControl: ReactNode;
  entry?: { review: boolean; rev: number; adopt: boolean; at: string };
  event?: { actor: { name: string }; createdAt: string };
  official: boolean;
  readonly: boolean;
  review: boolean;
  adopt: boolean;
  eligible: boolean;
  blocked: boolean;
  applying: boolean;
  summary: ReturnType<typeof impactReview>;
  declarations: ReactNode[];
  comments: ReactNode;
};

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack
      spacing={2}
      data-field-part={title}
      sx={{
        pt: 3,
        borderTop: 1,
        borderColor: 'divider',
        color: 'text.primary',
        overflowWrap: 'anywhere',
      }}
    >
      <Typography component="h3" variant="body2" fontWeight={700}>
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

export function ImpactProfessionalReview({
  entry,
  event,
  info,
  withdrawalControl,
  official,
  readonly,
  review,
  adopt,
  eligible,
  blocked,
  applying,
  summary,
  declarations,
  comments,
}: Props) {
  const date = event?.createdAt || entry?.at;
  const previous = entry && !official;
  const issues = [
    ...summary.pending.map((x) => ({
      ...x,
      kind: x.item.id === '43' ? 'Aplicação pendente' : 'Pendência',
      critical: false,
    })),
    ...summary.alerts,
  ];
  return (
    <>
      <Part title="Pontos de atenção para a revisão">
        <Typography variant="body2">
          {summary.pending.length}{' '}
          {summary.pending.length === 1 ? 'pendência' : 'pendências'} ·{' '}
          {summary.alerts.length}{' '}
          {summary.alerts.length === 1 ? 'alerta' : 'alertas'} na ficha
        </Typography>
        {issues.map((issue, i) => (
          <Box key={i}>
            <Typography
              variant="body2"
              fontWeight={700}
              color={issue.critical ? 'error.main' : 'text.primary'}
            >
              {issue.kind} · {issue.item.number} {issue.item.title}
            </Typography>
            <Typography variant="body2">
              {issue.message === 'Revisão profissional'
                ? 'Confira a declaração técnica em 4.2.3.'
                : issue.message}
            </Typography>
          </Box>
        ))}
        {!issues.length && (
          <Typography variant="body2">
            Sem outros pontos de atenção além das declarações abaixo.
          </Typography>
        )}
        {entry ? (
          <Box>
            <Typography variant="body2" fontWeight={700}>
              Revisão oficial {entry.rev}
              {previous ? ' · preservada durante a edição' : ''}
            </Typography>
            <Typography variant="body2">
              {entry.review === true
                ? 'Revisão técnica confirmada'
                : 'Sem confirmação técnica disponível'}{' '}
              · Conclusão da NR-15 {entry.adopt ? 'adotada' : 'não adotada'}
            </Typography>
            <Typography variant="body2">
              Oficialização ·{' '}
              {event?.actor?.name || 'Responsável não disponível'} ·{' '}
              {date && Number.isFinite(Date.parse(date))
                ? new Date(date).toLocaleString('pt-BR')
                : 'Data não disponível'}
            </Typography>
          </Box>
        ) : (
          <Typography variant="body2">
            Esta medição ainda não tem revisão oficial.
          </Typography>
        )}
        {previous && (
          <Explain title="Por que conferir as declarações novamente?">
            As confirmações da revisão oficial valem para aquela versão. Confira
            separadamente as decisões da edição atual antes de oficializar a
            correção.
          </Explain>
        )}
      </Part>
      <Part title="Revisão técnica da avaliação">
        <DecisionLine info={info} kind="review" />
        {declarations[0]}
        <Explain title="O que confirmo na revisão técnica?">
          Você confirma a análise da coleta, das condições de exposição, da
          memória de cálculo e dos resultados preventivos. Essa declaração é
          necessária para oficializar a avaliação. A adoção da conclusão da
          NR-15 é independente.
        </Explain>
      </Part>
      <Part title="Adoção da conclusão da NR-15">
        <DecisionLine info={info} kind="adopt" />
        {!eligible && (
          <Typography variant="body2">
            Indisponível · sem resultado quantitativo da NR-15
          </Typography>
        )}
        {declarations[1]}
        {withdrawalControl}
        <Explain title="O que significa adotar a conclusão da NR-15?">
          Esta declaração expressa a decisão profissional sobre insalubridade
          pelo Anexo 2. Uma comparação quantitativa não substitui essa decisão.
          Deixar a declaração desmarcada não equivale a concluir pela ausência
          de insalubridade.
        </Explain>
      </Part>
      <Part title="Observações do responsável técnico">
        {comments}
        {!readonly && (
          <Typography variant="body2">
            Alterar as observações desmarca as duas declarações nesta edição. Em
            uma correção, a reversão integral pode recuperar as confirmações
            oficiais se não houve decisão manual e o contexto técnico permaneceu
            válido.
          </Typography>
        )}
      </Part>
      <Part title="Efeitos das decisões profissionais">
        <Typography fontWeight={700} variant="body2">
          {readonly
            ? 'Somente consulta'
            : official
              ? 'Medição oficializada'
              : blocked
                ? 'Oficialização pendente'
                : 'Pronta para oficialização em 4.4'}
        </Typography>
        <Typography variant="body2">
          Revisão técnica ·{' '}
          {official
            ? review
              ? 'Confirmada'
              : 'Sem confirmação'
            : info.plan.preview('review')}
          <br />
          Conclusão da NR-15 ·{' '}
          {official
            ? adopt
              ? 'Adotada'
              : 'Sem adoção'
            : info.plan.preview('adopt')}
        </Typography>
        {!readonly && !official && (
          <>
            {blocked && (
              <Typography variant="body2">
                {!review && 'Falta a revisão técnica. '}
                {info.plan.needsChoice &&
                  'Confira a adoção anterior em 4.2.4. '}
                {!!summary.filling.length &&
                  'Confira as pendências de preenchimento em 4.1. '}
                {summary.professional.some((x) => x.item.id === '44') &&
                  'Justifique a correção em 4.4. '}
                {!!summary.application.length && 'Confira a aplicação em 4.3.'}
              </Typography>
            )}
            <Typography variant="body2">
              Salvar rascunho mantém a edição sem formalizar declarações nem
              aplicar resultados. Salvar a avaliação revisada cria a revisão
              oficial {(entry?.rev ?? 0) + 1}
              {applying
                ? ' e solicita a aplicação nos destinos selecionados.'
                : ' sem aplicar resultados.'}
            </Typography>
          </>
        )}
      </Part>
    </>
  );
}
