import { Explain } from './HeatExplanation';
import { Box, Link, Typography } from '@mui/material';

function reference(file: string, page: number, label: string) {
  return (
    <Link
      color="inherit"
      underline="always"
      href={`/biblioteca/${file}.pdf#page=${page}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label}
    </Link>
  );
}

export function HeatUncertaintyGuide() {
  const nho = 'fundacentro-nho-06-2025';
  return (
    <Box sx={{ color: 'text.primary', typography: 'body2' }}>
      <Typography variant="body2">
        A coleta dispensa o preenchimento da incerteza expandida do IBUTG médio.
      </Typography>
      <Explain title="Como a incerteza do IBUTG médio é tratada? Consulte as normas">
        <Typography variant="body2">
          <strong>O que consta no certificado?</strong> A incerteza de
          calibração se refere aos resultados obtidos pelo laboratório nas
          condições de ensaio. Copiar esse valor para o IBUTG médio pode
          distorcer a avaliação. Uma estimativa individual exigiria uma memória
          de cálculo que considerasse os sensores, a resolução, a repetibilidade
          e a combinação das leituras e dos tempos de exposição.
        </Typography>
        <Typography variant="body2">
          <strong>O que as NRs exigem?</strong> Os anexos sobre calor da{' '}
          {reference(
            'nr09-texto-oficial-2026',
            16,
            'NR-9, Anexo III, item 3.3',
          )}{' '}
          e da{' '}
          {reference('nr15-texto-oficial-2025', 5, 'NR-15, Anexo 3, item 2.1')}{' '}
          remetem à 2ª edição da NHO 06 (2017) nos aspectos que especificam.
          Nenhum dos dois exige expressamente calcular a incerteza expandida
          individual do IBUTG médio. A{' '}
          {reference('nr15-texto-oficial-2025', 6, 'NR-15, Anexo 3, item 3.1')}{' '}
          exige identificar no laudo os aparelhos e os respectivos certificados
          de calibração.
        </Typography>
        <Typography variant="body2">
          <strong>Como a NHO 06 considera a incerteza?</strong> A Fundacentro,
          na 3ª edição (2025), considera a incerteza na estimativa das taxas
          metabólicas e o erro admitido nos sensores. Para trabalhadores
          aclimatizados, o SimpleSST consulta a faixa correspondente à taxa
          metabólica média e compara o IBUTG com essa faixa. Consulte o{' '}
          {reference(nho, 38, 'item 9 e a Tabela 4 (p. 37)')}, a{' '}
          {reference(nho, 39, 'continuação da tabela (p. 38)')} e o{' '}
          {reference(nho, 40, 'item 9.1, Quadro 3 (p. 39)')}. Essa faixa orienta
          decisões preventivas e não equivale a uma incerteza individual em ±
          °C.
        </Typography>
        <Typography variant="body2">
          <strong>E para não aclimatizados?</strong> O item 9 indica a Tabela 1
          para o limite de exposição. A Tabela 4 não se aplica a esse grupo. O{' '}
          {reference(nho, 43, 'item 11 (p. 42)')} também não inclui a incerteza
          expandida individual entre os elementos mínimos recomendados para o
          relatório.
        </Typography>
        <Typography variant="body2">
          <strong>Decisão do SimpleSST.</strong> O sistema não estima uma
          incerteza individual a partir do certificado ou da Tabela 4. Quando já
          existe um valor documentado com fonte, a regra preventiva interna pode
          elevar a classificação se o intervalo alcançar o limite. Essa regra é
          complementar e não altera o critério de insalubridade da NR-15.
        </Typography>
      </Explain>
    </Box>
  );
}
