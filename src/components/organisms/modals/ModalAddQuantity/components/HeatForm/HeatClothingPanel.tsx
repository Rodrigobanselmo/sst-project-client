import { Explain, HeatHint } from './HeatExplanation';
import React from 'react';
import {
  Box,
  Stack,
  Typography,
  MenuItem,
  Radio,
  RadioGroup,
  FormControlLabel,
  TextField,
} from '@mui/material';
import HelpOutline from '@mui/icons-material/HelpOutline';
import Close from '@mui/icons-material/Close';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { HEAT_CLOTHING, HeatAssessment } from 'core/utils/heat-assessment';
import {
  Answer,
  clothingAdjustment,
  degrees,
  guidance,
  questions,
} from './heat-clothing-guide';

const labels = {
  YES: 'Aclimatizado',
  NO: 'Não aclimatizado',
  UNKNOWN: 'A definir',
};
const hoodHint =
  'Considere somente o capuz da vestimenta que cobre a cabeça e o pescoço e deixa a face livre. Nesse caso, some 1 °C.';
const nho = '/biblioteca/fundacentro-nho-06-2025.pdf';
const nr9 = '/biblioteca/nr09-texto-oficial-2026.pdf';

function AcclimatizationHelp({
  routine,
  close,
}: {
  routine: HeatAssessment['routine'];
  close: () => void;
}) {
  const [answers, setAnswers] = React.useState<Answer[]>([]);
  const suggestion = guidance(routine, answers);
  const fixed = routine === 'NON_ROUTINE';
  const stop = answers.slice(0, 4).indexOf('YES');
  return (
    <Stack spacing={3} sx={{ bgcolor: 'action.hover', p: 4, borderRadius: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="body1" fontWeight={700}>
          Aclimatização · NHO 06, item 5.4
        </Typography>
        <SActionButton
          type="button"
          size="small"
          autoFocus
          title="Fechar ajuda"
          aria-label="Fechar ajuda"
          onClick={close}
        >
          <Close fontSize="small" />
        </SActionButton>
      </Stack>
      <Typography variant="body2">
        As respostas servem apenas para orientação e se apagam ao fechar a
        ajuda. A escolha final cabe ao profissional no campo Aclimatização.
      </Typography>
      {fixed ? (
        <Typography variant="body2">
          O item 2.2 indica exposição eventual ou não rotineira sem exposição
          diária. A NHO 06 considera o trabalhador não aclimatizado nessa
          condição.
        </Typography>
      ) : (
        questions.map((question, i) => {
          if ((stop >= 0 && i > stop) || (i && !answers[i - 1])) return null;
          return (
            <Box key={question}>
              <Typography variant="body2">{question}</Typography>
              <RadioGroup
                row
                aria-label={question}
                value={answers[i] ?? ''}
                onChange={(_, value) =>
                  setAnswers([...answers.slice(0, i), value as Answer])
                }
              >
                {(['YES', 'NO', 'UNKNOWN'] as const).map((v, j) => (
                  <FormControlLabel
                    key={v}
                    value={v}
                    control={<Radio size="small" />}
                    label={['Sim', 'Não', 'Não sei'][j]}
                  />
                ))}
              </RadioGroup>
            </Box>
          );
        })
      )}
      <Typography role="status" variant="body2">
        {suggestion !== 'UNKNOWN' ? (
          <strong>Sugestão para a NHO 06 — {labels[suggestion]}</strong>
        ) : answers.length === questions.length ? (
          'A definir. Confira as condições e o PCMSO antes de confirmar a adaptação.'
        ) : (
          'Responda às perguntas para ver a orientação.'
        )}
      </Typography>
    </Stack>
  );
}

function Basis({ context }: { context: string }) {
  return (
    <Explain
      title="Como a vestimenta e a aclimatização influenciam a avaliação?"
      context={context}
    >
      <Typography variant="body2">
        <strong>Vestimenta e capuz.</strong> A roupa pode dificultar a troca de
        calor. O ajuste soma o valor da roupa ao do capuz antes da comparação
        com o limite. {hoodHint} Para conjuntos sem correspondência na tabela,
        solicite análise específica do higienista. Consulte a{' '}
        <a href={nho + '#page=23'} target="_blank" rel="noopener noreferrer">
          NHO 06 (2025), item 5.5, Quadro 2, p. 22
        </a>{' '}
        e a{' '}
        <a href={nr9 + '#page=22'} target="_blank" rel="noopener noreferrer">
          NR-9, Anexo III, Quadro 4
        </a>
        .
      </Typography>
      <Typography variant="body2">
        <strong>Diferenças entre tabelas.</strong> Para poliolefina, a edição de
        2025 indica +1 °C e o Quadro 4 da NR-9 indica +2 °C. Para manga curta, a
        edição de 2025 indica −1 °C. O SimpleSST mantém pendente o ajuste da
        NR-9 e da NR-15 nesse caso, sem presumir zero.
      </Typography>
      <Typography variant="body2">
        <strong>Adaptação ao calor.</strong> A{' '}
        <a href={nho + '#page=22'} target="_blank" rel="noopener noreferrer">
          NHO 06 (2025), item 5.4, p. 21
        </a>{' '}
        dispensa aclimatização até o nível de ação, inclusive. Acima dele, prevê
        adaptação gradual sob supervisão médica. O tempo na função,
        isoladamente, não comprova adaptação. A{' '}
        <a href={nr9 + '#page=18'} target="_blank" rel="noopener noreferrer">
          NR-9, Anexo III, itens 5.1 e 5.2
        </a>{' '}
        orienta considerar a aclimatização descrita no PCMSO acima do nível de
        ação.
      </Typography>
      <Typography variant="body2">
        <strong>Prevenção e insalubridade.</strong> Na análise preventiva, a
        condição de aclimatização orienta a escolha do limite. Para exposição
        sem rotina diária marcada no item 2.2, o cálculo da NHO 06 usa a
        referência de não aclimatizado. Na análise de insalubridade, o sistema
        compara o IBUTG médio ajustado com o limite da taxa metabólica média,
        conforme o{' '}
        <a
          href="/biblioteca/nr15-texto-oficial-2025.pdf#page=5"
          target="_blank"
          rel="noopener noreferrer"
        >
          Anexo 3 da NR-15, itens 2.1 a 2.4.1
        </a>
        . A seleção de aclimatização por si só não determina adicional.
      </Typography>
    </Explain>
  );
}

export function HeatClothingPanel({
  assessment: a,
  route,
  editable,
  update,
  Choice,
}: {
  assessment: HeatAssessment;
  route?: number;
  editable: boolean;
  update: (patch: Partial<HeatAssessment>) => void;
  Choice: React.ComponentType<
    React.ComponentProps<typeof TextField> & {
      inline: boolean;
      editable: boolean;
      displayValue: string;
      label: string;
    }
  >;
}) {
  const trigger = React.useRef<HTMLDivElement>(null);
  const [help, setHelp] = React.useState(false);
  const item = HEAT_CLOTHING.find((c) => c.id === a.clothing);
  const row = {
    direction: 'row',
    alignItems: 'center',
    gap: 2,
    flexWrap: 'wrap',
  } as const;
  return (
    <Stack
      spacing={6}
      sx={{ gridColumn: '1 / -1', minWidth: 0, overflowWrap: 'anywhere' }}
    >
      {!route && (
        <Typography data-heat-target="0" variant="body1" fontWeight={700}>
          {a.acclimatization === 'UNKNOWN'
            ? 'Aclimatização a definir'
            : labels[a.acclimatization]}{' '}
          · Ajuste do IBUTG —{' '}
          {item ? clothingAdjustment(item, a.hood) : 'Selecione a vestimenta'}
        </Typography>
      )}
      {(!route || route === 1) && (
        <Stack data-heat-target={1}>
          <Typography component="h3" variant="body2">
            Vestimenta
          </Typography>
          <Stack {...row}>
            <Choice
              inline
              editable={editable}
              select
              id="heat-clothing"
              label="Vestimenta"
              value={a.clothing}
              displayValue={item?.label ?? 'Selecione a vestimenta'}
              onChange={(e) => update({ clothing: e.target.value })}
            >
              <MenuItem value="">Selecione a vestimenta</MenuItem>
              {HEAT_CLOTHING.map((c) => (
                <MenuItem key={c.id} value={c.id} sx={{ whiteSpace: 'normal' }}>
                  {c.label} · {clothingAdjustment(c, false)}
                </MenuItem>
              ))}
            </Choice>
            {item && (
              <Typography variant="body2">
                <strong>{clothingAdjustment(item, false)}</strong>
              </Typography>
            )}
            <HeatHint label="Como identificar a vestimenta?">
              Confira na etiqueta ou ficha técnica o material, as camadas e a
              barreira ao vapor. Para macacão impermeável, verifique se há roupa
              de trabalho por baixo. Se não houver correspondência, consulte o
              higienista.
            </HeatHint>
          </Stack>
        </Stack>
      )}
      {(!route || route === 2) && (
        <Stack data-heat-target={2}>
          <Typography component="h3" variant="body2">
            Utilização de capuz
          </Typography>
          <Stack {...row}>
            <Choice
              inline
              editable={editable}
              select
              id="heat-hood"
              label="Capuz cobrindo cabeça e pescoço, com face livre"
              value={a.hood ? 'YES' : 'NO'}
              displayValue={a.hood ? 'Sim' : 'Não'}
              onChange={(e) => update({ hood: e.target.value === 'YES' })}
            >
              <MenuItem value="NO">Não · +0 °C</MenuItem>
              <MenuItem value="YES">
                Sim, cobre cabeça e pescoço e deixa a face livre · +1 °C
              </MenuItem>
            </Choice>
            <Typography variant="body2">
              <strong>{degrees(a.hood ? 1 : 0)}</strong>
            </Typography>
            <HeatHint label="Quando considerar o capuz?">{hoodHint}</HeatHint>
          </Stack>
        </Stack>
      )}
      {(!route || route === 3) && (
        <Stack data-heat-target={3} spacing={2}>
          <Typography component="h3" variant="body2">
            Aclimatização
          </Typography>
          <Stack {...row}>
            <Choice
              inline
              editable={editable}
              select
              id="heat-acclimatization"
              label="Aclimatização"
              value={a.acclimatization}
              displayValue={labels[a.acclimatization]}
              onChange={(e) =>
                update({ acclimatization: e.target.value as Answer })
              }
            >
              <MenuItem value="UNKNOWN">A definir</MenuItem>
              <MenuItem value="YES">
                Aclimatizado, conforme avaliação pertinente
              </MenuItem>
              <MenuItem value="NO">Não aclimatizado</MenuItem>
            </Choice>
            <HeatHint label="Como avaliar a aclimatização?">
              Considere a adaptação à carga térmica atual e confira o plano de
              aclimatização e o PCMSO.
            </HeatHint>
            <Box ref={trigger}>
              {!help && (
                <SActionButton
                  startIcon={<HelpOutline fontSize="small" />}
                  type="button"
                  size="small"
                  onClick={() => setHelp(true)}
                >
                  Ajudar a determinar
                </SActionButton>
              )}
            </Box>
          </Stack>
          {a.routine === 'NON_ROUTINE' && a.acclimatization === 'YES' && (
            <Typography variant="body2">
              Confira a rotina em 2.2. Para essa exposição sem frequência
              diária, a NHO 06 considera o trabalhador não aclimatizado.
            </Typography>
          )}
          {help && (
            <AcclimatizationHelp
              routine={a.routine}
              close={() => {
                setHelp(false);
                requestAnimationFrame(() =>
                  trigger.current?.querySelector('button')?.focus(),
                );
              }}
            />
          )}
        </Stack>
      )}
      <Basis
        context={`${item?.label ?? 'Vestimenta a definir'} · ${a.acclimatization === 'UNKNOWN' ? 'Aclimatização a definir' : labels[a.acclimatization]} · ${item ? clothingAdjustment(item, a.hood) : 'Ajuste a definir'}`}
      />
    </Stack>
  );
}
