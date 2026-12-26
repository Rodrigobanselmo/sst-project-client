import { Link, Stack, Typography } from '@mui/material';

/** Official wording relevant to the permanent-exposure interpretation, not a summary of the law. */
export function CltLiteralTooltip() {
  return (
    <Stack spacing={4} sx={{ maxWidth: '420px', p: 2 }}>
      <Typography variant="body2" component="strong" sx={{ color: 'inherit' }}>CLT — art. 193, caput (trecho)</Typography>
      <Typography variant="body2" sx={{ color: 'inherit' }}>
        “[…] impliquem risco acentuado em virtude de exposição permanente do trabalhador a: […]”
      </Typography>
      <Link href="https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452compilado.htm#art193" target="_blank" rel="noreferrer" sx={{ color: 'inherit', textDecoration: 'underline' }}>
        Consultar o artigo completo — fonte oficial: Planalto
      </Link>
    </Stack>
  );
}
