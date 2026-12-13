import { Box } from '@mui/material';
import type { BiologicalReview } from 'core/utils/biological-review';
import { biologicalLegalEntries } from 'core/utils/biological-legal-explanations';

export function BiologicalLegalReferences({
  review,
}: {
  review: BiologicalReview;
}) {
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
      {biologicalLegalEntries(review).map((entry) => (
        <Box
          key={entry.title}
          sx={{
            py: 4,
            minWidth: 0,
          }}
        >
          <Box sx={{ color: 'text.primary', fontWeight: 400 }}>
            {entry.title}
          </Box>
          <Box sx={{ mt: 2 }}>{entry.statusLabel}</Box>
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
              {url.includes('tst.jus')
                ? 'Referência jurisprudencial · TST'
                : 'Fonte oficial · ' +
                  (url.includes('nr-15')
                    ? 'NR-15, Anexo 14'
                    : url.includes('planalto')
                      ? 'Decreto 3.048, Anexo IV'
                      : url.includes('portalin')
                        ? 'INSS — IN 128'
                        : 'Tabela 24 do eSocial')}
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}
