import { Box } from '@mui/material';
import type { RiskInsalubritySource } from 'core/utils/risk-insalubrity';
import { nr15OperationalSupplement } from 'core/utils/nr15-operational-supplement';

export function Nr15OperationalReferences({
  risk,
}: {
  risk: RiskInsalubritySource & { id?: string };
}) {
  const review = nr15OperationalSupplement(risk);
  if (!review) return null;
  return (
    <Box sx={{ mt: 8, fontSize: 12, lineHeight: 1.6 }}>
      <Box sx={{ mb: 4, color: 'text.primary', fontWeight: 400 }}>
        NR-15 · Anexo {review.annex} ·{' '}
        {review.annex === '11'
          ? 'Identidade e aplicabilidade'
          : 'Condições da operação'}
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            lg: 'repeat(2, minmax(0, 1fr))',
          },
          gap: 6,
        }}
      >
        {review.notes.map((note) => (
          <Box
            key={note.title}
            sx={{
              minWidth: 0,
              p: 6,
              bgcolor: 'action.hover',
              borderRadius: 2,
              overflowWrap: 'anywhere',
            }}
          >
            <Box sx={{ color: 'text.primary', fontWeight: 400, mb: 2 }}>
              {note.title}
            </Box>
            <Box sx={{ color: 'text.secondary' }}>{note.text}</Box>
            <Box
              component="a"
              href={note.source.url}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'inline-block',
                mt: 3,
                color: 'text.primary',
                textDecoration: 'underline',
              }}
            >
              {note.source.label}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
