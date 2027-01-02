import {
  guidedOptions,
  filterActivities,
  guide,
  uniqueReference,
  type Responses,
} from './heat-activity-guide';
import Close from '@mui/icons-material/Close';
import { Tooltip, Slider, TextField, MenuItem } from '@mui/material';
import React from 'react';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import { Box, Stack, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { HEAT_ACTIVITIES } from 'core/utils/heat-tables';

const lookup = (id: string) => HEAT_ACTIVITIES.find((a) => a.id === id);

type Props = { onApply: (id: string) => void };
export function HeatActivitySuggestion(
  props: Props & {
    fieldId: string;
    selected: string;
    inline?: {
      base: number;
      editable: boolean;
    };
  },
) {
  const [open, setOpen] = React.useState<{
    custom?: boolean;
    all?: boolean;
  } | null>(null);
  const [draft, setValues] = React.useState<Responses>({});
  const guided = guidedOptions(draft);
  const custom = open?.custom ?? guided.hasExceptions;
  const values = custom ? draft : guided.values;
  const { allowed } = guidedOptions(values);
  const { steps, message } = guide(values);
  const filter = filterActivities(values);
  const suggestion = uniqueReference(values, filter);
  const match = lookup(suggestion?.id ?? '');
  const pending = suggestion?.pending ?? [];
  const single = filter?.ids.length === 1 ? lookup(filter.ids[0]) : undefined;
  const filtered = !open?.all && filter;
  const near = !!filter?.differences.length;
  const visible = filtered
    ? HEAT_ACTIVITIES.filter((a) => filtered.ids.includes(a.id))
    : HEAT_ACTIVITIES;
  const { inline } = props;
  const selected = lookup(props.selected);
  const selector = (
    <>
      {' '}
      <TextField
        id={props.fieldId}
        select
        variant={inline ? 'standard' : 'outlined'}
        label={inline ? undefined : 'Atividade análoga — taxa metabólica'}
        InputProps={inline ? { disableUnderline: true } : undefined}
        sx={
          inline
            ? {
                maxWidth: '100%',
                '& .MuiInputBase-root': {
                  typography: 'body2',
                  bgcolor: 'transparent',
                },
                '& .MuiSelect-select': {
                  pl: 0,
                  whiteSpace: 'normal',
                  height: 'auto',
                },
                '& .MuiSelect-select:focus': {
                  bgcolor: 'transparent',
                  textDecoration: 'underline',
                },
                '&:hover .MuiSelect-icon, &:focus-within .MuiSelect-icon': {
                  color: 'primary.main',
                },
              }
            : undefined
        }
        SelectProps={{
          displayEmpty: !!inline,
          inputProps: inline
            ? { 'aria-label': 'Atividade análoga' }
            : undefined,
          renderValue: (id) => {
            if (inline)
              return selected?.label || 'Selecione a atividade análoga';
            const activity = HEAT_ACTIVITIES.find((v) => v.id === id);
            return (
              <Box sx={{ whiteSpace: 'normal', pr: 5 }}>
                {activity ? `${activity.label} — ${activity.watts} W` : ''}
              </Box>
            );
          },
        }}
        value={props.selected}
        onChange={(e) => props.onApply(e.target.value)}
      >
        <MenuItem value="">Selecione</MenuItem>
        {filtered && (
          <MenuItem disabled value="info">
            {near
              ? 'Referências para comparação · sem correspondência exata'
              : 'Lista filtrada pelas respostas'}
          </MenuItem>
        )}
        {filtered &&
          props.selected &&
          !filtered.ids.includes(props.selected) && (
            <MenuItem value={props.selected} sx={{ display: 'none' }}>
              {lookup(props.selected)?.label}
            </MenuItem>
          )}
        {visible.map((v) => (
          <MenuItem key={v.id} value={v.id} sx={{ whiteSpace: 'normal' }}>
            {v.label} — {v.watts} W
          </MenuItem>
        ))}
      </TextField>
    </>
  );
  const content = inline ? (
    <Stack
      data-heat-target={inline.base + 2}
      direction="row"
      alignItems="center"
      flexWrap="wrap"
      gap={3}
    >
      <Box sx={{ minWidth: 0, maxWidth: '100%' }}>
        {inline.editable ? (
          selector
        ) : (
          <Typography variant="body2">
            {selected?.label || 'Atividade análoga não informada'}
          </Typography>
        )}
      </Box>
      <Stack direction="row" alignItems="center" gap={1}>
        <Typography
          component="span"
          sx={{ typography: 'body2', fontWeight: 700 }}
        >
          {selected ? selected.watts + ' W' : 'Taxa metabólica pendente'}
        </Typography>
        <Tooltip
          arrow
          title="A taxa metabólica em watts (W) vem da tabela e é definida automaticamente pela atividade análoga escolhida."
        >
          <InfoOutlined
            tabIndex={0}
            aria-label="Origem da taxa metabólica"
            sx={{ fontSize: 17, color: 'text.secondary' }}
          />
        </Tooltip>
      </Stack>
      {inline.editable && !open && (
        <SActionButton
          type="button"
          appearance="command"
          size="small"
          onClick={() => setOpen({})}
        >
          Ajudar a escolher
        </SActionButton>
      )}
    </Stack>
  ) : (
    selector
  );
  if (inline && !open) return content;
  if (!open)
    return (
      <>
        {selector}
        <Box sx={{ gridColumn: '1 / -1' }}>
          <SActionButton type="button" onClick={() => setOpen({})}>
            Ajudar a escolher a atividade análoga
          </SActionButton>
        </Box>
      </>
    );
  return (
    <>
      {' '}
      {content}
      <Stack
        spacing={3}
        sx={{
          gridColumn: '1 / -1',
          p: 3,
          bgcolor: 'action.hover',
          borderRadius: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Typography fontWeight={700}>
            {custom ? 'Situação diferente da tabela' : 'Modo guiado'}
          </Typography>
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
            sx={{ ml: 'auto' }}
          >
            <SActionButton
              type="button"
              size="small"
              onClick={() => setOpen({ custom: !custom })}
            >
              {custom ? 'Voltar ao modo guiado' : 'Minha situação é diferente'}
            </SActionButton>
            <Tooltip title="Fechar ajuda">
              <SActionButton
                type="button"
                appearance="command"
                aria-label="Fechar ajuda"
                sx={{
                  width: 32,
                  minWidth: 32,
                  p: 0,
                  height: 32,
                  flexShrink: 0,
                }}
                onClick={() => {
                  setOpen(null);
                  setValues({});
                }}
              >
                <Close fontSize="small" />
              </SActionButton>
            </Tooltip>
          </Stack>
        </Box>
        <Typography variant="body2">
          {custom
            ? 'Informe as condições observadas. As diferenças em relação à tabela aparecem abaixo.'
            : guided.hasExceptions
              ? 'Respostas fora da tabela estão em pausa. Volte a “Minha situação é diferente” para recuperá-las antes de editar.'
              : 'As opções disponíveis acompanham a tabela. Se a tarefa for diferente, use “Minha situação é diferente”.'}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2,minmax(0,1fr))' },
            gap: 3,
          }}
        >
          {steps.map(({ key, title, items, unit, max, step }) => {
            const value = values[key];
            const options = allowed[key] ?? [];
            const buttons = items ?? (custom ? [] : options);
            const restricted = !custom && options.length === 1;

            const select = (v: string) => {
              if (v === value) return;
              setOpen({ custom });
              const next = { ...values, [key]: v };
              if (key === 'mode') return setValues({ mode: v });
              if (key === 'posture' && (v === 'Sentado' || value === 'Sentado'))
                delete next.limb;
              const visible = guide(next).steps;
              const updated = Object.fromEntries(
                visible
                  .filter((s) => next[s.key])
                  .map((s) => [s.key, next[s.key]]),
              );
              setValues(custom ? updated : guidedOptions(updated).values);
            };
            return (
              <Stack key={key} spacing={1} role="group" aria-label={title}>
                <Typography variant="body2" fontWeight={600}>
                  {title}
                  {unit && (
                    <Box component="strong" color="primary.main">
                      {' '}
                      ·{' '}
                      {Number(value)
                        ? value.replace('.', ',') + ' ' + unit
                        : value || 'Selecione'}
                    </Box>
                  )}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1,
                    flexWrap: 'wrap',
                    alignItems: 'center',
                  }}
                >
                  {unit && custom && (
                    <Slider
                      size="small"
                      sx={{ mx: 2, flex: 1 }}
                      aria-label={title}
                      min={0}
                      max={max}
                      step={step}
                      value={Number(value) || 0}
                      getAriaValueText={(n) =>
                        n ? n + ' ' + unit : 'Selecione'
                      }
                      onChange={(_, n) => select(n ? String(n) : '')}
                    />
                  )}
                  {[...buttons, 'Não sei'].map((v) => (
                    <SActionButton
                      type="button"
                      key={v}
                      disabled={
                        !custom && v !== 'Não sei' && !options.includes(v)
                      }
                      size="small"
                      aria-pressed={value === v}
                      appearance={value === v ? 'brand-light' : 'glass'}
                      onClick={() => select(v)}
                    >
                      {unit && Number(v) ? v.replace('.', ',') + ' ' + unit : v}
                    </SActionButton>
                  ))}
                </Box>
                {restricted && (
                  <Typography variant="caption" color="text.secondary">
                    {key === 'carry'
                      ? options[0] === 'Não'
                        ? 'Para esse percurso e velocidade, a tabela só prevê deslocamento sem carga.'
                        : 'A tabela só prevê transporte com carga nessa combinação.'
                      : key === 'lift'
                        ? 'A tabela não discrimina levantamento de carga nessa postura.'
                        : key === 'stairs'
                          ? 'A tabela considera apenas esse ritmo e essa altura.'
                          : 'Única referência na tabela para as respostas anteriores.'}
                  </Typography>
                )}
              </Stack>
            );
          })}
        </Box>
        <Stack spacing={1} role="status">
          <Typography variant="body2">
            {near
              ? 'Sem correspondência exata. Compare as diferenças antes de escolher manualmente.'
              : pending.length
                ? 'Uma única referência encontrada. Confirme as condições abaixo antes de aplicar.'
                : message}
          </Typography>
          {filter && (
            <>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Typography fontWeight={600}>
                  {filtered ? 'Lista filtrada' : 'Lista completa'} ·{' '}
                  {visible.length} de {HEAT_ACTIVITIES.length}
                </Typography>
                <SActionButton
                  size="small"
                  type="button"
                  onClick={() => setOpen({ custom, all: !!filtered })}
                >
                  {filtered
                    ? 'Exibir todas as atividades'
                    : 'Voltar à lista filtrada'}
                </SActionButton>
              </Box>
              {near && (
                <>
                  {filter.differences.map((line) => (
                    <Typography
                      key={line}
                      variant="body2"
                      fontWeight={700}
                      color="primary.main"
                    >
                      {line}
                    </Typography>
                  ))}
                  {filter.ids.map((key) => {
                    const item = lookup(key)!;
                    return (
                      <Typography key={key} variant="body2">
                        Para comparação · {item.label} — {item.watts} W
                      </Typography>
                    );
                  })}
                </>
              )}
              {props.selected && !filter.ids.includes(props.selected) && (
                <Typography variant="body2">
                  A seleção atual está fora do filtro e foi mantida.
                </Typography>
              )}
            </>
          )}
          {single && !near && !match && (
            <Typography variant="body2">
              Para comparação · {single.label} — {single.watts} W
            </Typography>
          )}
          {match && (
            <>
              <Typography fontWeight={700}>
                {match.label} —{' '}
                <Box component="strong" color="primary.main">
                  {match.watts} W
                </Box>
              </Typography>
              <Typography variant="body2">
                {steps
                  .filter((s) => values[s.key])
                  .map((s) =>
                    s.channel === 'load' && !s.unit && values[s.key] === 'Não'
                      ? s.key === 'lift'
                        ? 'Sem levantamento de carga'
                        : 'Sem transporte de carga'
                      : values[s.key].replace('.', ',') +
                        (s.unit ? ' ' + s.unit : ''),
                  )
                  .join(' · ')}
              </Typography>
              {pending.map((line) => (
                <Typography key={line} fontWeight={700} color="primary.main">
                  {line}
                </Typography>
              ))}
              <Box>
                <SActionButton
                  type="button"
                  appearance="brand-light"
                  onClick={() => props.onApply(match.id)}
                >
                  {pending.length
                    ? 'Confirmar e aplicar'
                    : 'Aplicar sugestão de'}{' '}
                  {match.watts} W
                </SActionButton>
              </Box>
            </>
          )}
        </Stack>
      </Stack>
    </>
  );
}
