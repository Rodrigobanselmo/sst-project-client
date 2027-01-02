import React from 'react';
import { Box, Link, Typography } from '@mui/material';
import { unit } from './HeatResultTable';

type Mark = {
  x: number;
  label: string;
  value: number;
  note?: string;
  measured?: boolean;
};
const hatch =
  'repeating-linear-gradient(120deg, transparent 0 4px, currentColor 4px 5px)';
const degrees = (v: number) => unit(v, '°C');

// Keep each pair in axis order. Only the captions move when the markers converge.
function Captions({ marks, top = false }: { marks: Mark[]; top?: boolean }) {
  const ordered = [...marks].sort((a, b) => a.x - b.x);
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        alignItems: top ? 'end' : 'start',
        '--half': 'min(124px, 24%)',
        '--mid':
          ordered.length === 2
            ? 'clamp(calc(2 * var(--half)), ' +
              (ordered[0].x + ordered[1].x) / 2 +
              '%, calc(100% - 2 * var(--half)))'
            : '50%',
      }}
    >
      {ordered.map((mark, i) => {
        const min = i === 0 ? 'var(--half)' : 'calc(var(--mid) + var(--half))';
        const max =
          i === ordered.length - 1
            ? 'calc(100% - var(--half))'
            : 'calc(var(--mid) - var(--half))';
        const center = 'clamp(' + min + ', ' + mark.x + '%, ' + max + ')';
        const edge = top ? 'bottom' : 'top';
        return (
          <React.Fragment key={mark.label}>
            <Box
              sx={{
                width: 'calc(2 * var(--half))',
                flexShrink: 0,
                textAlign: 'center',
                position: 'relative',
                left:
                  'calc(' + center + ' - ' + (2 * i + 1) + ' * var(--half))',
                [top ? 'paddingBottom' : 'paddingTop']: '34px',
                overflowWrap: 'anywhere',
              }}
            >
              <Typography variant="body2">{mark.label}</Typography>
              <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }}>
                {degrees(mark.value)}
              </Typography>
              {mark.note && (
                <Typography variant="body2">{mark.note}</Typography>
              )}
            </Box>
            <Box
              sx={{
                position: 'absolute',
                [edge]: '10px',
                left: 'min(' + center + ', ' + mark.x + '%)',
                width:
                  'max(calc(' +
                  center +
                  ' - ' +
                  mark.x +
                  '%), calc(' +
                  mark.x +
                  '% - ' +
                  center +
                  '))',
                borderTop: '1px solid',
                borderColor: 'text.secondary',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                [edge]: '10px',
                left: center,
                height: '16px',
                borderLeft: '1px solid',
                borderColor: 'text.secondary',
              }}
            />
            {mark.measured && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '-14px',
                  left: mark.x + '%',
                  height: '25px',
                  borderLeft: '1px solid',
                  borderColor: 'text.secondary',
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </Box>
  );
}

export function HeatNhoExposurePlot({
  meanBand,
  value,
  limit,
  action,
  range,
  difference,
  tone,
  span,
  position,
}: {
  meanBand?: string;
  value: number;
  limit: number;
  action?: number | null;
  range: readonly number[] | null;
  difference: string;
  tone: string;
  span: number;
  position: number;
}) {
  const x = (n: number) => 50 + (50 * (n - limit)) / span;
  const top: Mark[] = [
    {
      x: 50,
      label: 'Limite de exposição',
      value: limit,
      note: range ? 'Fim da região de incerteza' : undefined,
    },
  ];
  if (action != null)
    top.unshift({ x: x(action), label: 'Nível de ação', value: action });
  const bottom: Mark[] = [
    {
      x: position,
      label: 'IBUTG considerado',
      value,
      note: difference,
      measured: true,
    },
  ];
  if (range)
    bottom.unshift({
      x: x(range[0]),
      label: 'Início da região de incerteza',
      value: range[0],
    });
  const line = {
    position: 'absolute',
    top: '-10px',
    height: '48px',
    transform: 'translateX(-50%)',
    borderLeft: '2px solid',
  };
  return (
    <Box sx={{ color: 'text.primary', py: 2 }}>
      <Captions marks={top} top />
      <Box sx={{ position: 'relative', height: '28px' }}>
        <Box
          sx={{
            position: 'absolute',
            top: '11px',
            width: '100%',
            height: '6px',
            bgcolor: 'text.secondary',
            borderRadius: 2,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: '11px',
            left: Math.min(position, 50) + '%',
            width: Math.abs(position - 50) + '%',
            height: '6px',
            bgcolor: tone,
          }}
        />
        {range && (
          <>
            <Box
              sx={{
                position: 'absolute',
                left: x(range[0]) + '%',
                width: x(range[1]) - x(range[0]) + '%',
                height: '100%',
                backgroundImage: hatch,
              }}
            />
            <Box
              sx={{ ...line, top: 0, height: '39px', left: x(range[0]) + '%' }}
            />
          </>
        )}
        {action != null && (
          <Box
            sx={{ ...line, left: x(action) + '%', borderLeftStyle: 'dashed' }}
          />
        )}
        <Box sx={{ ...line, left: '50%', borderLeftWidth: '3px' }} />
        <Box
          sx={{
            position: 'absolute',
            zIndex: 1,
            left: position + '%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 16,
            height: 16,
            borderRadius: '50%',
            border: '2px solid',
            bgcolor: tone,
          }}
        />
      </Box>
      <Captions marks={bottom} />
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mt: 3,
          color: 'text.secondary',
        }}
      >
        <Typography variant="caption">{degrees(limit - span)}</Typography>
        {range && (
          <Typography variant="caption" align="center">
            <Box
              component="span"
              sx={{
                display: 'inline-block',
                width: 22,
                height: 10,
                mr: 1,
                backgroundImage: hatch,
              }}
            />
            Região de incerteza
          </Typography>
        )}
        <Typography variant="caption">{degrees(limit + span)}</Typography>
      </Box>
      {range && action != null && (
        <NhoDecisionBands
          action={action}
          lower={range[0]}
          limit={limit}
          edges={[0, x(action), x(range[0]), 50, 100]}
          active={meanBand}
        />
      )}
    </Box>
  );
}

function NhoDecisionBands({
  action,
  lower,
  limit,
  edges,
  active,
}: {
  action: number;
  lower: number;
  limit: number;
  edges: number[];
  active?: string;
}) {
  const bands = [
    {
      id: 'ACCEPTABLE',
      title: 'Aceitável',
      interval: 'Até ' + degrees(action),
      conduct: 'Manter, no mínimo, as condições existentes.',
      color: 'success.main',
    },
    {
      id: 'ACTION_EXCEEDED',
      title: 'Nível de ação ultrapassado',
      interval: 'Acima de ' + degrees(action) + ' até ' + degrees(lower),
      conduct: 'Adotar, no mínimo, medidas preventivas.',
      color: 'warning.main',
    },
    {
      id: 'UNCERTAINTY',
      title: 'Região de incerteza',
      interval: 'Acima de ' + degrees(lower) + ' até ' + degrees(limit),
      conduct:
        'Adotar medidas preventivas e corretivas para reduzir a exposição.',
      color: 'warning.dark',
    },
    {
      id: 'LIMIT_EXCEEDED',
      title: 'Limite de exposição ultrapassado',
      interval: 'Acima de ' + degrees(limit),
      conduct: 'Adotar imediatamente medidas corretivas.',
      color: 'error.main',
    },
  ];
  // Keep arrow lengths proportional. Below the minimum readable spacing,
  // use the explicit intervals alone instead of crowding the boundary labels.
  const spacing = Math.min(edges[2] - edges[1], edges[3] - edges[2]);
  const minWidth = Math.max(
    680,
    Math.ceil(7600 / spacing),
    Math.ceil(3500 / edges[1]),
  );
  return (
    <Box
      sx={{
        containerType: 'inline-size',
        mt: 4,
        pt: 3,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 700, mb: 3 }}>
        Conduta recomendada por faixa de IBUTG médio ajustado
      </Typography>
      <Box
        aria-hidden
        sx={{
          display: 'none',
          ['@container (min-width: ' + minWidth + 'px)']: { display: 'block' },
          position: 'relative',
          height: '84px',
        }}
      >
        {[action, lower, limit].map((v, i) => (
          <Typography
            key={i}
            variant="caption"
            sx={{
              position: 'absolute',
              left: edges[i + 1] + '%',
              transform: 'translateX(-50%)',
              whiteSpace: 'nowrap',
              fontWeight: 700,
              '&::after': {
                content: '""',
                position: 'absolute',
                left: '50%',
                top: '22px',
                height: '17px',
                borderLeft: '1px solid',
              },
            }}
          >
            {degrees(v)}
          </Typography>
        ))}
        {bands.map((b, i) => {
          const mid = (edges[i] + edges[i + 1]) / 2;
          const dest = 12.5 + 25 * i;
          return (
            <React.Fragment key={b.id}>
              <Box
                sx={{
                  position: 'absolute',
                  left: edges[i] + '%',
                  width: edges[i + 1] - edges[i] + '%',
                  top: '30px',
                  color: b.color,
                }}
              >
                <Box
                  sx={{
                    mx: '5px',
                    borderTop: '2px solid',
                    position: 'relative',
                    '&::before, &::after': {
                      content: '""',
                      position: 'absolute',
                      top: '-5px',
                      width: '8px',
                      height: '8px',
                      borderLeft: '2px solid',
                      borderBottom: '2px solid',
                    },
                    '&::before': { left: 0, transform: 'rotate(45deg)' },
                    '&::after': { right: 0, transform: 'rotate(225deg)' },
                    ...(i === 0 && { '&::after': { display: 'none' } }),
                    ...(i === 3 && { '&::before': { display: 'none' } }),
                  }}
                />
              </Box>
              <Box
                component="svg"
                viewBox="0 0 100 50"
                preserveAspectRatio="none"
                sx={{
                  position: 'absolute',
                  top: '32px',
                  left: 0,
                  width: '100%',
                  height: '52px',
                  color: b.color,
                  opacity: theme => b.id === active ? 1 : theme.palette.mode === 'dark' ? 0.65 : 0.85,
                }}
              >
                <path
                  d={`M${mid} 0 C${mid} 25 ${dest} 25 ${dest} 50`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={b.id === active ? 2 : 1}
                  vectorEffect="non-scaling-stroke"
                />
              </Box>
            </React.Fragment>
          );
        })}
      </Box>
      <Box
        component="ol"
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          display: 'grid',
          gridTemplateColumns: '1fr',
          rowGap: 3,
          '@container (min-width: 420px)': {
            gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
          },
          '@container (min-width: 680px)': {
            gridTemplateColumns: 'repeat(4,minmax(0,1fr))',
          },
        }}
      >
        {bands.map((b) => (
          <Box
            key={b.id}
            component="li"
            aria-current={active === b.id ? 'true' : undefined}
            sx={{
              mx: 1,
              px: 3,
              py: 2,
              borderTop: '3px solid',
              borderColor: b.color,
              bgcolor: active === b.id ? 'action.selected' : 'transparent',
              overflowWrap: 'anywhere',
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {b.title}
            </Typography>
            <Typography variant="body2" sx={{ my: 1, fontWeight: 600 }}>
              {b.interval}
            </Typography>
            <Typography variant="body2">{b.conduct}</Typography>
            {active === b.id && (
              <Typography
                variant="caption"
                sx={{ display: 'block', mt: 2, fontWeight: 700 }}
              >
                <Box component="span" sx={{ color: b.color }}>
                  ●
                </Box>{' '}
                Faixa da média avaliada
              </Typography>
            )}
          </Box>
        ))}
      </Box>
      <Link
        href="/biblioteca/fundacentro-nho-06-2025.pdf#page=40"
        target="_blank"
        rel="noopener noreferrer"
        variant="caption"
        sx={{ display: 'inline-block', color: 'text.primary', mt: 3 }}
      >
        Fundacentro · NHO 06 (2025), item 9.1, Quadro 3, p. 39
      </Link>
    </Box>
  );
}
