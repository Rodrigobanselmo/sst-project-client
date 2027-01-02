import { Box, Stack, Typography } from '@mui/material';
import { Explain } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatExplanation';
import { HeatResultShortcut as Shortcut } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatResultShortcut';
import { type impactReview } from './impact-navigation';

type Summary = ReturnType<typeof impactReview>;
type Issue = Summary['pending'][number];
const quantity = (n: number, one: string, many: string) =>
  n + ' ' + (n === 1 ? one : many);

export function ImpactReview({
  summary,
  official,
  applying,
  compact,
  jump,
}: {
  summary: Summary;
  official: boolean;
  applying: boolean;
  compact: boolean;
  jump: (id: number, key: string, origin: string) => void;
}) {
  const { pending, alerts, filling, professional, application } = summary;
  const total =
    quantity(pending.length, 'pendência', 'pendências') +
    ' · ' +
    quantity(alerts.length, 'alerta', 'alertas');
  const blocked = filling.length + professional.length;
  const status = official
    ? 'Medição oficial'
    : blocked
      ? 'Oficialização pendente · ' +
        quantity(blocked, 'item a conferir', 'itens a conferir')
      : 'Sem pendências para oficialização';
  function group(
    title: string,
    issues: (Issue & { kind?: string; critical?: boolean })[],
    empty: string,
  ) {
    return (
      <Stack
        spacing={2}
        data-field-part={compact ? undefined : title}
        sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}
      >
        <Typography fontWeight={700}>
          {title} · {issues.length}
        </Typography>
        {!issues.length && <Typography variant="body2">{empty}</Typography>}
        {issues.map(({ item, message, kind, critical }, i) => {
          const origin = (kind ? 'alert-' : 'issue-') + item.id + '-' + i;
          return (
            <Box key={origin} data-shortcut={origin}>
              <Typography variant="body2" fontWeight={700}>
                <Box
                  component="span"
                  sx={{
                    display: 'inline-block',
                    borderRadius: '50%',
                    width: 8,
                    height: 8,
                    mr: 1,
                    bgcolor:
                      critical || kind === 'Ultrapassagem de limite'
                        ? 'error.main'
                        : kind
                          ? 'warning.main'
                          : 'text.secondary',
                  }}
                />
                {kind ? kind + ' · ' : ''}
                {item.number} {item.title}
              </Typography>
              <Typography variant="body2">
                {message === 'Revisão profissional'
                  ? 'Confira a avaliação preventiva e a declaração profissional.'
                  : message === 'Justificativa da correção'
                    ? 'Descreva o motivo da correção antes de oficializar.'
                    : message}
              </Typography>
              {!compact && (
                <Shortcut
                  label={
                    'Conferir ' +
                    (item.id === '13'
                      ? 'equipamento'
                      : ['32', '33', '35'].includes(item.id)
                        ? item.title
                        : item.title.toLocaleLowerCase('pt-BR')) +
                    ' em ' +
                    item.number
                  }
                  onClick={() => jump(Number(item.id), message, origin)}
                />
              )}
            </Box>
          );
        })}
      </Stack>
    );
  }
  return (
    <Stack
      spacing={3}
      sx={{ color: 'text.primary', overflowWrap: 'anywhere' }}
      data-field-part={compact ? 'Conferência das pendências' : undefined}
    >
      <Box>
        <Typography fontWeight={700}>{total}</Typography>
        <Typography variant="body2">{status}</Typography>
        {!!application.length && (
          <Typography variant="body2">
            Aplicação bloqueada até a definição da classificação preventiva.
          </Typography>
        )}
      </Box>
      {compact && !!pending.length && group('Pendências', pending, '')}
      {!compact &&
        group(
          'Pendências de preenchimento',
          filling,
          'Sem pendências de preenchimento.',
        )}
      {group('Alertas técnicos', alerts, 'Sem alertas técnicos.')}
      {!compact &&
        group(
          'Revisão profissional',
          professional,
          'Revisão preventiva confirmada. A adoção da conclusão da NR-15 é independente.',
        )}
      {!compact &&
        applying &&
        group(
          'Pendências de aplicação',
          application,
          'Sem impedimento de classificação para aplicar. Confira os destinos em 4.3.',
        )}
      {!compact && (
        <Stack spacing={1}>
          <Explain title="Qual é a diferença entre pendência e alerta técnico?">
            Uma pendência indica o que falta para a ação correspondente. Um
            alerta orienta a análise e, por si só, não impede salvar. Um alerta
            de segurança exige atenção imediata.
          </Explain>
          <Explain title="Uma ultrapassagem impede a oficialização?">
            A ultrapassagem é um resultado da comparação. Ela não impede, por si
            só, a oficialização nem substitui a conclusão profissional.
          </Explain>
          <Explain title="Por que a aplicação pode ficar indisponível?">
            Vincular não aplica resultados. Quando há destinos selecionados para
            aplicação, é necessária uma classificação preventiva disponível.
            Confira o critério em 3.5 e os destinos em 4.3.
          </Explain>
          <Explain title="O que falta para concluir a revisão?">
            {status}. Confira a coleta e os equipamentos, a declaração
            preventiva em 4.2 e, em correções, a justificativa em 4.4. Salvar um
            rascunho não oficializa a medição.
          </Explain>
        </Stack>
      )}
    </Stack>
  );
}
