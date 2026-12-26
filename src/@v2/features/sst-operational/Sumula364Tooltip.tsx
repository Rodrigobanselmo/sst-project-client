import { Link, Stack, Typography } from '@mui/material';

export function Sumula364Tooltip({ note }: { note?: string }) {
  return (
    <Stack spacing={4} sx={{ maxWidth: '420px', p: 2 }}>
      <Typography variant="body2" component="strong" sx={{ color: 'inherit' }}>TST — Súmula 364, item I (trecho)</Typography>
      <Typography variant="body2" sx={{ color: 'inherit' }}>
        “Tem direito ao adicional de periculosidade o empregado exposto permanentemente ou que, de forma intermitente, sujeita-se a condições de risco.”
      </Typography>
      <Typography variant="body2" sx={{ color: 'inherit' }}>
        Em síntese, o item também ressalva o contato fortuito e a exposição habitual por tempo extremamente reduzido.
      </Typography>
      {note && <Typography variant="body2" sx={{ color: 'inherit' }}>{note}</Typography>}
      <Link href="/biblioteca/tst-sumulas-anexo14.pdf#page=124" target="_blank" rel="noreferrer" sx={{ color: 'inherit', textDecoration: 'underline' }}>
        Consultar o item completo — TST, página física 124 (cópia na biblioteca)
      </Link>
    </Stack>
  );
}
