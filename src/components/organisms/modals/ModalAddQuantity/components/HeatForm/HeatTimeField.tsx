import { useRef, useState } from 'react';
import {
  Box,
  IconButton,
  InputAdornment,
  Popover,
  Stack,
  TextField,
  TextFieldProps,
  Typography,
} from '@mui/material';
import AccessTime from '@mui/icons-material/AccessTime';
import { SModalButtons } from 'components/molecules/SModal';

const pad = (n: number) => String(n).padStart(2, '0');
const height = 36;

function Wheel({
  label,
  count,
  initial,
}: {
  label: string;
  count: number;
  initial: number;
}) {
  const [selected, setSelected] = useState(initial);
  const ref = useRef<HTMLDivElement>(null);
  const choose = (index: number) => {
    const value = Math.max(0, Math.min(count - 1, index));
    if (ref.current) ref.current.scrollTop = value * height;
    setSelected(value);
  };
  return (
    <Stack alignItems="center" spacing={2}>
      <Typography variant="caption">{label}</Typography>
      <Box
        ref={ref}
        role="spinbutton"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={count - 1}
        aria-valuenow={selected}
        tabIndex={0}
        onKeyDown={(e) => {
          const next: Record<string, number> = {
            ArrowDown: selected + 1,
            ArrowUp: selected - 1,
            Home: 0,
            End: count - 1,
            PageDown: selected + 5,
            PageUp: selected - 5,
          };
          if (Object.hasOwn(next, e.key)) {
            e.preventDefault();
            choose(next[e.key]);
          }
        }}
        onScroll={(e) =>
          setSelected(Math.round(e.currentTarget.scrollTop / height))
        }
        sx={{
          height: height * 5,
          width: 88,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          scrollSnapType: 'y mandatory',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          fontVariantNumeric: 'tabular-nums',
          textAlign: 'center',
          cursor: 'pointer',
          userSelect: 'none',
          '&:focus-visible': {
            outline: '1px solid',
            outlineColor: 'primary.border',
          },
        }}
      >
        <Box sx={{ height: height * 2 }} />
        {Array.from({ length: count }, (_, i) => (
          <Box
            key={i}
            aria-hidden
            onClick={() => choose(i)}
            sx={{
              height,
              lineHeight: height + 'px',
              scrollSnapAlign: 'center',
              color: i === selected ? 'primary.border' : 'text.secondary',
              fontWeight: i === selected ? 700 : 400,
              fontSize: i === selected ? 20 : 16,
              bgcolor: i === selected ? 'action.selected' : 'transparent',
              borderRadius: 2,
            }}
          >
            {pad(i)}
          </Box>
        ))}
        <Box sx={{ height: height * 2 }} />
      </Box>
    </Stack>
  );
}

export function HeatTimeField({
  onTime,
  inlineLabel,
  ...field
}: TextFieldProps & {
  inlineLabel?: string;
  value: string;
  onTime: (value: string) => void;
}) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const wheels = useRef<HTMLDivElement>(null);
  const initial = /^([01]\d|2[0-3]):[0-5]\d$/.test(field.value)
    ? field.value.split(':').map(Number)
    : [12, 0];
  const close = () => setAnchor(null);
  const apply = () => {
    const columns =
      wheels.current?.querySelectorAll<HTMLElement>('[role=spinbutton]');
    if (columns?.length === 2) {
      onTime(
        Array.from(columns, (c) => pad(Math.round(c.scrollTop / height))).join(
          ':',
        ),
      );
      close();
    }
  };
  const clock = (
    <IconButton
      type="button"
      aria-label={
        'Escolher horário de ' +
        (field.id?.endsWith('.time') ? 'início' : 'fim')
      }
      aria-haspopup="dialog"
      aria-expanded={!!anchor}
      onClick={(e) => setAnchor(e.currentTarget)}
    >
      <AccessTime fontSize="small" />
    </IconButton>
  );
  return (
    <>
      {inlineLabel ? (
        <Stack direction="row" alignItems="center" spacing={1} id={field.id}>
          <Typography variant="body2">
            {inlineLabel} · {field.value || 'Não informado'}
          </Typography>
          {!field.disabled && clock}
        </Stack>
      ) : (
        <TextField
          {...field}
          inputProps={{ maxLength: 5, inputMode: 'numeric' }}
          onChange={(e) => {
            const value = e.target.value;
            onTime(
              /^\d{3,4}$/.test(value)
                ? value.slice(0, 2) + ':' + value.slice(2)
                : value,
            );
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">{clock}</InputAdornment>
            ),
          }}
        />
      )}
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{
          role: 'dialog',
          'aria-label': String(field.label),
          sx: { p: 5, borderRadius: 3 },
        }}
        TransitionProps={{
          onEnter: () => {
            wheels.current
              ?.querySelectorAll<HTMLElement>('[role=spinbutton]')
              .forEach((el, i) => {
                el.scrollTop = initial[i] * height;
              });
          },
        }}
      >
        <Stack
          ref={wheels}
          direction="row"
          justifyContent="center"
          spacing={3}
          alignItems="center"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              apply();
            }
          }}
        >
          <Wheel label="Horas" count={24} initial={initial[0]} />
          <Typography aria-hidden sx={{ pt: 6 }}>
            :
          </Typography>
          <Wheel label="Minutos" count={60} initial={initial[1]} />
        </Stack>
        <SModalButtons
          sx={{ mt: 4 }}
          buttons={[
            { text: 'Cancelar', onClick: close, appearance: 'brand-light' },
            { text: 'Aplicar', onClick: apply, appearance: 'brand-heavy' },
          ]}
        />
      </Popover>
    </>
  );
}
