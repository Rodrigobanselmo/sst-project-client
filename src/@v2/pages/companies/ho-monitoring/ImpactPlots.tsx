import { Box, Stack, Typography } from '@mui/material';
import { heatPlotFrame } from 'components/organisms/modals/ModalAddQuantity/components/HeatForm/heat-collection-styles';
import { type assess, fmt } from 'core/utils/impact-assessment';

type ScaleProps = {
  title: string;
  value: number;
  reference: number;
  label: string;
  unit: string;
  action?: number;
  ceiling?: number;
  compact?: boolean;
};

function Scale({
  title,
  value,
  reference,
  label,
  unit,
  action,
  ceiling,
  compact,
}: ScaleProps) {
  const delta = value - reference;
  const distance = fmt(Math.abs(delta));
  const relation =
    delta === 0
      ? 'Igual ' +
        (label === 'Limite de tolerância' || label === 'Limite variável'
          ? 'ao limite'
          : 'à referência')
      : (distance === '0' ? 'Menos de 0,001' : distance) +
        ' dB ' +
        (delta > 0 ? 'acima' : 'abaixo');
  const tone =
    delta > 0
      ? 'error.main'
      : delta === 0 || (action != null && value >= action)
        ? 'warning.main'
        : 'success.main';
  const span = Math.max(
    2,
    Math.ceil(
      1.2 *
        Math.max(
          Math.abs(delta),
          reference - (action ?? reference),
          (ceiling ?? reference) - reference,
        ),
    ),
  );
  const position = (x: number) => 50 + 50 * ((x - reference) / span);
  const point = position(value);
  const coincident = ceiling === reference;
  return (
    <Stack
      component="figure"
      sx={{
        ...heatPlotFrame,
        m: 0,
        p: compact ? 3 : 4,
        color: 'text.primary',
        minWidth: 0,
        overflowWrap: 'anywhere',
      }}
      spacing={2}
    >
      <Typography component="figcaption" variant="body2" fontWeight={700}>
        {title}
      </Typography>
      <Typography variant="body2" align="center">
        {label}
        {coincident ? ' e valor teto' : ''} ·{' '}
        <strong>
          {fmt(reference)} {unit}
        </strong>
      </Typography>
      <Box aria-hidden="true" sx={{ mx: 2, px: 2 }}>
        <Box
          sx={{
            height: compact ? 34 : 48,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              height: 6,
              width: '100%',
              bgcolor: 'text.secondary',
              borderRadius: 4,
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              height: 6,
              left: Math.min(point, 50) + '%',
              width: Math.abs(point - 50) + '%',
              bgcolor: tone,
            }}
          />
          {action != null && (
            <Box
              sx={{
                position: 'absolute',
                left: position(action) + '%',
                top: 0,
                height: '65%',
                borderLeft: '2px dashed currentColor',
              }}
            />
          )}
          {ceiling != null && !coincident && (
            <Box
              sx={{
                position: 'absolute',
                left: position(ceiling) + '%',
                bottom: 0,
                height: '65%',
                borderLeft: '4px double currentColor',
              }}
            />
          )}
          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              height: '100%',
              width: 3,
              bgcolor: 'text.primary',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              left: point + '%',
              transform: 'translateX(-50%)',
              height: 15,
              width: 15,
              boxSizing: 'border-box',
              borderRadius: '50%',
              border: '2px solid currentColor',
              bgcolor: tone,
            }}
          />
        </Box>
        <Stack direction="row" justifyContent="space-between">
          <Typography variant="caption">
            {fmt(reference - span)} {unit}
          </Typography>
          <Typography variant="caption">
            {fmt(reference + span)} {unit}
          </Typography>
        </Stack>
      </Box>
      <Typography variant="body2" align="center">
        <Box
          component="span"
          sx={{
            display: 'inline-block',
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: tone,
            mr: 1,
          }}
        />
        Nível medido ·{' '}
        <strong>
          {fmt(value)} {unit}
        </strong>{' '}
        · {relation}
      </Typography>
      {action != null && ceiling != null && (
        <Stack
          direction="row"
          flexWrap="wrap"
          justifyContent="center"
          gap={3}
          sx={{ borderTop: 1, borderColor: 'divider', pt: 2 }}
        >
          <Typography variant="body2">
            <Box
              component="span"
              sx={{ borderLeft: '2px dashed currentColor', mr: 2 }}
            />
            Nível de ação · <strong>{fmt(action)} dB</strong>
          </Typography>
          <Typography variant="body2">
            <Box
              component="span"
              sx={{
                borderLeft: coincident
                  ? '3px solid currentColor'
                  : '4px double currentColor',
                mr: 2,
              }}
            />
            Valor teto · <strong>{fmt(ceiling)} dB</strong>
          </Typography>
        </Stack>
      )}
    </Stack>
  );
}

export function ImpactPlots({
  page,
  r,
  circuit,
  nr,
  nho,
}: {
  page: number;
  r: ReturnType<typeof assess>;
  circuit: string;
  nr: boolean;
  nho: boolean;
}) {
  const compact = page === 34;
  const fast = circuit === 'FAST_C';
  const unit = fast ? 'dB(C)' : 'dB';
  const title = 'NR-15 · ' + (fast ? 'Fast C' : 'Linear Impacto');
  return (
    <Stack
      spacing={3}
      data-field-part={
        compact ? 'Comparação gráfica' : 'Comparação gráfica com as referências'
      }
    >
      {nr &&
        page !== 33 &&
        (!r.na || (!fast && circuit !== 'LINEAR') ? (
          <Typography>
            Para traçar a comparação da NR-15, confira o circuito em 1.5 e as
            leituras em 1.6.
          </Typography>
        ) : (
          <>
            <Scale
              title={title}
              value={r.a}
              reference={r.lt}
              label="Limite de tolerância"
              unit={unit}
              compact={compact}
            />
            {!compact && (
              <Scale
                title="Risco grave e iminente sem proteção adequada"
                value={r.a}
                reference={r.lt + 10}
                label="Patamar de segurança"
                unit={unit}
              />
            )}
          </>
        ))}
      {nho &&
        page !== 32 &&
        (!Number.isFinite(r.b) || r.b <= 0 ? (
          <Typography>
            Confira as leituras Linear Peak em 1.6 para traçar a comparação da
            NHO 01.
          </Typography>
        ) : r.nb ? (
          <Scale
            title={
              'NHO 01 · Linear Peak · ' + fmt(r.n) + ' impactos por jornada'
            }
            value={r.b}
            reference={r.np}
            label="Limite variável"
            unit="dB(Lin)"
            action={r.np - 3}
            ceiling={140}
            compact={compact}
          />
        ) : (
          <>
            <Typography>
              {r.n > 10000
                ? 'A contagem excede 10.000 impactos por jornada.'
                : 'Confira a contagem de impactos em 1.6.'}{' '}
              Sem limite variável disponível, a comparação se restringe ao teto.
            </Typography>
            <Scale
              title="NHO 01 · Linear Peak"
              value={r.b}
              reference={140}
              label="Valor teto"
              unit="dB(Lin)"
              compact={compact}
            />
          </>
        ))}
    </Stack>
  );
}
