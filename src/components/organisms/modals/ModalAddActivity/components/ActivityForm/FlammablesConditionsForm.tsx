import {
  Alert,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  FLAMMABLE_AREAS,
  FLAMMABLE_DETAILS,
  FLAMMABLE_OPERATIONS,
  FLAMMABLE_PACKAGES,
  FLAMMABLES_PUBLIC_SOURCE as FLAMMABLES_SOURCE,
  selectedFlammablesOperations,
  evaluateFlammablesConditions,
  flammablesPackagingApplicable,
} from 'core/utils/flammables-conditions';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';
const yesNo: [string, string][] = [
  ['YES', 'Sim, confirmado'],
  ['NO', 'Não atende'],
  ['UNKNOWN', 'Desconhecido / não verificado'],
];
export function FlammablesConditionsForm({
  watch,
  setValue,
}: IUseModalActivity) {
  const activities = watch('activities'),
    selected = selectedFlammablesOperations(activities),
    saved = watch('flammablesConditions');
  if (!selected.length) return null;
  if (selected.length !== 1)
    return (
      <Alert severity="warning">
        Individualize cada hipótese de inflamáveis em uma avaliação para
        registrar suas condições.
      </Alert>
    );
  const operation = selected[0],
    c =
      saved?.operation === operation
        ? saved
        : { version: 1 as const, operation };
  const change = (key: string, value: any) =>
    setValue(
      'flammablesConditions',
      { ...c, [key]: value },
      { shouldDirty: true },
    );
  const select = (
    key: string,
    label: string,
    options: [string, string][],
    onChange?: (v: string) => void,
  ) => (
    <TextField
      fullWidth
      select
      size="small"
      label={label}
      value={(c as any)[key] || ''}
      onChange={(e) =>
        onChange
          ? onChange(e.target.value)
          : change(key, e.target.value || undefined)
      }
    >
      <MenuItem value="">Não informado</MenuItem>
      {options.map(([v, t]) => (
        <MenuItem key={v} value={v} sx={{ whiteSpace: 'normal' }}>
          {t}
        </MenuItem>
      ))}
    </TextField>
  );
  const number = (key: string, label: string) => (
    <TextField
      fullWidth
      type="number"
      size="small"
      label={label}
      value={(c as any)[key] ?? ''}
      inputProps={{ min: 0, step: 'any' }}
      onChange={(e) =>
        change(key, e.target.value === '' ? undefined : Number(e.target.value))
      }
    />
  );
  const transport =
    ['1i', '1j', '1l'].includes(operation) || c.transport === 'YES';
  const areaKey = operation.startsWith('3') ? operation.slice(1) : c.area,
    area = FLAMMABLE_AREAS[areaKey || ''];
  const needArea =
    operation.startsWith('3') ||
    c.involvement === 'RISK_AREA' ||
    (['1b', '2III', '2IV', '2VI'].includes(operation) && !transport) ||
    !!c.detail?.includes('Outras atividades');
  const packaging = flammablesPackagingApplicable(c),
    p = FLAMMABLE_PACKAGES[c.packageType || ''];
  const result = evaluateFlammablesConditions(activities, c);
  return (
    <Stack
      spacing={8}
      sx={{
        pt: 8,
        borderTop: '1px solid',
        borderColor: 'divider',
        minWidth: 0,
        '& .MuiSelect-select': { whiteSpace: 'normal' },
      }}
    >
      <Typography fontWeight={400} color="text.primary">
        Condições de inflamáveis — {FLAMMABLE_OPERATIONS[operation]}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Informe os fatos caracterizados. Desconhecido não significa ausência de
        perigo. A confirmação profissional não representa cálculo de quantidade
        ou distância.
      </Typography>
      {select(
        'operationConfirmed',
        'Operação e condições específicas presentes',
        yesNo,
      )}
      {FLAMMABLE_DETAILS[operation] &&
        select(
          'detail',
          'Definição aplicável do item 2',
          FLAMMABLE_DETAILS[operation].map((v) => [v, v]),
        )}
      {select('material', 'Material / estado físico', [
        ['LIQUID', 'Líquido inflamável'],
        ['LPG', 'Gás inflamável liquefeito'],
        ['GAS', 'Gás inflamável não liquefeito'],
        [
          'EMPTY_UNPURGED',
          'Vasilhame vazio não desgaseificado / não decantado',
        ],
        [
          'EMPTY_PURGED',
          'Vasilhame vazio comprovadamente desgaseificado e decantado',
        ],
        ['COMBUSTIBLE', 'Líquido combustível (exige revisão)'],
        ['UNKNOWN', 'Desconhecido'],
      ])}
      {select('involvement', 'Participação efetiva do trabalhador', [
        ['DIRECT', 'Executa a operação selecionada'],
        ['RISK_AREA', 'Opera / permanece na área de risco'],
        ['DRIVER_HELPER', 'Motorista ou ajudante no transporte'],
        ['OUTSIDE', 'Fora da atividade e da área de risco'],
        ['UNKNOWN', 'Desconhecido'],
      ])}
      {['1a', '1b'].includes(operation) &&
        select('transport', 'A hipótese envolve transporte?', yesNo)}
      {transport && (
        <>
          {select(
            'ownConsumption',
            'Somente combustível em tanque de consumo próprio nas condições legais',
            yesNo,
          )}
          <Typography variant="caption" color="text.secondary">
            Confirmar os requisitos de tanque, consumo e certificação dos itens
            16.6.1/16.6.1.1 e CLT, art. 193, §5º. Não inclui transporte de
            combustível como carga.
          </Typography>
          {c.ownConsumption !== 'YES' &&
            number(
              'quantity',
              `Quantidade total transportada (${c.material === 'LIQUID' ? 'L' : 'kg de gás liquefeito'})`,
            )}
        </>
      )}
      {needArea && (
        <>
          {!operation.startsWith('3') &&
            select(
              'area',
              'Área normativa pertinente',
              Object.entries(FLAMMABLE_AREAS).map(([k, v]) => [
                k,
                `3${k} — ${v.label}`,
              ]),
            )}
          {area && (
            <>
              <Typography variant="body2" color="text.primary">
                Item 3{areaKey}: {area.rule}
              </Typography>
              {areaKey === 'c' &&
                select(
                  'volatilization',
                  'Volatilização ou possibilidade por falha dos sistemas',
                  yesNo,
                )}
              {['f', 't'].includes(areaKey || '') &&
                select(
                  'duringOperation',
                  'Trabalhador presente durante a operação',
                  yesNo,
                )}
              {select(
                'areaMode',
                'Método de verificação da área',
                [
                  ...(area.distance !== undefined
                    ? [
                        [
                          'CALCULATED',
                          'Distância ao referencial normativo',
                        ] as [string, string],
                      ]
                    : []),
                  [
                    'PROFESSIONAL',
                    'Área previamente delimitada, confirmada pelo profissional',
                  ],
                ],
                (v) => {
                  const next = {
                    ...c,
                    areaMode: v,
                    distanceM: undefined,
                    areaPosition: undefined,
                  };
                  setValue('flammablesConditions', next, { shouldDirty: true });
                },
              )}
              {c.areaMode === 'PROFESSIONAL' &&
                select(
                  'areaPosition',
                  'Posição confirmada na área previamente delimitada',
                  [
                    ['INSIDE', 'Dentro da área'],
                    ['OUTSIDE', 'Fora da área'],
                    ['UNKNOWN', 'Desconhecida'],
                  ],
                )}
              {c.areaMode === 'CALCULATED' && (
                <>
                  {number(
                    'distanceM',
                    'Distância ao referencial da regra acima (m)',
                  )}
                  {select(
                    'completeGeometry',
                    'Todos os referenciais, geometria e delimitação foram conferidos',
                    yesNo,
                  )}
                </>
              )}
              <Link
                href={`${FLAMMABLES_SOURCE}#page=${area.page}`}
                target="_blank"
                rel="noreferrer"
              >
                Fonte oficial — página física {area.page}
              </Link>
            </>
          )}
        </>
      )}
      {packaging && (
        <>
          {select('exclusion', 'Verificação das exceções de embalagem', [
            ['NONE', 'Não se aplica exceção de embalagem'],
            [
              'SEALED_5L',
              'Item 4.2 — recipientes até 5 L lacrados na fabricação',
            ],
            ['CERTIFIED', 'Item 4.1 — embalagens certificadas / Quadro I'],
            ['UNKNOWN', 'Não verificado'],
          ])}
          {c.exclusion === 'SEALED_5L' && (
            <>
              {number('capacityL', 'Capacidade de cada recipiente (L)')}
              {select('sealed', 'Lacrado na fabricação', yesNo)}
            </>
          )}
          {c.exclusion === 'CERTIFIED' && (
            <>
              {select(
                'packageType',
                'Tipo de embalagem — Quadro I',
                Object.keys(FLAMMABLE_PACKAGES).map((v) => [v, v]),
              )}
              {select(
                'packageGroup',
                'Grupo de embalagem conforme classificação',
                ['I', 'II', 'III'].map((v) => [v, v]),
              )}
              {number(
                'packageAmount',
                `Capacidade / massa por embalagem externa (${p?.unit || 'ver tipo'})`,
              )}
              {p && (
                <Typography variant="caption">
                  Quadro I: grupo I {p.limits[0]}, II {p.limits[1]}, III{' '}
                  {p.limits[2]} {p.unit}.
                </Typography>
              )}
              {p?.combined && (
                <>
                  {select('innerMaterial', 'Material da embalagem interna', [
                    ['GLASS', 'Vidro: mais de 5 até 10 L'],
                    ['PLASTIC', 'Plástico: mais de 5 até 30 L'],
                    ['METAL', 'Metal: mais de 5 até 40 L'],
                  ])}
                  {number(
                    'innerCapacityL',
                    'Capacidade da embalagem interna (L)',
                  )}
                </>
              )}
              {p?.viscous &&
                c.packageGroup === 'I' &&
                number('viscosity', 'Viscosidade (mm²/s): nota ** exige > 200')}
              {select('certified', 'Certificação conforme NBR 11564/91', yesNo)}
            </>
          )}
          {['CERTIFIED', 'SEALED_5L'].includes(c.exclusion || '') &&
            select(
              'compliance',
              'Atende às NRs e à legislação de produtos perigosos / transporte aplicável',
              yesNo,
            )}
          <Link
            href={`${FLAMMABLES_SOURCE}#page=9`}
            target="_blank"
            rel="noreferrer"
          >
            Quadro I oficial — páginas físicas 9–10
          </Link>
        </>
      )}
      {select(
        'extremelyReduced',
        'Tempo extremamente reduzido',
        [
          ['NO', 'Não identificado'],
          ['REVIEW', 'Requer revisão técnica'],
          ['UNKNOWN', 'Não verificado'],
        ],
      )}
      <Typography variant="caption" color="text.secondary">
        HP: habitual/permanente. HI: rotina com interrupções. O: fortuita ou
        fora da rotina. Poucos minutos não definem eventualidade. Controles e
        residual não afastam automaticamente o diagnóstico.
      </Typography>
      {result.pending.length > 0 && (
        <Alert severity="info">{result.pending.join(' ')}</Alert>
      )}
      <Link
        href={`${FLAMMABLES_SOURCE}#page=${operation === '1a' || operation === '1b' ? 4 : operation.startsWith('3') ? area?.page || 7 : operation.startsWith('2') ? 6 : 5}`}
        target="_blank"
        rel="noreferrer"
      >
        NR-16, Anexo II — texto oficial
      </Link>
    </Stack>
  );
}
