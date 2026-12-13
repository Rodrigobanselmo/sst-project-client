import { Box } from '@mui/material';
import type { PhysicalReview } from 'core/utils/physical-review';

/** Independent legal scopes on the same physical identity; never a scenario verdict. */
export function PhysicalLegalReferences({
  review,
}: {
  review: PhysicalReview;
}) {
  const entries = [
    {
      title: 'Insalubridade · NR-15',
      reference: review.nr15.reference,
      status:
        review.nr15.status === 'LISTED'
          ? 'Grau de referência: ' +
            (review.nr15.referenceDegree === 'MAX' ? '40%' : '20%')
          : 'Sem enquadramento específico para a descrição cadastrada',
      condition: review.nr15.condition,
      sources: [review.nr15.source],
    },
    {
      title: 'Previdência · Decreto 3.048, Anexo IV',
      reference: review.previdenciary.reference,
      status:
        review.previdenciary.status === 'LISTED'
          ? 'Código eSocial: ' + review.previdenciary.esocialCode
          : 'Sem correspondência previdenciária específica',
      condition: review.previdenciary.condition,
      sources: review.previdenciary.sources,
    },
  ];
  return (
    <Box
      sx={{
        mt: 6,
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          lg: 'repeat(2, minmax(0, 1fr))',
        },
        columnGap: 8,
        fontSize: 12,
        lineHeight: 1.5,
        overflowWrap: 'anywhere',
      }}
    >
      {entries.map((entry) => (
        <Box key={entry.title} sx={{ py: 4, minWidth: 0 }}>
          <Box sx={{ color: 'text.primary', fontWeight: 400 }}>
            {entry.title}
          </Box>
          <Box sx={{ mt: 2 }}>{entry.status}</Box>
          {entry.reference && (
            <Box sx={{ mt: 2, color: 'text.secondary' }}>{entry.reference}</Box>
          )}
          <Box sx={{ mt: 2, color: 'text.secondary' }}>{entry.condition}</Box>
          {entry.sources.map((url) => (
            <Box
              component="a"
              key={url}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'block',
                mt: 2,
                color: 'text.primary',
                textDecoration: 'underline',
              }}
            >
              Fonte oficial ·{' '}
              {url.includes('nr-15')
                ? 'NR-15'
                : url.includes('planalto')
                  ? 'Decreto 3.048, Anexo IV'
                  : 'Tabela 24 do eSocial'}
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}
