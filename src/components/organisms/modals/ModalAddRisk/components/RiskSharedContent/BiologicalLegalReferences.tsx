import { HostedLegalSources } from './HostedLegalSources';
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
          <HostedLegalSources
            urls={entry.sources}
            condition={entry.condition}
            code={review.esocialCode}
            riskId={review.identity.id}
            scope={
              entry.title.startsWith('Insalubridade') ? 'nr15' : 'previdenciary'
            }
            context={entry.reference || entry.condition}
          />
        </Box>
      ))}
    </Box>
  );
}
