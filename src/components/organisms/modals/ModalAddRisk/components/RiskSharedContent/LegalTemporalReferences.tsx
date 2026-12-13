import { HostedLegalSources } from './HostedLegalSources';
import { useState } from 'react';
import { Box } from '@mui/material';
import { SstDateField } from '@v2/features/sst-operational/SstDateField';
import {
  displayLegalDate,
  legalPeriodAt,
  legalTemporalReview,
} from 'core/utils/legal-temporality';
import type { RiskInsalubritySource } from 'core/utils/risk-insalubrity';
export function LegalTemporalReferences({
  risk,
}: {
  risk: RiskInsalubritySource & { id?: string };
}) {
  const review = legalTemporalReview(risk);
  const [date, setDate] = useState('');
  const [valid, setValid] = useState(true);
  if (!review) return null;
  const active = valid && date ? legalPeriodAt(review.periods, date) : null;
  return (
    <Box
      sx={{
        mt: 8,
        fontSize: 12,
        lineHeight: 1.5,
        color: 'text.secondary',
        overflowWrap: 'anywhere',
      }}
    >
      <Box sx={{ color: 'text.primary', fontWeight: 400, mb: 3 }}>
        Observações previdenciárias e temporalidade
      </Box>
      <Box sx={{ mb: 4 }}>
        Manual INSS de 2018: fonte histórica, confrontada com a legislação
        posterior. As referências abaixo não atribuem automaticamente adicional,
        código eSocial ou direito ao benefício. As regras trabalhistas
        permanecem independentes.
      </Box>
      {!!review.periods.length && (
        <>
          <Box sx={{ maxWidth: 360, my: 6 }}>
            <SstDateField
              label="Data da exposição para consultar a referência"
              value={date}
              onChange={setDate}
              onValidityChange={setValid}
              helperText="Consulta de referência; não altera as datas ou medições do cenário."
              size="small"
            />
          </Box>
          {active && (
            <Box role="status" sx={{ mb: 4, color: 'text.primary' }}>
              Referência para {displayLegalDate(date)}: {active.criterion}{' '}
              {active.method}
            </Box>
          )}
          <Box sx={{ overflowX: 'auto', mb: 6 }}>
            <Box
              component="table"
              sx={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left',
                '& th, & td': {
                  p: 4,
                  verticalAlign: 'top',
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                },
                '& th': { color: 'text.primary', fontWeight: 400 },
              }}
            >
              <caption style={{ textAlign: 'left', marginBottom: 8 }}>
                Referências previdenciárias por período ·{' '}
                {review.kind === 'NOISE'
                  ? 'ruído contínuo ou intermitente'
                  : 'agentes biológicos'}
              </caption>
              <thead>
                <tr>
                  <th>Período da exposição</th>
                  <th>Critério</th>
                  <th>Método e observações</th>
                </tr>
              </thead>
              <tbody>
                {review.periods.map((p, i) => (
                  <tr
                    key={i}
                    style={
                      active === p
                        ? { outline: '1px solid currentColor' }
                        : undefined
                    }
                  >
                    <td>
                      {p.start ? displayLegalDate(p.start) : 'Início histórico'}{' '}
                      até {p.end ? displayLegalDate(p.end) : 'atual'}
                    </td>
                    <td>{p.criterion}</td>
                    <td>{p.method}</td>
                  </tr>
                ))}
              </tbody>
            </Box>
          </Box>
        </>
      )}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
          gap: 6,
        }}
      >
        {review.notes.map((n, i) => (
          <Box key={i} sx={{ minWidth: 0 }}>
            <Box sx={{ color: 'text.primary', mb: 1 }}>{n.title}</Box>
            <Box>{n.text}</Box>
            <HostedLegalSources
              urls={[n.source.url]}
              context={n.text}
              kind={review.kind}
            />
          </Box>
        ))}
      </Box>
      <Box sx={{ mt: 5 }}>
        {review.sources.map((s) => (
          <HostedLegalSources
            key={s.url}
            urls={[s.url]}
            kind={review.kind}
            context={
              review.kind === 'CHEMICAL'
                ? 'arts. 297 e art. 298'
                : review.kind === 'BIOLOGICAL'
                  ? 'art. 299'
                  : review.kind === 'VIBRATION'
                    ? 'art. 296'
                    : review.kind === 'NOISE' || review.kind === 'IMPACT_NOISE'
                      ? 'art. 292'
                      : 'art. 289'
            }
          />
        ))}
      </Box>
    </Box>
  );
}
