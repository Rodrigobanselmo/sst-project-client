import { Alert, MenuItem, Stack, TextField, Typography } from '@mui/material';
import {
  EXPLOSIVES_OPERATIONS,
  selectedExplosivesOperations,
} from 'core/utils/explosives-operations';
import { IUseModalActivity } from '../../hooks/useModalAddActivity';
export function ExplosivesOperationForm({
  watch,
  setValue,
}: IUseModalActivity) {
  const selected = selectedExplosivesOperations(watch('activities'));
  if (!selected.length) return null;
  if (selected.length !== 1)
    return (
      <Alert severity="warning">
        Avalie cada operação com explosivos separadamente para individualizar as
        condições e a conclusão.
      </Alert>
    );
  const operation = selected[0];
  const op = EXPLOSIVES_OPERATIONS[operation];
  const saved = watch('explosivesOperationConditions');
  const conditions = saved?.operation === operation ? saved : {};
  const field = (label: string, key: string, options: [string, string][]) => (
    <TextField
      fullWidth
      select
      size="small"
      label={label}
      value={conditions[key] || ''}
      onChange={(event) =>
        setValue(
          'explosivesOperationConditions',
          {
            ...conditions,
            version: 1,
            operation,
            [key]: event.target.value || undefined,
          },
          { shouldDirty: true },
        )
      }
    >
      <MenuItem value="">Não informado</MenuItem>
      {options.map(([value, text]) => (
        <MenuItem key={value} value={value} sx={{ whiteSpace: 'normal' }}>
          {text}
        </MenuItem>
      ))}
    </TextField>
  );
  return (
    <Stack
      spacing={8}
      sx={{
        pt: 8,
        borderTop: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
        '& .MuiFormControlLabel-label': { color: 'text.primary' },
      }}
    >
      <Typography color="text.primary" fontWeight={400}>
        Condições da operação — {op.label}
      </Typography>
      {field('Participação na atividade', 'involvement', [
        ['PARTICIPATES', 'Participa da operação selecionada'],
        ['OUTSIDE', 'Não participa dessa operação'],
        ['UNKNOWN', 'Não verificado'],
      ])}
      {conditions.involvement !== 'OUTSIDE' &&
        field(
          'Explosivos nas condições de risco do item 16.5 da NR-16',
          'explosiveRisk',
          [
            ['YES', 'Sim'],
            ['NO', 'Não'],
            ['UNKNOWN', 'Não verificado'],
          ],
        )}
      <Typography variant="caption" color="text.secondary">
        Item 16.5: degradação química/autocatalítica ou ação de agentes
        externos, como calor, umidade, faíscas, fogo, choque ou atrito. Registre
        os fatos caracterizados na atividade real e na fonte geradora.
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Anexo I, Quadro 1, alínea {op.letter}: {op.label}. Abrange todos os
        trabalhadores nessa atividade. A participação é confirmada pelo
        profissional; não se presume pelo nome do cargo. As tabelas de
        armazenamento não são aplicadas automaticamente a esta operação.
      </Typography>
      <Typography variant="caption" color="text.secondary">
        A frequência é informada no seletor da avaliação. Habitual/intermitente
        integra a rotina, com interrupções. Ocasional/eventual significa
        participação fortuita ou fora da rotina; poucos minutos, isoladamente,
        não definem eventualidade.
      </Typography>
    </Stack>
  );
}
