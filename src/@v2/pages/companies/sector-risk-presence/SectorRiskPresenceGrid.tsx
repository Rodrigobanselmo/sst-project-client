import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { alpha, useTheme } from '@mui/material';
import { riskScreenColors } from '../risks/risk-screen-colors';
import {
  forwardRef,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';
import { useRiskTableStickyTop } from '../risks/useRiskTableStickyTop';

import {
  Box,
  Popover,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';

import {
  SectorRiskPresence,
  SectorRiskPresenceOrigin,
} from '@v2/services/security/sector-risk-presence/sector-risk-presence.types';

import {
  findSectorRiskPresence,
  originsForSectorRiskPresence,
  presentSectorRiskPresence,
  sectorRiskPresenceCellRef,
  sectorRiskPresenceTooltip,
  SECTOR_RISK_PRESENCE_BAND,
  SECTOR_RISK_PRESENCE_GRID,
  SECTOR_RISK_PRESENCE_INK,
  SECTOR_RISK_PRESENCE_MARK,
  SECTOR_RISK_PRESENCE_SURFACE,
  SectorRiskPresenceOrientation,
  splitSectorRiskPresenceRiskLabel,
} from './sector-risk-presence.presentation';

const NAME_COL_WIDTH = 280;
const MARK_COL_WIDTH = 56;
const ROW_HEIGHT = 36;
const HEADER_HEIGHT = 224;

const PresenceRiskLabel = forwardRef<
  HTMLSpanElement,
  { label: string; vertical?: boolean } & ComponentPropsWithoutRef<'span'>
>(function PresenceRiskLabel({ label, vertical = false, ...props }, ref) {
  const parts = splitSectorRiskPresenceRiskLabel(label);
  return (
    <Box
      component="span"
      ref={ref}
      {...props}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        maxWidth: '100%',
        height: vertical ? HEADER_HEIGHT - 16 : undefined,
        maxHeight: vertical ? HEADER_HEIGHT - 16 : undefined,
        writingMode: vertical ? 'vertical-rl' : undefined,
        transform: vertical ? 'rotate(180deg)' : undefined,
        fontSize: vertical ? 12 : 13,
        lineHeight: 1.2,
        textAlign: 'start',
        whiteSpace: 'nowrap',
      }}
    >
      <Box
        component="span"
        sx={{
          overflow: 'hidden',
          ...(vertical
            ? {
                flex: 1,
                minHeight: 0,
                width: '2.4em',
                whiteSpace: 'normal',
                overflowWrap: 'anywhere',
                textOverflow: 'clip',
              }
            : { textOverflow: 'ellipsis' }),
        }}
      >
        {parts?.name ?? label}
      </Box>
    </Box>
  );
});

export function SectorRiskPresenceGrid({
  data,
  orientation,
  onOpenOrigin,
}: {
  data: SectorRiskPresence;
  orientation: SectorRiskPresenceOrientation;
  onOpenOrigin: (params: {
    origin: SectorRiskPresenceOrigin;
    riskId: string;
    riskLabel: string;
  }) => void;
}) {
  const theme = useTheme();
  const tableRef = useRef<HTMLTableElement>(null);
  const stickyTop = useRiskTableStickyTop(tableRef, orientation);
  const presentation = useMemo(
    () => presentSectorRiskPresence(data, orientation),
    [data, orientation],
  );
  const { rows, columns, cells } = presentation;
  const groupHeight = orientation === 'SECTORS_IN_ROWS' ? 28 : 0;
  const typeGroups = useMemo(() => {
    const labels: Record<string, string> = {
      FIS: 'Físicos',
      QUI: 'Químicos',
      BIO: 'Biológicos',
      ERG: 'Ergonômicos',
      ACI: 'Acidentes',
      OUTROS: 'Outros',
    };
    const groups: {
      code: string;
      label: string;
      color: string;
      count: number;
    }[] = [];
    columns.forEach((column) => {
      const part = splitSectorRiskPresenceRiskLabel(column.label);
      const code =
        part?.code.startsWith('ERG-') || part?.code === 'PSIC'
          ? 'ERG'
          : part?.code || 'OUTROS';
      const color =
        theme.palette.risk[
          code.toLowerCase() as keyof typeof theme.palette.risk
        ] || theme.palette.grey[500];
      const last = groups[groups.length - 1];
      if (last?.code === code) last.count += 1;
      else groups.push({ code, label: labels[code] || code, color, count: 1 });
    });
    return groups;
  }, [columns, theme]);
  const risksById = useMemo(
    () => new Map(data.risks.map((risk) => [risk.id, risk])),
    [data.risks],
  );
  const sectorsById = useMemo(
    () => new Map(data.sectors.map((sector) => [sector.id, sector])),
    [data.sectors],
  );
  const [selected, setSelected] = useState<{
    anchor: HTMLElement;
    riskId: string;
    sectorId: string;
  } | null>(null);

  const selectedRiskLabel = selected
    ? risksById.get(selected.riskId)?.label || ''
    : '';
  const selectedSectorName = selected
    ? sectorsById.get(selected.sectorId)?.name || ''
    : '';
  const selectedOrigins = selected
    ? originsForSectorRiskPresence(data, selected.riskId, selected.sectorId)
    : [];

  return (
    <Box
      sx={{
        ...riskScreenColors(theme),
        '--risk-screen-band': alpha(
          theme.palette.text.secondary,
          theme.palette.mode === 'dark' ? 0.08 : 0.05,
        ),
        '--risk-screen-grid': alpha(
          theme.palette.text.secondary,
          theme.palette.mode === 'dark' ? 0.22 : 0.2,
        ),
      }}
    >
      <TableContainer
        sx={{
          overflow: 'visible',
          border: '1px solid',
          borderColor: `var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`,
          bgcolor: 'transparent',
        }}
      >
        <Table
          ref={tableRef}
          size="small"
          sx={{
            width: NAME_COL_WIDTH + columns.length * MARK_COL_WIDTH,
            backgroundColor: 'transparent',
            borderCollapse: 'separate',
            borderSpacing: 0,
            '& tr > :first-child': {
              borderRight: '2px solid',
              borderRightColor: 'common.white',
            },
          }}
        >
          <TableHead
            sx={{
              '& .MuiTableCell-root': {
                borderBottom: '2px solid',
                borderBottomColor: 'common.white',
              },
            }}
          >
            {orientation === 'SECTORS_IN_ROWS' && (
              <TableRow sx={{ height: groupHeight }}>
                <TableCell
                  sx={{
                    position: 'sticky',
                    left: 0,
                    top: stickyTop,
                    zIndex: 4,
                    bgcolor: 'background.paper',
                    p: 0,
                  }}
                />
                {typeGroups.map((group, index) => (
                  <TableCell
                    key={`${group.code}-${index}`}
                    colSpan={group.count}
                    align="center"
                    sx={{
                      position: 'sticky',
                      top: stickyTop,
                      zIndex: 3,
                      bgcolor: 'background.paper',
                      borderTop: `3px solid ${group.color}`,
                      borderLeft: '1px solid',
                      borderLeftColor: 'divider',
                      height: groupHeight,
                      py: 1,
                      px: 0.5,
                      fontSize: 10,
                      fontWeight: 700,
                      color: 'text.secondary',
                    }}
                  >
                    <Tooltip title={group.label}>
                      <span>
                        {group.count === 1 ? group.code : group.label}
                      </span>
                    </Tooltip>
                  </TableCell>
                ))}
              </TableRow>
            )}
            <TableRow>
              <TableCell
                sx={{
                  position: 'sticky',
                  left: 0,
                  top: stickyTop + groupHeight,
                  zIndex: 4,
                  width: NAME_COL_WIDTH,
                  minWidth: NAME_COL_WIDTH,
                  maxWidth: NAME_COL_WIDTH,
                  height: HEADER_HEIGHT,
                  bgcolor: 'background.paper',
                  color: `var(--risk-screen-ink, ${SECTOR_RISK_PRESENCE_INK})`,
                  borderRight: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,
                  borderBottom: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,
                  fontWeight: 700,
                }}
              >
                {orientation === 'RISKS_IN_ROWS' ? 'Riscos' : 'Setores'}
              </TableCell>
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align="center"
                  sx={{
                    position: 'sticky',
                    top: stickyTop + groupHeight,
                    zIndex: 2,
                    width: MARK_COL_WIDTH,
                    minWidth: MARK_COL_WIDTH,
                    maxWidth: MARK_COL_WIDTH,
                    height: HEADER_HEIGHT,
                    p: 0.5,
                    bgcolor: 'background.paper',
                    borderLeft: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,
                    borderBottom: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,

                    verticalAlign: 'bottom',
                  }}
                >
                  <Tooltip title={column.label}>
                    {orientation === 'SECTORS_IN_ROWS' ? (
                      <PresenceRiskLabel label={column.label} vertical />
                    ) : (
                      <Typography
                        component="span"
                        sx={{
                          display: 'inline-block',
                          writingMode: 'vertical-rl',
                          transform: 'rotate(180deg)',
                          maxHeight: HEADER_HEIGHT - 16,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          fontSize: 12,
                          fontWeight: 600,
                          lineHeight: 1.2,
                          color: `var(--risk-screen-ink, ${SECTOR_RISK_PRESENCE_INK})`,
                        }}
                      >
                        {column.label}
                      </Typography>
                    )}
                  </Tooltip>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, rowIndex) => (
              <TableRow key={row.id} sx={{ height: ROW_HEIGHT }}>
                <TableCell
                  sx={{
                    position: 'sticky',
                    left: 0,
                    zIndex: 1,
                    width: NAME_COL_WIDTH,
                    minWidth: NAME_COL_WIDTH,
                    maxWidth: NAME_COL_WIDTH,
                    height: ROW_HEIGHT,
                    px: 1.5,
                    bgcolor: 'background.paper',
                    color: `var(--risk-screen-ink, ${SECTOR_RISK_PRESENCE_INK})`,
                    borderRight: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,
                    borderBottom: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,
                    borderLeft: row.accent
                      ? `3px solid ${row.accent}`
                      : undefined,
                  }}
                >
                  <Tooltip title={row.label}>
                    {orientation === 'RISKS_IN_ROWS' ? (
                      <PresenceRiskLabel label={row.label} />
                    ) : (
                      <Box
                        component="span"
                        sx={{
                          display: 'block',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          fontSize: 13,
                        }}
                      >
                        {row.label}
                      </Box>
                    )}
                  </Tooltip>
                </TableCell>
                {columns.map((column, columnIndex) => {
                  const pair = sectorRiskPresenceCellRef(
                    orientation,
                    row.id,
                    column.id,
                  );
                  const presence = findSectorRiskPresence(
                    data,
                    pair.riskId,
                    pair.sectorId,
                  );
                  const present = Boolean(
                    cells[rowIndex]?.[columnIndex] && presence,
                  );
                  if (!present || !presence) {
                    return (
                      <TableCell
                        key={column.id}
                        align="center"
                        sx={{
                          width: MARK_COL_WIDTH,
                          minWidth: MARK_COL_WIDTH,
                          height: ROW_HEIGHT,
                          p: 0,
                          bgcolor: 'transparent',
                          borderLeft: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,
                          borderBottom: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,
                        }}
                      />
                    );
                  }

                  const riskLabel = risksById.get(pair.riskId)?.label || '';
                  const sectorName = sectorsById.get(pair.sectorId)?.name || '';
                  const tooltip = sectorRiskPresenceTooltip({
                    riskLabel,
                    sectorName,
                    originCount: presence.originIds.length,
                  });

                  return (
                    <TableCell
                      key={column.id}
                      align="center"
                      sx={{
                        width: MARK_COL_WIDTH,
                        minWidth: MARK_COL_WIDTH,
                        height: ROW_HEIGHT,
                        p: 0,
                        bgcolor: 'transparent',
                        color: `var(--risk-screen-ink, ${SECTOR_RISK_PRESENCE_INK})`,
                        borderLeft: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,
                        borderBottom: `1px solid ${`var(--risk-screen-grid, ${SECTOR_RISK_PRESENCE_GRID})`}`,
                        fontSize: 16,
                        lineHeight: 1,
                      }}
                    >
                      <Tooltip
                        title={tooltip}
                        componentsProps={{
                          tooltip: { sx: { whiteSpace: 'pre-line' } },
                        }}
                      >
                        <Box
                          component="button"
                          type="button"
                          aria-label={tooltip}
                          onClick={(event) =>
                            setSelected({
                              anchor: event.currentTarget,
                              riskId: pair.riskId,
                              sectorId: pair.sectorId,
                            })
                          }
                          sx={{
                            appearance: 'none',
                            border: 0,
                            m: 0,
                            p: 0,
                            width: '100%',
                            height: ROW_HEIGHT,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            background: 'transparent',
                            color: 'inherit',
                            font: 'inherit',
                            fontSize: 16,
                            lineHeight: 1,
                            '&:hover': {
                              bgcolor: `var(--risk-screen-band, ${SECTOR_RISK_PRESENCE_BAND})`,
                            },
                          }}
                        >
                          {SECTOR_RISK_PRESENCE_MARK}
                        </Box>
                      </Tooltip>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Popover
        PaperProps={{ sx: riskScreenColors(theme) }}
        open={Boolean(selected)}
        anchorEl={selected?.anchor}
        onClose={() => setSelected(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Box sx={{ p: 1.5, maxWidth: 360 }}>
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 700,
              color: `var(--risk-screen-ink, ${SECTOR_RISK_PRESENCE_INK})`,
            }}
          >
            {selectedRiskLabel}
          </Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }}>
            Setor: {selectedSectorName}
          </Typography>
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 700,
              mt: 1.5,
              mb: 0.75,
              color: `var(--risk-screen-ink, ${SECTOR_RISK_PRESENCE_INK})`,
            }}
          >
            Origens da presença
          </Typography>
          {selectedOrigins.map((origin) => (
            <SActionButton
              key={origin.id}
              appearance="brand-light"
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                const riskId = selected?.riskId || '';
                const riskLabel = selectedRiskLabel;
                onOpenOrigin({ origin, riskId, riskLabel });
                window.setTimeout(() => setSelected(null), 0);
              }}
              sx={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                px: 1,
                py: 0.5,
                mb: 0.5,
                fontSize: 11,
                lineHeight: 1.4,
                whiteSpace: 'pre-line',
                fontFamily: 'inherit',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              {origin.label}
            </SActionButton>
          ))}
        </Box>
      </Popover>
    </Box>
  );
}
