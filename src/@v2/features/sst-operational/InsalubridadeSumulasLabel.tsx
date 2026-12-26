import { Link, Stack, Tooltip, Typography } from '@mui/material';

const sources = {
  47: { page: 21, text: 'O trabalho executado em condições insalubres, em caráter intermitente, não afasta, só por essa circunstância, o direito à percepção do respectivo adicional.' },
  80: { page: 29, text: 'A eliminação da insalubridade mediante fornecimento de aparelhos protetores aprovados pelo órgão competente do Poder Executivo exclui a percepção do respectivo adicional.' },
  289: { page: 94, text: 'O simples fornecimento do aparelho de proteção pelo empregador não o exime do pagamento do adicional de insalubridade. Cabe-lhe tomar as medidas que conduzam à diminuição ou eliminação da nocividade, entre as quais as relativas ao uso efetivo do equipamento pelo empregado.' },
} as const;

function Reference({ number, children }: { number: keyof typeof sources; children: React.ReactNode }) {
  const source = sources[number];
  return (
    <Tooltip describeChild arrow title={
      <Stack spacing={4} sx={{ maxWidth: '420px', p: 2 }}>
        <Typography variant="body2" component="strong" sx={{ color: 'inherit' }}>TST — Súmula {number}</Typography>
        <Typography variant="body2" sx={{ color: 'inherit' }}>“{source.text}”</Typography>
        <Link href={`/biblioteca/tst-sumulas-anexo14.pdf#page=${source.page}`} target="_blank" rel="noreferrer" sx={{ color: 'inherit', textDecoration: 'underline' }}>
          Fonte: TST — página física {source.page} (cópia na biblioteca)
        </Link>
      </Stack>
    }>
      <span>{children}</span>
    </Tooltip>
  );
}

/** One saved criterion, with an independent source tooltip for each reference. */
export function InsalubridadeSumulasLabel({ epi = false }: { epi?: boolean }) {
  return <span>Considerar <Reference number={47}>Súmula 47 do TST (intermitência)</Reference>{epi && <> e Súmulas <Reference number={80}>80</Reference> e <Reference number={289}>289 (EPI)</Reference></>}</span>;
}
