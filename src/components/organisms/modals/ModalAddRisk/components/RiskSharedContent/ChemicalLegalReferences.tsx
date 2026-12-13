import { HostedLegalSources } from './HostedLegalSources';
import { Box } from '@mui/material';
import {
  chemicalNr15Status,
  type ChemicalLegalReview,
} from 'core/utils/chemical-legal-review';

/** Independent legal scopes on the same chemical identity; never a scenario verdict. */
export function ChemicalLegalReferences({
  review,
  riskId,
}: {
  review: ChemicalLegalReview;
  riskId?: string;
}) {
  const entries = [
    {
      title: 'Insalubridade · NR-15',
      reference: review.nr15.reference,
      status: chemicalNr15Status(review),
      condition: review.nr15.condition,
      sources: review.nr15.sources,
    },
    {
      title: 'Previdência · Decreto 3.048, Anexo IV',
      reference: review.previdenciary.reference,
      status:
        review.previdenciary.status === 'CODE_IDENTIFIED'
          ? 'Código eSocial: ' + review.previdenciary.esocialCode
          : 'Sem correspondência previdenciária identificada',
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
          <HostedLegalSources
            urls={entry.sources}
            condition={entry.condition}
            code={review.previdenciary.esocialCode}
            riskId={riskId}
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
