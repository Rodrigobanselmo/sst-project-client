import { Box, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import type { IUseModalQuantity } from '../../hooks/useModalAddQuantity';
import type { calculateHeat } from 'core/utils/heat-assessment';
import { nhoDecision } from './HeatNhoResult';
import { nr15Titles } from './HeatNr15Result';

export const reviewStamp = (
  data: IUseModalQuantity['data'],
  audit?: { actorId: number; reviewedAt: string } | null,
) =>
  audit?.reviewedAt
    ? [
        data.heatActors[audit.actorId],
        new Date(audit.reviewedAt).toLocaleString('pt-BR'),
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

export function heatSummaryRows(r: ReturnType<typeof calculateHeat>) {
  const nr9 =
    !r.valid ||
    r.nr9.limit == null ||
    r.nr9.value == null ||
    r.nr9.band === 'INCONCLUSIVE'
      ? 'Avaliação preventiva pendente'
      : r.nr9.band === 'LIMIT_EXCEEDED'
        ? 'Limite de exposição ultrapassado'
        : r.nr9.band === 'ACTION_EXCEEDED'
          ? 'Nível de ação ultrapassado'
          : 'Condição aceitável pelo critério preventivo avaliado';
  return [
    ['nr15', '3.2 NR-15', nr15Titles[r.nr15.status as keyof typeof nr15Titles]],
    ['nr9', '3.3 NR-9', nr9],
    ['nho06', '3.4 NHO 06', nhoDecision(r)[0]],
  ];
}
export function HeatResultSummary({
  result: r,
  select,
}: {
  result: ReturnType<typeof calculateHeat>;
  select: (step: number, id: string) => void;
}) {
  const rows = heatSummaryRows(r);
  return (
    <Box>
      <Typography fontWeight={700}>Síntese dos resultados</Typography>
      {rows.map(([id, label, text]) => (
        <Box
          key={id}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            borderBottom: 1,
            borderColor: 'divider',
            py: 2,
            flexWrap: 'wrap',
          }}
        >
          <SActionButton
            appearance="command"
            onClick={() => select(2, id)}
            aria-label={'Consultar ' + label}
          >
            {label}
          </SActionButton>
          <Typography sx={{ flex: '1 1 220px' }}>{text}</Typography>
        </Box>
      ))}
    </Box>
  );
}
