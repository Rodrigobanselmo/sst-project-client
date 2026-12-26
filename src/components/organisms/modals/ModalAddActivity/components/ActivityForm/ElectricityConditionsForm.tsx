import {
  Alert,
  Box,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';
import {
  controlledZoneRadius,
  selectedElectricalHypotheses,
  SEP_AREAS,
} from 'core/utils/electricity-conditions';

export function ElectricityConditionsForm({
  watch,
  setValue,
  reviewRequired = false,
}: IUseModalActivity & { reviewRequired?: boolean }) {
  const selected = selectedElectricalHypotheses(watch('activities') || []);
  const c = watch('electricityConditions') || {};
  if (!selected.length) return null;
  const set = (path: string, value: unknown) =>
    setValue(`electricityConditions.${path}`, value, { shouldDirty: true });
  const select = (
    label: string,
    path: string,
    value: string | undefined,
    options: [string, string][],
  ) => (
    <Stack spacing={3}>
      <Typography
        variant="caption"
        color="text.secondary"
        id={`electric-${path}`}
      >
        {label} *
      </Typography>
      <TextField
        select
        size="small"
        fullWidth
        inputProps={{ 'aria-labelledby': `electric-${path}` }}
        SelectProps={{
          labelId: `electric-${path}`,
          SelectDisplayProps: { 'aria-required': true },
          displayEmpty: true,
          renderValue: (selected) =>
            options.find(([id]) => id === selected)?.[1] || 'Não informado',
          sx: {
            '& .MuiSelect-select': { whiteSpace: 'normal', height: 'auto' },
          },
        }}
        value={value || ''}
        onChange={(e) => {
          set(path, e.target.value);
          if (path === 'sep.group') set('sep.area', '');
        }}
      >
        <MenuItem value="">Não informado</MenuItem>
        {options.map(([id, text]) => (
          <MenuItem key={id} value={id} sx={{ whiteSpace: 'normal' }}>
            {text}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
  const yesNo: [string, string][] = [
    ['YES', 'Sim'],
    ['NO', 'Não'],
    ['UNKNOWN', 'Não verificado'],
  ];
  const voltage = Number(String(c.voltageV || '').replace(',', '.'));
  const radius = voltage > 0 ? controlledZoneRadius(voltage) : null;
  const section = (text: string) => (
    <Typography variant="body2" color="text.primary">
      {text}
    </Typography>
  );
  return (
    <Stack
      spacing={9}
      sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 8 }}
    >
      {section('Condições da atividade elétrica')}
      {watch('electricityConditions') &&
        selected.length === 1 &&
        selected[0] === 'HIGH_VOLTAGE' &&
        !Object.keys(c).some(
          (key) => !['version', 'exposureNature'].includes(key),
        ) && (
          <Alert severity="info">
            Cadastro anterior sem condições elétricas detalhadas. O diagnóstico
            anterior é preservado até a edição; confirme os dados técnicos ao
            atualizar a avaliação. Não foram presumidos valores de tensão ou
            corrente.
          </Alert>
        )}
      <Typography variant="caption" color="text.secondary">
        * Campos necessários para concluir a hipótese selecionada.{' '}
        {reviewRequired
          ? 'Complete as condições para confirmar o aceite e salvar a avaliação.'
          : 'É possível salvar com pendências.'}{' '}
        A obrigatoriedade acompanha a atividade e as respostas informadas.
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Informe as condições do mesmo cenário descrito na atividade real.
        Tarefas com condições elétricas diferentes devem ser discriminadas na
        atividade real ou nas observações complementares; não presuma os dados
        ausentes.
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: '20px',
        }}
      >
        <Stack spacing={3}>
          <Typography
            variant="caption"
            color="text.secondary"
            id="electric-voltage-label"
          >
            Tensão nominal (V) *
          </Typography>
          <TextField
            size="small"
            fullWidth
            value={c.voltageV ?? ''}
            inputProps={{
              inputMode: 'decimal',
              maxLength: 15,
              'aria-required': true,
              'aria-labelledby': 'electric-voltage-label',
            }}
            onChange={(e) => set('voltageV', e.target.value)}
            helperText="Ex.: 23000 para 23 kV. Use o circuito/elemento efetivamente avaliado."
          />
        </Stack>
        {select('Tipo de corrente', 'current', c.current, [
          ['AC', 'Alternada (CA)'],
          ['DC', 'Contínua (CC)'],
        ])}
      </Box>
      {select('Estado durante a atividade', 'energy', c.energy, [
        ['ENERGIZED', 'Energizado'],
        [
          'DEENERGIZED_RISK',
          'Desenergizado, com possibilidade de energização acidental/falha',
        ],
        [
          'DEENERGIZED_RELEASED',
          'Desenergizado, liberado conforme NR-10 e sem possibilidade de energização acidental',
        ],
        ['UNKNOWN', 'Não verificado'],
      ])}
      {(selected.includes('LOW_VOLTAGE') || selected.includes('SEP')) &&
        select('Sistema da instalação', 'system', c.system, [
          ['SEC', 'Sistema elétrico de consumo (SEC)'],
          [
            'SEP',
            'Sistema elétrico de potência (SEP), até a medição inclusive',
          ],
          ['UNKNOWN', 'Não verificado'],
        ])}
      {selected.includes('PROXIMITY') && (
        <Stack spacing={9}>
          {section('Proximidade — item 1b')}
          {select(
            'Há parte condutora energizada não segregada e acessível?',
            'proximity.unsegregated',
            c.proximity?.unsegregated,
            yesNo,
          )}
          <TextField
            size="small"
            fullWidth
            label="Distância mínima alcançável (m) *"
            value={c.proximity?.distanceM ?? ''}
            inputProps={{
              inputMode: 'decimal',
              maxLength: 15,
              'aria-required': true,
            }}
            onChange={(e) => set('proximity.distanceM', e.target.value)}
            helperText="Considere o corpo e a ponta das ferramentas, materiais ou extensões condutoras manipuladas."
          />
          {radius !== null && (
            <Typography variant="caption" color="text.secondary">
              Raio entre zona controlada e livre:{' '}
              {radius.toLocaleString('pt-BR')} m (NR-10, Anexo II, redação
              vigente até 31/05/2027). A distância não dispensa verificar
              segregação e alcance real.
            </Typography>
          )}
          {select(
            'O trabalho permite ingresso na zona controlada?',
            'proximity.entryConfirmed',
            c.proximity?.entryConfirmed,
            yesNo,
          )}
        </Stack>
      )}
      {selected.includes('LOW_VOLTAGE') && (
        <Stack spacing={9}>
          {section('Baixa tensão no SEC — item 1c')}
          {select(
            'Medidas de proteção — item 10.2.8 da NR-10',
            'lowVoltage.protectionCompliance',
            c.lowVoltage?.protectionCompliance,
            [
              ['COMPLIANT', 'Cumprimento verificado'],
              ['NONCOMPLIANT', 'Descumprimento verificado'],
              ['UNKNOWN', 'Não verificado'],
            ],
          )}
          {select(
            'É operação elementar de uso ou ligar/desligar circuitos?',
            'lowVoltage.elementaryOperation',
            c.lowVoltage?.elementaryOperation,
            yesNo,
          )}
          {c.lowVoltage?.elementaryOperation === 'YES' &&
            select(
              'Materiais e equipamentos estão conformes às normas técnicas?',
              'lowVoltage.equipmentCompliant',
              c.lowVoltage?.equipmentCompliant,
              yesNo,
            )}
        </Stack>
      )}
      {selected.includes('SEP') && (
        <Stack spacing={9}>
          {section('Atividade e área do SEP — item 1d / Quadro I')}
          {select('Grupo do Quadro I', 'sep.group', c.sep?.group, [
            ['I', 'I — Redes e linhas: atividades do item 4.1'],
            ['II', 'II — Usinas, geradoras, subestações e cabinas: item 4.2'],
            [
              'III',
              'III — Inspeção, testes, ensaios, calibração, medição e reparos',
            ],
            ['IV', 'IV — Treinamento em instalações/equipamentos do SEP'],
          ])}
          {c.sep?.group &&
            select(
              'Área de risco correspondente',
              'sep.area',
              c.sep?.area,
              (SEP_AREAS[c.sep.group as keyof typeof SEP_AREAS] || []).map(
                (a): [string, string] => [a, a],
              ),
            )}
          {select(
            'O trabalhador atua ou permanece nesta área de risco?',
            'sep.areaPosition',
            c.sep?.areaPosition,
            [
              ['INSIDE', 'Sim, atua ou permanece na área'],
              ['OUTSIDE', 'Não, permanece fora da área'],
              ['UNKNOWN', 'Não verificado'],
            ],
          )}
          {select(
            'A operação real corresponde ao grupo e à atividade normativa?',
            'sep.operationMatches',
            c.sep?.operationMatches,
            yesNo,
          )}
        </Stack>
      )}
      <TextField
        size="small"
        fullWidth
        multiline
        minRows={3}
        maxRows={8}
        label="Observações complementares (opcional)"
        value={c.basis || ''}
        onChange={(e) => set('basis', e.target.value)}
        inputProps={{ maxLength: 4000 }}
        helperText="Registre particularidades, se necessário. O sistema compõe a fundamentação com as respostas técnicas; este campo vazio não impede o diagnóstico."
      />
      <Alert severity="info">
        “Não informado” indica um dado ainda não preenchido. “Não verificado”
        indica uma condição ainda não conferida tecnicamente. Nos campos com *,
        ambas as situações mantêm a hipótese pendente de conclusão.
      </Alert>
    </Stack>
  );
}
