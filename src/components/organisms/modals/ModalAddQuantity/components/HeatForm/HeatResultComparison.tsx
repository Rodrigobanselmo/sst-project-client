import { heatPlotFrame } from './heat-collection-styles';
import { HeatNhoExposurePlot } from './HeatNhoExposurePlot';
import { Box, Stack, Typography } from '@mui/material';
import { unit } from './HeatResultTable';
export { Explain } from './HeatExplanation';

export function ComparisonPlot({
  value,
  limit,
  action,
  uncertainty,
  nhoExposure = false,
  meanBand,
  thresholdLabel = 'Limite',
  valueLabel = 'IBUTG considerado',
  difference,
  relation,
}: {
  value: number;
  limit: number;
  uncertainty?: readonly number[] | null;
  nhoExposure?: boolean;
  meanBand?: string;
  thresholdLabel?: string;
  valueLabel?: string;
  action?: number | null;
  difference: string;
  relation: string;
}) {
  const range = uncertainty?.length === 2 ? uncertainty : null;
  const rangeText = range
    ? 'Região de incerteza acima de ' +
      unit(range[0], '°C') +
      ' até ' +
      unit(range[1], '°C') +
      ', inclusive'
    : '';
  const span = Math.max(
    1,
    Math.ceil(
      Math.max(
        ...(range ?? []).map((v) => Math.abs(v - limit)),
        Math.abs(value - limit),
        Math.abs((action ?? limit) - limit),
      ) * 1.2,
    ),
  );
  const position =
    relation === 'EQUAL' ? 50 : 50 + (50 * (value - limit)) / span;
  const tone =
    relation === 'ABOVE'
      ? 'error.main'
      : relation === 'BELOW'
        ? action != null && value > action + 1e-9
          ? 'warning.main'
          : 'success.main'
        : 'text.primary';
  return (
    <Box
      component="figure"
      role={nhoExposure ? 'group' : 'img'}
      aria-label={
        valueLabel +
        ' ' +
        unit(value, '°C') +
        (action == null ? '' : ' · Nível de ação ' + unit(action, '°C')) +
        (range
          ? ' · ' + rangeText + (nhoExposure ? ' (faixa hachurada)' : '')
          : '') +
        ' · ' +
        thresholdLabel +
        ' ' +
        unit(limit, '°C') +
        ' · ' +
        difference
      }
      sx={{
        m: 0,
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        py: 2,
        px: 3,
        ...heatPlotFrame,
      }}
    >
      {nhoExposure ? (
        <HeatNhoExposurePlot
          meanBand={meanBand}
          {...{ value, limit, action, range, difference, tone, span, position }}
        />
      ) : (
        <>
          <Typography align="center" variant="body2">
            {action != null && (
              <>
                Nível de ação (tracejado) ·{' '}
                <strong>{unit(action, '°C')}</strong> ·{' '}
              </>
            )}
            {thresholdLabel} · <strong>{unit(limit, '°C')}</strong>
          </Typography>
          {range && (
            <Typography align="center" variant="body2">
              {rangeText} (faixa hachurada)
            </Typography>
          )}
          <Box
            sx={{
              mx: 3,
              my: 3,
              height: 6,
              position: 'relative',
              borderRadius: 2,
              bgcolor: 'text.secondary',
            }}
          >
            {action != null && (
              <Box
                sx={{
                  position: 'absolute',
                  zIndex: 1,
                  left: 50 + (50 * (action - limit)) / span + '%',
                  top: -9,
                  height: 24,
                  borderLeft: '2px dashed',
                  borderColor: 'text.primary',
                }}
              />
            )}
            <Box
              sx={{
                position: 'absolute',
                left: Math.min(position, 50) + '%',
                width: Math.abs(position - 50) + '%',
                height: '100%',
                bgcolor: tone,
              }}
            />
            {range && (
              <Box
                sx={{
                  position: 'absolute',
                  top: -5,
                  height: 16,
                  left: 50 + (50 * (range[0] - limit)) / span + '%',
                  width: (50 * (range[1] - range[0])) / span + '%',
                  color: 'text.primary',
                  backgroundImage:
                    'repeating-linear-gradient(120deg, transparent 0 3px, currentColor 3px 4px)',
                }}
              />
            )}
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: -8,
                height: 22,
                width: 2,
                bgcolor: 'text.primary',
                transform: 'translateX(-50%)',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                left: position + '%',
                top: '50%',
                transform: 'translate(-50%,-50%)',
                width: 15,
                height: 15,
                borderRadius: '50%',
                border: '2px solid',
                borderColor: 'text.primary',
                bgcolor: tone,
              }}
            />
          </Box>
          <Stack direction="row" justifyContent="space-between">
            <Typography variant="caption">
              {unit(limit - span, '°C')}
            </Typography>
            <Typography variant="caption">
              {unit(limit + span, '°C')}
            </Typography>
          </Stack>
          <Typography variant="body2" align="center">
            <Box component="span" sx={{ color: tone }}>
              ●
            </Box>{' '}
            {valueLabel} · <strong>{unit(value, '°C')}</strong> · {difference}
          </Typography>
        </>
      )}
    </Box>
  );
}
