import { Box, TextField } from '@mui/material';
import { nr16Review, type Nr16Risk } from 'core/utils/nr16-review';

export function Nr16ClassificationField({ risk }: { risk: Nr16Risk }) {
  const review = nr16Review(risk);
  return (
    <TextField
      fullWidth
      multiline
      minRows={1}
      label="Periculosidade · NR-16"
      value={
        review?.status === 'CONDITIONAL_ACTIVITY'
          ? 'Referência de 30% · condicionada à atividade e ao laudo'
          : review?.status === 'NO_SPECIFIC_ENTRY'
            ? 'Sem correspondência específica identificada nesta revisão'
            : 'Sem enquadramento NR-16 revisado'
      }
      InputProps={{ readOnly: true }}
      helperText="Referência do catálogo. O enquadramento depende da atividade, área de risco, período e laudo; ausência de revisão não significa ausência de perigo."
      sx={{
        mt: 6,
        mb: 8,
        '& .MuiInputBase-input': { fontSize: { xs: 12, sm: 14 } },
      }}
    />
  );
}
export function Nr16References({ risk }: { risk: Nr16Risk }) {
  const review = nr16Review(risk);
  if (!review) return null;
  const annex =
    review.annex === 'RAD'
      ? 'Anexo (*) · Radiações ionizantes'
      : review.annex === 'NONE'
        ? 'Correspondência e limites de aplicação'
        : 'Anexo ' + review.annex;
  return (
    <Box sx={{ mt: 8, fontSize: 12, lineHeight: 1.6 }}>
      <Box sx={{ mb: 4, fontWeight: 400, color: 'text.primary' }}>
        Periculosidade · NR-16 · {annex}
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
