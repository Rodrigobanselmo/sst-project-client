import { SCircularCheckbox as Checkbox } from '@v2/components/atoms/SCircularCheckbox/SCircularCheckbox';
import { isExplosivesStorageActivity } from 'core/utils/explosives-storage';
import {
  EXPLOSIVES_AREA_TABLES,
  ExplosivesMaterial,
  evaluateExplosivesArea,
  explosiveBandLabel,
} from 'core/utils/explosives-area';
import {
  MenuItem,
  Stack,
  TextField,
  Typography,
  RadioGroup,
  FormControlLabel,
  Radio,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Box,
} from '@mui/material';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';
export function ExplosivesStorageForm({ watch, setValue }: IUseModalActivity) {
  const activities = watch('activities') || [];
  if (!activities.some(isExplosivesStorageActivity)) return null;
  const c = watch('explosivesStorageConditions') || {};
  const patch = (next: Record<string, unknown>) =>
    setValue(
      'explosivesStorageConditions',
      { ...c, version: 1, ...next },
      { shouldDirty: true },
    );
  const field = (label: string, key: string, options: [string, string][]) => (
    <TextField
      select
      label={label}
      value={c[key] || ''}
      onChange={(e) =>
        key === 'involvement' && e.target.value !== 'RISK_AREA'
          ? setValue(
              'explosivesStorageConditions',
              {
                version: 1,
                involvement: e.target.value || undefined,
                explosiveRisk: c.explosiveRisk,
              },
              { shouldDirty: true },
            )
          : patch({ [key]: e.target.value || undefined })
      }
      fullWidth
      size="small"
    >
      <MenuItem value="">Não informado</MenuItem>
      {options.map(([id, text]) => (
        <MenuItem key={id} value={id} sx={{ whiteSpace: 'normal' }}>
          {text}
        </MenuItem>
      ))}
    </TextField>
  );
  const yesNo: [string, string][] = [
    ['YES', 'Sim'],
    ['NO', 'Não'],
    ['UNKNOWN', 'Não verificado'],
  ];
  const method = c.areaMethod || (c.riskAreaConfirmed ? 'CONFIRMED' : 'TABLE');
  const material = c.materialType as ExplosivesMaterial | undefined;
  const table = material && EXPLOSIVES_AREA_TABLES[material];
  const area = evaluateExplosivesArea(c);
  const tablePatch = (next: Record<string, unknown>) =>
    patch({ areaMethod: 'TABLE', riskAreaConfirmed: undefined, ...next });
  return (
    <Stack
      spacing={8}
      sx={{
        pt: 8,
        borderTop: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
        '&& .MuiFormControlLabel-label': { color: 'text.primary' },
        '&& .MuiFormControlLabel-root.Mui-disabled .MuiFormControlLabel-label':
          { color: 'text.disabled' },
        '& .MuiTableCell-root': {
          color: 'text.primary',
          borderColor: 'divider',
        },
        '& .MuiTableCell-stickyHeader': {
          backgroundColor: 'background.paper',
          color: 'text.primary',
        },
        '& .MuiTableRow-root.Mui-selected': {
          backgroundColor: 'action.selected',
        },
      }}
    >
      <Typography color="text.primary" fontWeight={400}>
        Condições do armazenamento de explosivos
      </Typography>
      {field('Participação na atividade', 'involvement', [
        ['STORAGE', 'Executa diretamente o armazenamento'],
        [
          'RISK_AREA',
          'Permanece na área de risco, sem executar o armazenamento',
        ],
        ['OUTSIDE', 'Não armazena e não permanece na área de risco'],
        ['UNKNOWN', 'Não verificado'],
      ])}
      {c.involvement !== 'OUTSIDE' &&
        field(
          'Explosivos nas condições de risco do item 16.5 da NR-16',
          'explosiveRisk',
          yesNo,
        )}
      <Typography variant="caption" color="text.secondary">
        Item 16.5: degradação química/autocatalítica ou ação de agentes
        externos, como calor, umidade, faíscas, fogo, choque ou atrito. Registre
        os fatos na atividade real e na fonte geradora.
      </Typography>
      {c.involvement === 'RISK_AREA' && (
        <Stack spacing={6}>
          <Typography color="text.primary" fontWeight={400}>
            Área de risco do armazenamento
          </Typography>
          <RadioGroup
            aria-label="Como verificar a área de risco"
            value={method}
            onChange={(_, value) =>
              patch({
                areaMethod: value,
                materialType: undefined,
                quantityBand: undefined,
                barricaded: undefined,
                areaPosition: undefined,
                riskAreaConfirmed: undefined,
              })
            }
          >
            <FormControlLabel
              value="TABLE"
              control={<Radio size="small" />}
              label="Consultar a tabela por tipo e faixa de quantidade"
            />
            <FormControlLabel
              value="CONFIRMED"
              control={<Radio size="small" />}
              label="Área já classificada — confirmar sem detalhar tipo e quantidade"
            />
          </RadioGroup>
          {method === 'CONFIRMED' ? (
            <Stack spacing={4}>
              <Typography variant="caption" color="text.secondary">
                Use quando o tipo ou a quantidade não estiverem disponíveis, mas
                a área de risco já tiver sido classificada. O sistema registra
                sua confirmação, sem calcular distância ou presumir material e
                quantidade.
              </Typography>
              {field(
                'O trabalhador permanece dentro dessa área já classificada?',
                'riskAreaConfirmed',
                yesNo,
              )}
            </Stack>
          ) : (
            <Stack spacing={6}>
              <TextField
                select
                fullWidth
                size="small"
                label="Tipo de material armazenado"
                value={material || ''}
                onChange={(e) =>
                  tablePatch({
                    materialType: e.target.value || undefined,
                    quantityBand: undefined,
                    barricaded: undefined,
                    areaPosition: undefined,
                  })
                }
              >
                <MenuItem value="">Selecione o tipo</MenuItem>
                {Object.entries(EXPLOSIVES_AREA_TABLES).map(([key, t]) => (
                  <MenuItem value={key} key={key} sx={{ whiteSpace: 'normal' }}>
                    {t.title} — Quadro {t.table}
                  </MenuItem>
                ))}
              </TextField>
              {table && (
                <>
                  {material === 'RUPTURE' && (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={c.barricaded === true}
                          onChange={(e) =>
                            tablePatch({
                              barricaded: e.target.checked,
                              areaPosition: undefined,
                            })
                          }
                        />
                      }
                      label="Depósito barricado ou entricheirado: aplicar metade da distância (item 3, d)"
                    />
                  )}
                  <Typography variant="caption" color="text.secondary">
                    Selecione a faixa armazenada. A tabela define a área de
                    risco; não representa uma quantidade mínima para
                    caracterizar a atividade.
                  </Typography>
                  <TableContainer
                    sx={{
                      maxHeight: 280,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: '8px',
                    }}
                  >
                    <Table
                      size="small"
                      stickyHeader
                      aria-label={`Quadro ${table.table}: quantidade armazenada e distância da área de risco`}
                    >
                      <TableHead>
                        <TableRow>
                          <TableCell>Quantidade armazenada</TableCell>
                          <TableCell align="right">Distância da área</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {table.limits.map((_, i) => (
                          <TableRow
                            key={i}
                            hover
                            selected={c.quantityBand === i}
                            onClick={() =>
                              tablePatch({
                                quantityBand: i,
                                areaPosition: undefined,
                              })
                            }
                            sx={{ cursor: 'pointer' }}
                          >
                            <TableCell>
                              <FormControlLabel
                                sx={{ m: 0 }}
                                control={
                                  <Radio
                                    size="small"
                                    checked={c.quantityBand === i}
                                    onChange={() =>
                                      tablePatch({
                                        quantityBand: i,
                                        areaPosition: undefined,
                                      })
                                    }
                                    name="explosivesQuantityBand"
                                  />
                                }
                                label={explosiveBandLabel(table.limits, i)}
                              />
                            </TableCell>
                            <TableCell align="right">
                              {(
                                table.distances[i] /
                                (material === 'RUPTURE' && c.barricaded === true
                                  ? 2
                                  : 1)
                              ).toLocaleString('pt-BR')}{' '}
                              m
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  <Typography variant="caption" color="text.secondary">
                    Quadro {table.table} do Anexo I da NR-16.
                    {table.table !== 4
                      ? ' A última faixa contém o limite máximo indicado no quadro.'
                      : ''}{' '}
                    Se a quantidade não estiver contemplada ou o tipo não for
                    conhecido, utilize a confirmação de área já classificada
                    quando houver essa informação, ou mantenha a avaliação
                    pendente.
                  </Typography>
                  {area.distance != null && (
                    <Box>
                      <Typography variant="body2">
                        Faixa aplicável: até{' '}
                        {area.distance.toLocaleString('pt-BR')} m. Onde o
                        trabalhador permanece?
                      </Typography>
                      <RadioGroup
                        aria-label="Posição na faixa de risco"
                        value={c.areaPosition || ''}
                        onChange={(_, value) =>
                          tablePatch({ areaPosition: value })
                        }
                      >
                        <FormControlLabel
                          value="INSIDE"
                          control={<Radio size="small" />}
                          label="Dentro da faixa indicada"
                        />
                        <FormControlLabel
                          value="OUTSIDE"
                          control={<Radio size="small" />}
                          label="Fora da faixa indicada"
                        />
                        <FormControlLabel
                          value="UNKNOWN"
                          control={<Radio size="small" />}
                          label="Posição ainda não verificada"
                        />
                      </RadioGroup>
                    </Box>
                  )}
                </>
              )}
            </Stack>
          )}
          <Typography variant="caption" color="text.secondary">
            A posição é confirmada pelo profissional. O item 3, e, exige
            delimitação física da área; o sistema não verifica a instalação nem
            presume medições.
          </Typography>
        </Stack>
      )}
      <Typography variant="caption" color="text.secondary">
        Habitual/Intermitente integra a rotina com interrupções. Ocasional /
        Eventual significa exposição fortuita ou fora da rotina neste sistema.
        Poucos minutos, isoladamente, não definem eventualidade. Critério de
        exposição: Súmula 364, I, do TST; enquadramento: Anexo I da NR-16.
      </Typography>
    </Stack>
  );
}
