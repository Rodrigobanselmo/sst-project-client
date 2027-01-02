import { Box, Stack, Typography } from '@mui/material';
import { Explain } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatExplanation';
import { HeatResultShortcut as Shortcut } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/HeatResultShortcut';
import { type assess, fmt, grades } from 'core/utils/impact-assessment';

type Result = ReturnType<typeof assess>;
export function relevant(page: number, message: string) {
  if (page === 32)
    return !/^(NHO 01|Mais de 10\.000|Complete a contagem|Confira as leituras Linear Peak)/.test(
      message,
    );
  if (page === 33)
    return !/^(NR-15|Confira o circuito e as leituras da NR-15)/.test(message);
  return true;
}

function Reading({
  label,
  value,
  unit,
  limit,
  action,
  available,
}: {
  label: string;
  value: number;
  unit: string;
  limit: number;
  action?: number;
  available: boolean;
}) {
  if (!available)
    return <Typography>{label} · Dados insuficientes para comparar</Typography>;
  const delta = value - limit;
  return (
    <Box>
      <Typography fontWeight={700}>
        {label} · {fmt(value)} {unit} · Limite de {fmt(limit)} {unit}
      </Typography>
      <Typography variant="body2">
        <Box
          component="span"
          sx={{
            display: 'inline-block',
            width: 7,
            height: 7,
            borderRadius: '50%',
            mr: 1,
            bgcolor:
              delta > 0
                ? 'error.main'
                : delta === 0 || (action != null && value >= action)
                  ? 'warning.main'
                  : 'success.main',
          }}
        />
        {delta === 0
          ? 'Igual ao limite'
          : (fmt(Math.abs(delta)) === '0'
              ? 'Menos de 0,001'
              : fmt(Math.abs(delta))) +
            ' dB ' +
            (delta > 0 ? 'acima' : 'abaixo') +
            ' do limite'}
      </Typography>
    </Box>
  );
}

export function ImpactSummary({
  page,
  r,
  nr,
  nho,
  unit,
  pending,
  adopt,
  adoptionPreview,
  official,
}: {
  page: number;
  r: Result;
  nr: boolean;
  nho: boolean;
  unit: string;
  pending: boolean;
  review: boolean;
  adopt: boolean;
  adoptionPreview?: string;
  official: boolean;
}) {
  if (![31, 32, 33, 34, 35, 42, 44].includes(page)) return null;
  const showNR = nr && page !== 33,
    showNHO = nho && page !== 32;
  const available = (showNR && r.na) || (showNHO && r.nb);
  const state = (checked: boolean) =>
    checked
      ? official
        ? 'Confirmada na medição oficial'
        : 'Marcada nesta edição'
      : 'Pendente';
  return (
    <Stack spacing={2} sx={{ color: 'text.primary' }}>
      <Stack spacing={1} data-field-part="Síntese dos resultados">
        <Typography variant="body2">
          {!available
            ? 'Dados insuficientes'
            : pending
              ? 'Resultado preliminar · há pendências na avaliação'
              : 'Resultado disponível'}
        </Typography>
        {showNR && (
          <Reading
            label="NR-15"
            unit={unit}
            value={r.a}
            limit={r.lt}
            available={!!r.na}
          />
        )}
        {showNHO && (
          <Reading
            label={
              'NHO 01 · Linear Peak' +
              (Number.isFinite(r.n) ? ' · ' + fmt(r.n) + ' impactos/dia' : '')
            }
            unit="dB"
            value={r.b}
            limit={r.np}
            action={r.np - 3}
            available={!!r.nb}
          />
        )}
        {[35, 42, 44].includes(page) && (
          <Typography fontWeight={700}>
            PGR · {grades[r.level]} · Critério utilizado · {r.source}
          </Typography>
        )}
      </Stack>
      {page === 32 && (
        <Stack data-field-part="Situação da revisão" spacing={1}>
          {showNR && (
            <Typography fontWeight={700}>
              Adoção da conclusão de insalubridade ·{' '}
              {adoptionPreview ?? state(adopt)}
            </Typography>
          )}
        </Stack>
      )}
    </Stack>
  );
}

const help: Record<number, [string, string]> = {
  13: [
    'O que conferir no equipamento?',
    'Confira o medidor, o calibrador e a compatibilidade dos circuitos com as leituras de cada critério.',
  ],
  14: [
    'Como conferir a sequência de impactos?',
    'Compare a duração de cada evento e o intervalo entre eventos. A ficha verifica duração inferior a um segundo e intervalo superior a um segundo.',
  ],
  15: [
    'Por que separar os circuitos?',
    'A comparação da NR-15 depende do circuito escolhido. A NHO 01 utiliza as leituras Linear Peak e a contagem diária.',
  ],
  16: [
    'Como conferir o total diário?',
    'Confira a contagem ou estimativa de cada situação antes de somar os impactos da jornada. Evite contar o mesmo evento duas vezes.',
  ],
  17: [
    'O que comparar nas verificações?',
    'Confira a integridade do equipamento, a bateria e a diferença entre as leituras inicial e final. A ficha sinaliza variações superiores a 1 dB.',
  ],
  21: [
    'Como avaliar a representatividade?',
    'Verifique se as situações medidas refletem a atividade real e se a posição de medição corresponde à exposição junto ao ouvido.',
  ],
  22: [
    'Por que fundamentar a proteção?',
    'A indicação de proteção adequada exige fundamentação. O alerta de segurança e a comparação com o limite são verificações distintas.',
  ],
  31: [
    'Como ler a memória de cálculo?',
    'Confira as leituras por situação. Cada critério usa seu maior nível medido. A contagem diária compõe o limite variável da NHO 01.',
  ],
  32: [
    'Como interpretar a comparação da NR-15?',
    'O maior nível é comparado com o limite do circuito utilizado. Igualar o limite é diferente de ultrapassá-lo. A comparação quantitativa não confirma a conclusão de insalubridade.',
  ],
  33: [
    'Como a contagem influencia o limite?',
    'A soma diária de impactos determina o limite variável Np. O nível de ação fica 3 dB abaixo de Np. O valor teto é verificado separadamente.',
  ],
  34: [
    'Por que os resultados podem divergir?',
    'Os circuitos e as referências de comparação são diferentes. Confira cada leitura com seu próprio limite antes de examinar a classificação preventiva.',
  ],
  35: [
    'Como interpretar a classificação do PGR?',
    'Confira a política da empresa e o critério efetivamente utilizado. A classificação preventiva é independente da adoção da conclusão de insalubridade.',
  ],
  43: [
    'Qual a diferença entre vincular e aplicar?',
    'O vínculo define a abrangência da ficha. A aplicação identifica os destinos que receberão o resultado da medição.',
  ],
  44: [
    'O que conferir antes de oficializar?',
    'Revise os resultados, as pendências, as declarações profissionais e os destinos de aplicação. Salvar um rascunho mantém a edição em aberto.',
  ],
};
const routes: Record<number, number[]> = {
  31: [15, 16, 17],
  32: [13, 14, 15, 16, 22, 42],
  33: [13, 15, 16, 22, 42],
  34: [32, 33, 35],
  35: [31, 32, 33],

  42: [31, 32, 33, 35, 41, 44],
  43: [35, 42],
  44: [41, 42, 43],
};
const labels: Record<number, string> = {
  13: 'Conferir equipamento',
  14: 'Conferir duração e intervalo',
  15: 'Conferir circuitos',
  16: 'Conferir situações e leituras',
  17: 'Conferir verificações',
  21: 'Conferir representatividade',
  22: 'Conferir proteção',
  31: 'Consultar memória de cálculo',
  32: 'Consultar NR-15',
  33: 'Consultar NHO 01',
  35: 'Consultar classificação do PGR',
  41: 'Conferir pendências',
  42: 'Consultar revisão profissional',
  43: 'Conferir vínculos e aplicação',
  44: 'Ir para a conferência final',
};
export const numberOf = (id: number) => Math.floor(id / 10) + '.' + (id % 10);
export function ImpactGuide({
  page,
  nr,
  nho,
  jump,
}: {
  page: number;
  nr: boolean;
  nho: boolean;
  jump: (id: number) => void;
}) {
  const explanation = help[page];
  const links = routes[page]?.filter(
    (id) => (id !== 32 || nr) && (id !== 33 || nho),
  );
  if (!explanation && !links) return null;
  return (
    <Stack spacing={2} sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}>
      {explanation && (
        <Explain title={explanation[0]}>{explanation[1]}</Explain>
      )}
      {links?.map((id) => (
        <Box key={id} data-shortcut={id}>
          <Shortcut
            label={labels[id] + ' em ' + numberOf(id)}
            onClick={() => jump(id)}
          />
        </Box>
      ))}
    </Stack>
  );
}
