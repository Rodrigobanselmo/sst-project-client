import { isExplosivesPrimingActivity } from 'core/utils/explosives-priming';
import { MenuItem, Stack, TextField, Typography } from '@mui/material';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';
export function ExplosivesPrimingForm({ watch, setValue }: IUseModalActivity) {
  const activities = watch('activities') || [];
  if (!activities.some(isExplosivesPrimingActivity)) return null;
  const c = watch('explosivesPrimingConditions') || {};
  const field = (label: string, key: string, options: [string, string][]) => (
    <TextField
      select
      label={label}
      value={c[key] || ''}
      onChange={(e) =>
        setValue(
          'explosivesPrimingConditions',
          { ...c, version: 1, [key]: e.target.value || undefined },
          { shouldDirty: true },
        )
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
  return (
    <Stack
      spacing={8}
      sx={{
        color: 'text.primary',
        '& .MuiFormControlLabel-label': { color: 'text.primary' },
        pt: 8,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography color="text.primary" fontWeight={400}>
        Condições da escorva de cartuchos de explosivos
      </Typography>
      {field('Participação na atividade', 'involvement', [
        [
          'PRIMING',
          'Participa da atividade de escorva de cartuchos de explosivos',
        ],
        [
          'OUTSIDE',
          'Não participa da atividade de escorva de cartuchos de explosivos',
        ],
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
      <Typography variant="caption" color="text.secondary">
        O Quadro 1, alínea c, abrange todos os trabalhadores na atividade de
        escorva. Registre a participação efetiva e as condições caracterizadas.
        Os raios dos depósitos e os limites de quantidade de inflamáveis não são
        critérios automáticos desta hipótese.
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Habitual/Intermitente integra a rotina com interrupções. Ocasional /
        Eventual significa exposição fortuita ou fora da rotina neste sistema.
        Poucos minutos, isoladamente, não definem eventualidade. Critério de
        exposição: Súmula 364, I, do TST; enquadramento: Anexo I da NR-16.
      </Typography>
    </Stack>
  );
}
