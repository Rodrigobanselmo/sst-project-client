import {
  inventoryEpiCode,
  inventoryEpiLegend,
} from './inventory-epi-reference';
import { probabilityContentIsVertical } from './probability-content-orientation';
import {
  INVENTORY_RISK_PILL_LENGTH,
  INVENTORY_RISK_PILL_THICKNESS,
  inventoryRiskPillTextColor,
} from './inventory-risk-pill';
import { inventoryScreenAlignmentSetting } from './risk-inventory.presentation';
import { inventoryRecommendationsText } from './risk-inventory.presentation';
import { riskScreenColors } from '../risks/risk-screen-colors';
import { RiskTypeGlassTag } from 'components/atoms/STagRisk/RiskTypeGlassTag';
import { riskTypeGlassColorKey } from 'components/atoms/STagRisk/risk-type-glass.styles';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { useState, type ReactNode } from 'react';

import {
  RiskInventoryColumnsPreference,
  RiskInventoryExtraColumnSetting,
  RiskInventoryOptionalColumnSetting,
  RiskInventoryPresentation,
  RiskInventoryRow,
  RiskInventoryUnit,
} from '@v2/services/security/risk-inventory/risk-inventory.types';

import {
  inventoryDefaultColumnLabel,
  inventoryExposedEmployeeText,
  inventoryExtraColumnHeaderOrientation,
  inventoryExtraColumnLabel,
  inventoryExtraColumnOrientation,
  inventoryExtraColumnWidthWeight,
  inventoryOptionalColumnLabel,
  inventoryOptionalColumnOrientation,
  inventoryOptionalColumnHeaderOrientation,
  inventoryOptionalColumnWidthWeight,
  inventoryOptionalCriteriaText,
  inventoryPresentationColor,
  inventoryPresentationText,
  inventoryProbabilityHint,
  inventoryProbabilityText,
  inventoryResidualProbabilityText,
  inventoryVerticalHeaderBoxPx,
  inventoryScreenColumnHeaderLabel,
  inventoryScreenColumnHeaderOrientation,
  inventoryScreenColumnLayout,
  inventoryTableMinWidth,
  inventoryWidthPercent,
  inventoryColumnFamily,
  inventoryHeaderRuns,
  inventoryOrderColumnScreenOnly,
  inventoryOrderColumnVisible,
  inventoryScreenColumnOrientation,
  resolveInventoryColumnOrder,
  inventoryUnitScopeText,
  inventoryVerticalRiskText,
  inventoryVisibleExtraColumns,
  inventoryVisibleOptionalColumns,
  INVENTORY_SCREEN_ONLY_HINT,
  INVENTORY_VERTICAL_LINE_PX,
  INVENTORY_VERTICAL_ROTATION,
  INVENTORY_VERTICAL_STACK_PX,
  INVENTORY_EMPTY,
  INVENTORY_EXPOSED_LABEL,
  INVENTORY_SCOPE_LABEL,
} from './risk-inventory.presentation';

/** Screen-only (visible, not in Word): mute text, keep normal table background. */
const screenOnlySx = {
  color: 'var(--risk-screen-muted, rgba(0, 0, 0, 0.38))',
} as const;

const columns = [
  { id: 'type', key: 'TYPE', label: inventoryDefaultColumnLabel('TYPE') },
  { id: 'origin', key: 'ORIGIN', label: inventoryDefaultColumnLabel('ORIGIN') },
  { id: 'hazard', key: 'HAZARD', label: inventoryDefaultColumnLabel('HAZARD') },
  { id: 'damage', key: 'DAMAGE', label: inventoryDefaultColumnLabel('DAMAGE') },
  {
    id: 'source',
    key: 'GENERATING_SOURCE',
    label: inventoryDefaultColumnLabel('GENERATING_SOURCE'),
  },
  { id: 'epi', key: 'EPI', label: inventoryDefaultColumnLabel('EPI') },
  {
    id: 'epc',
    key: 'ENGINEERING',
    label: inventoryDefaultColumnLabel('ENGINEERING'),
  },
  {
    id: 'adm',
    key: 'ADMINISTRATIVE',
    label: inventoryDefaultColumnLabel('ADMINISTRATIVE'),
  },
  {
    id: 'severity',
    key: 'SEVERITY',
    label: inventoryDefaultColumnLabel('SEVERITY'),
  },
  {
    id: 'probability',
    key: 'PROBABILITY',
    label: inventoryDefaultColumnLabel('PROBABILITY'),
  },
  {
    id: 'real',
    key: 'REAL_RISK',
    label: inventoryDefaultColumnLabel('REAL_RISK'),
  },
  {
    id: 'recs',
    key: 'RECOMMENDATIONS',
    label: inventoryDefaultColumnLabel('RECOMMENDATIONS'),
  },
  {
    id: 'pAfter',
    key: 'PROBABILITY_RESIDUAL',
    label: inventoryDefaultColumnLabel('PROBABILITY_RESIDUAL'),
  },
  {
    id: 'residual',
    key: 'RESIDUAL_RISK',
    label: inventoryDefaultColumnLabel('RESIDUAL_RISK'),
  },
] as const;

type InventoryColumnId = (typeof columns)[number]['id'];

type InventorySlot =
  | {
      kind: 'native';
      id: InventoryColumnId;
      label: string;
      dividerBefore: boolean;
      weight: number;
      screenOnly: boolean;
    }
  | { kind: 'extra'; extra: ExtraLayout; dividerBefore: boolean }
  | { kind: 'optional'; optional: OptionalLayout; dividerBefore: boolean };

const cellSx = {
  verticalAlign: 'top',
  whiteSpace: 'pre-line',
  fontSize: 13,
  lineHeight: 1.35,
  py: 1,
};

const INVENTORY_GROUP_HEADER_PX = 32;

function columnLayout(
  preference: RiskInventoryColumnsPreference | null,
  columnId: InventoryColumnId,
) {
  return inventoryScreenColumnLayout(preference, columnId);
}

const residualDividerSx = {
  borderLeft: '2px solid',
  borderLeftColor: 'text.primary',
};

function textOrEmpty(value: string | number | null | undefined): string {
  if (value == null) return INVENTORY_EMPTY;
  const text = String(value).trim();
  return text || INVENTORY_EMPTY;
}

function VerticalText({
  text,
  title,
  tone,
  linePx = INVENTORY_VERTICAL_LINE_PX,
  stackPx,
  align = 'center',
  contentAlignY = 'bottom',
  textAlignment,
}: {
  text: string;
  title?: string;
  tone?: { bgcolor: string; color: string };
  linePx?: number;
  stackPx: number;
  align?: 'left' | 'center' | 'right' | 'justify';
  contentAlignY?: 'bottom' | 'top' | 'center';
  textAlignment?: 'left' | 'center' | 'right' | 'justify';
}) {
  return (
    <Box
      component="span"
      title={title ?? text}
      sx={{
        position: 'relative',
        display: 'inline-block',
        height: linePx,
        width: stackPx,
        maxHeight: linePx,
        maxWidth: stackPx,
        overflow: 'hidden',
        verticalAlign: contentAlignY === 'top' ? 'top' : 'middle',
        textAlign: align,
      }}
    >
      <Box
        component="span"
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: linePx,
          height: stackPx,
          boxSizing: 'border-box',
          transform: `translate(-50%, -50%) ${INVENTORY_VERTICAL_ROTATION}`,
          transformOrigin: 'center center',
          overflow: 'hidden',
          whiteSpace: 'normal',
          overflowWrap: 'anywhere',
          wordBreak: 'break-word',
          lineHeight: 1.25,
          display:
            contentAlignY === 'top' || contentAlignY === 'center'
              ? 'flex'
              : 'block',
          alignItems:
            contentAlignY === 'top' || contentAlignY === 'center'
              ? align === 'left'
                ? 'flex-start'
                : 'center'
              : undefined,
          justifyContent:
            contentAlignY === 'center'
              ? 'center'
              : contentAlignY === 'top'
                ? 'flex-end'
                : undefined,
          // After rotate(-90deg) the cross axis is the column width. flex-start is the same
          // edge the block header uses, so it lands on the left. center keeps the RO badge
          // in the middle. flex-end on the long axis still maps to the top of the row.
          textAlign: textAlignment ?? 'left',
          ...(textAlignment && contentAlignY !== 'center'
            ? { display: 'block' }
            : {}),
        }}
      >
        {tone ? (
          <Box
            component="span"
            sx={{
              bgcolor: tone.bgcolor,
              color: tone.color,
              fontWeight: 600,
              fontSize: 13,
              px: 0.75,
              py: 0.25,
              borderRadius: 1,
            }}
          >
            {text}
          </Box>
        ) : (
          text
        )}
      </Box>
    </Box>
  );
}

function RiskPill({
  presentation,
  compact = false,
  stackPx,
  contentAlignY = 'bottom',
  textAlignment,
}: {
  presentation: RiskInventoryPresentation | null;
  compact?: boolean;
  stackPx: number;
  contentAlignY?: 'bottom' | 'top' | 'center';
  textAlignment?: 'left' | 'center' | 'right' | 'justify';
}) {
  const fullLabel = inventoryPresentationText(presentation);
  const label = compact ? inventoryVerticalRiskText(presentation) : fullLabel;
  const color = inventoryPresentationColor(presentation);
  if (label === INVENTORY_EMPTY) {
    return <Typography sx={{ fontSize: 13 }}>{INVENTORY_EMPTY}</Typography>;
  }

  const background = color
    ? color.startsWith('#')
      ? color
      : `#${color}`
    : 'var(--risk-screen-band, #f5f5f5)';
  const pill = (
    <Box
      component="span"
      data-inventory-risk-pill="true"
      title={fullLabel}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        width: `${INVENTORY_RISK_PILL_LENGTH}px`,
        height: `${INVENTORY_RISK_PILL_THICKNESS}px`,
        flexShrink: 0,
        px: '12px',
        py: '6px',
        borderRadius: '20px',
        bgcolor: background,
        border: '1px solid',
        borderColor:
          color && inventoryRiskPillTextColor(color) === '#ffffff'
            ? '#ffffff66'
            : '#00000026',
        color: color ? inventoryRiskPillTextColor(color) : 'text.primary',
        fontWeight: 600,
        fontSize: '13px',
        lineHeight: '14px',
        whiteSpace: 'normal',
        overflowWrap: 'anywhere',
        textAlign: textAlignment ?? 'center',
      }}
    >
      {label}
    </Box>
  );
  if (!compact) return pill;
  return (
    <Box
      component="span"
      sx={{
        position: 'relative',
        display: 'inline-block',
        width: `${Math.max(stackPx, INVENTORY_RISK_PILL_THICKNESS + 4)}px`,
        height: `${INVENTORY_RISK_PILL_LENGTH + 4}px`,
        verticalAlign: contentAlignY === 'top' ? 'top' : 'middle',
      }}
    >
      <Box
        component="span"
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          display: 'inline-flex',
          transform: `translate(-50%, -50%) ${INVENTORY_VERTICAL_ROTATION}`,
          transformOrigin: 'center',
        }}
      >
        {pill}
      </Box>
    </Box>
  );
}

type ExtraLayout = {
  key: RiskInventoryExtraColumnSetting['key'];
  label: string;
  weight: number;
  align: 'left' | 'center';
  vertical: boolean;
  headerVertical: boolean;
  stackPx: number;
  screenOnly: boolean;
};

type OptionalLayout = {
  key: RiskInventoryOptionalColumnSetting['key'];
  label: string;
  weight: number;
  align: 'left' | 'center';
  vertical: boolean;
  headerVertical: boolean;
  stackPx: number;
  screenOnly: boolean;
};

function extraLayoutsFor(
  preference: RiskInventoryColumnsPreference | null,
): ExtraLayout[] {
  return inventoryVisibleExtraColumns(preference).map((column) => ({
    key: column.key,
    label: inventoryExtraColumnLabel(column),
    weight: inventoryExtraColumnWidthWeight(column),
    align: column.key === 'symptoms' ? 'left' : 'center',
    vertical: inventoryExtraColumnOrientation(column) === 'VERTICAL',
    headerVertical:
      inventoryExtraColumnHeaderOrientation(column) === 'VERTICAL',
    stackPx:
      column.key === 'symptoms' || column.key === 'propagation'
        ? INVENTORY_VERTICAL_STACK_PX
        : 44,
    screenOnly: inventoryOrderColumnScreenOnly(preference, column.key),
  }));
}

function optionalLayoutsFor(
  preference: RiskInventoryColumnsPreference | null,
): OptionalLayout[] {
  return inventoryVisibleOptionalColumns(preference).map((column) => ({
    key: column.key,
    label: inventoryOptionalColumnLabel(column),
    weight: inventoryOptionalColumnWidthWeight(column),
    align: 'left' as const,
    vertical: inventoryOptionalColumnOrientation(column) === 'VERTICAL',
    headerVertical:
      inventoryOptionalColumnHeaderOrientation(column) === 'VERTICAL',
    stackPx: INVENTORY_VERTICAL_STACK_PX,
    screenOnly: inventoryOrderColumnScreenOnly(preference, column.key),
  }));
}

function InventoryRow({
  row,
  slots,
  columnPreference,
}: {
  row: RiskInventoryRow;
  slots: readonly InventorySlot[];
  columnPreference: RiskInventoryColumnsPreference | null;
}) {
  const setting = (id: InventoryColumnId) =>
    inventoryScreenAlignmentSetting(columnPreference, id);
  const textAlignment = (id: InventoryColumnId) =>
    setting(id)?.alignment?.toLowerCase() as
      | 'left'
      | 'center'
      | 'right'
      | 'justify'
      | undefined;
  const cellPosition = (id: InventoryColumnId) => {
    const position = setting(id)?.verticalAlignment;
    return position === 'CENTER'
      ? 'middle'
      : (position?.toLowerCase() as 'top' | 'bottom' | undefined);
  };
  const probabilityHint = inventoryProbabilityHint(row);
  const vertical = (columnId: InventoryColumnId) =>
    inventoryScreenColumnOrientation(columnPreference, columnId) === 'VERTICAL';
  const layout = (columnId: InventoryColumnId) =>
    columnLayout(columnPreference, columnId);
  const pad = (columnId: InventoryColumnId) =>
    layout(columnId).role === 'text' ? {} : { px: 0.5 };
  const renderText = (
    columnId: InventoryColumnId,
    text: string,
    extraTitle?: string | null,
  ) => {
    const probabilityColumn =
      columnId === 'probability' || columnId === 'pAfter';
    const textException =
      probabilityColumn && probabilityContentIsVertical(text, false);
    if (
      !(probabilityColumn
        ? probabilityContentIsVertical(text, vertical(columnId))
        : vertical(columnId))
    )
      return text;
    const title = [text, extraTitle].filter(Boolean).join('\n');
    if (textException && columnId === 'probability' && row.quantitativeProbabilityText?.includes(' · ')) {
      // Keep the measurement in flow so the row can grow with multiple readings.
      const [classification, ...measurements] = text.split(' · ');
      return (
        <Box component="span" title={title} sx={{
          display: 'inline-block', writingMode: 'vertical-rl', transform: 'rotate(180deg)',
          whiteSpace: 'normal', overflowWrap: 'anywhere', lineHeight: 1.2,
          fontSize: 12, textAlign: 'center', maxInlineSize: Math.max(320, measurements.join(' · ').length * 4),
        }}>
          {classification}
          <Box component="span" sx={{ display: 'block', fontWeight: 600 }}>
            {measurements.join(' · ')}
          </Box>
        </Box>
      );
    }
    if (textException) {
      return (
        <Box
          component="span"
          title={title}
          sx={{
            position: 'absolute',
            inset: '4px 2px',
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            transform: 'rotate(180deg)',
            whiteSpace: 'normal',
            overflowWrap: 'anywhere',
            lineHeight: 1.15,
            fontSize: 12,
            textAlign: 'center',
            alignContent: 'center',
            overflow: 'hidden',
          }}
        >
          {text}
        </Box>
      );
    }
    return (
      <VerticalText
        text={text}
        title={title}
        stackPx={layout(columnId).stackPx}
        align={columnId === 'type' ? 'left' : layout(columnId).align}
        contentAlignY={
          cellPosition(columnId) === 'middle'
            ? 'center'
            : columnId === 'type'
              ? 'top'
              : 'bottom'
        }
        textAlignment={textAlignment(columnId)}
      />
    );
  };
  const renderItems = (
    columnId: InventoryColumnId,
    values: string[],
    emptyText = INVENTORY_EMPTY,
  ) => {
    const items = values.map((value) => value.trim()).filter(Boolean);
    if (!items.length) return renderText(columnId, emptyText);
    return (
      <Box>
        {items.map((item, index) => (
          <Box
            key={`${index}-${item}`}
            sx={
              index > 0
                ? {
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    mt: '6px',
                    pt: '6px',
                  }
                : undefined
            }
          >
            {renderText(columnId, item)}
          </Box>
        ))}
      </Box>
    );
  };
  const content = (columnId: InventoryColumnId) => {
    if (columnId === 'type') {
      const label = textOrEmpty(row.riskTypeLabel || row.riskType);
      if (label === INVENTORY_EMPTY) return renderText('type', label);
      return (
        <RiskTypeGlassTag
          code={
            riskTypeGlassColorKey(row.riskTypeLabel)
              ? row.riskTypeLabel
              : row.riskType
          }
          label={label}
          vertical={vertical('type')}
        />
      );
    }
    if (columnId === 'origin')
      return renderText('origin', textOrEmpty(row.originText));
    if (columnId === 'hazard')
      return renderText('hazard', textOrEmpty(row.hazardName));
    if (columnId === 'damage')
      return renderText('damage', textOrEmpty(row.damage));
    if (columnId === 'source')
      return renderItems('source', row.generatingSources);
    if (columnId === 'epi') {
      const codes = [...new Set(row.epis.map(inventoryEpiCode))];
      if (!codes.length) return INVENTORY_EMPTY;
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          {codes.map((code) => (
            <Box
              key={code}
              component="span"
              sx={
                vertical('epi')
                  ? {
                      writingMode: 'vertical-rl',
                      textOrientation: 'mixed',
                      transform: 'rotate(180deg)',
                      whiteSpace: 'normal',
                      maxHeight: '140px',
                      overflowWrap: 'anywhere',
                    }
                  : { overflowWrap: 'anywhere' }
              }
            >
              {code}
            </Box>
          ))}
        </Box>
      );
    }
    if (columnId === 'epc') return renderItems('epc', row.engineeringMeasures);
    if (columnId === 'adm')
      return renderItems('adm', row.administrativeMeasures);
    if (columnId === 'severity')
      return renderText('severity', textOrEmpty(row.severity));
    if (columnId === 'probability')
      return renderText(
        'probability',
        inventoryProbabilityText(row),
        probabilityHint,
      );
    if (columnId === 'real') {
      return (
        <RiskPill
          presentation={row.realRisk}
          compact={vertical('real')}
          stackPx={layout('real').stackPx}
          contentAlignY={cellPosition('real') === 'middle' ? 'center' : 'top'}
          textAlignment={textAlignment('real')}
        />
      );
    }
    if (columnId === 'recs')
      return renderItems(
        'recs',
        row.recommendations,
        inventoryRecommendationsText(row),
      );
    if (columnId === 'pAfter')
      return renderText('pAfter', inventoryResidualProbabilityText(row));
    return (
      <RiskPill
        presentation={row.residual.presentation}
        compact={vertical('residual')}
        stackPx={layout('residual').stackPx}
        contentAlignY={cellPosition('residual') === 'middle' ? 'center' : 'top'}
        textAlignment={textAlignment('residual')}
      />
    );
  };

  return (
    <TableRow>
      {slots.map((slot) => {
        if (slot.kind === 'extra') {
          const column = slot.extra;
          const text =
            row.technicalValues?.[column.key]?.trim() || INVENTORY_EMPTY;
          return (
            <TableCell
              key={column.key}
              align={column.align}
              sx={{
                ...cellSx,
                ...(column.align === 'center' ? { px: 0.5 } : {}),
                ...(slot.dividerBefore ? residualDividerSx : {}),
                ...(column.screenOnly ? screenOnlySx : {}),
              }}
            >
              {column.vertical ? (
                <VerticalText
                  text={text}
                  title={text}
                  stackPx={column.stackPx}
                  align={column.align}
                />
              ) : (
                text
              )}
            </TableCell>
          );
        }
        if (slot.kind === 'optional') {
          const column = slot.optional;
          const text = inventoryOptionalCriteriaText(row, column.key);
          return (
            <TableCell
              key={column.key}
              align={column.align}
              sx={{
                ...cellSx,
                ...(slot.dividerBefore ? residualDividerSx : {}),
                ...(column.screenOnly ? screenOnlySx : {}),
              }}
            >
              {column.vertical ? (
                <VerticalText
                  text={text}
                  title={text}
                  stackPx={column.stackPx}
                  align={column.align}
                />
              ) : (
                text
              )}
            </TableCell>
          );
        }
        return (
          <TableCell
            key={slot.id}
            align={
              textAlignment(slot.id) ??
              (slot.id === 'type' ? 'left' : layout(slot.id).align)
            }
            sx={{
              ...cellSx,
              ...pad(slot.id),
              ...(slot.id === 'probability' || slot.id === 'pAfter'
                ? { position: 'relative' }
                : {}),
              ...(slot.id === 'hazard' ? { fontWeight: 600 } : {}),
              ...(slot.id === 'severity' ||
              slot.id === 'probability' ||
              slot.id === 'pAfter'
                ? { fontWeight: 700 }
                : {}),
              ...(slot.id === 'real' || slot.id === 'residual'
                ? { ...(vertical(slot.id) ? { verticalAlign: 'top' } : {}) }
                : {}),
              ...(slot.dividerBefore ? residualDividerSx : {}),
              ...(slot.screenOnly ? screenOnlySx : {}),
              ...(cellPosition(slot.id)
                ? { verticalAlign: cellPosition(slot.id) }
                : {}),
            }}
          >
            {content(slot.id)}
          </TableCell>
        );
      })}
    </TableRow>
  );
}

function UnitHeader({
  unit,
  expanded,
  onToggle,
  showTitle,
}: {
  unit: RiskInventoryUnit;
  expanded: boolean;
  onToggle: () => void;
  showTitle: boolean;
}) {
  return (
    <Box
      component="button"
      type="button"
      aria-expanded={expanded}
      aria-label={showTitle ? unit.name : 'Grupo de riscos'}
      onClick={onToggle}
      sx={{
        display: 'flex',
        width: '100%',
        alignItems: 'center',
        gap: 1,
        px: 1.5,
        py: 1.25,
        bgcolor: 'transparent',
        border: 0,
        borderBottom: expanded ? '1px solid' : 'none',
        borderColor: 'divider',
        borderRadius: 0,
        cursor: 'pointer',
        textAlign: 'left',
        color: 'inherit',
        font: 'inherit',
      }}
    >
      <ExpandMoreIcon
        sx={{
          fontSize: '1.4rem',
          color: 'text.secondary',
          flexShrink: 0,
          transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
          transition: 'transform 0.15s ease',
        }}
      />
      <Typography
        component="span"
        variant="subtitle1"
        sx={{ fontWeight: 700, lineHeight: 1.3 }}
      >
        {showTitle ? unit.name : 'Grupo de riscos'}
      </Typography>
    </Box>
  );
}

function UnitDetails({
  unit,
  preference,
}: {
  unit: RiskInventoryUnit;
  preference: RiskInventoryColumnsPreference | null;
}) {
  const visible = (key: string) =>
    preference?.header?.find((item) => item.key === key)?.visible ?? true;
  const scope = inventoryUnitScopeText(unit.scope);

  return (
    <Box sx={{ px: 1.5, pt: 1, pb: 1.25 }}>
      {unit.description && visible('DESCRIPTION') ? (
        <Typography variant="body2">{unit.description}</Typography>
      ) : null}
      {scope && visible('SCOPE') ? (
        <Typography variant="body2" sx={{ mt: unit.description ? 0.75 : 0 }}>
          <Box component="span" sx={{ fontWeight: 700 }}>
            {INVENTORY_SCOPE_LABEL}{' '}
          </Box>
          {scope}
        </Typography>
      ) : null}
      {visible('EXPOSED_COUNT') ? (
        <Typography variant="body2" sx={{ mt: 0.25 }}>
          <Box component="span" sx={{ fontWeight: 700 }}>
            {INVENTORY_EXPOSED_LABEL}{' '}
          </Box>
          {inventoryExposedEmployeeText(unit.exposedEmployeeCount)}
        </Typography>
      ) : null}
    </Box>
  );
}

export function RiskInventoryTable({
  units,
  columnPreference = null,
}: {
  units: RiskInventoryUnit[];
  columnPreference?: RiskInventoryColumnsPreference | null;
}) {
  const theme = useTheme();
  const nativeByKey = new Map(columns.map((column) => [column.key, column]));
  const extrasByKey = new Map(
    extraLayoutsFor(columnPreference).map((column) => [column.key, column]),
  );
  const optionalsByKey = new Map(
    optionalLayoutsFor(columnPreference).map((column) => [column.key, column]),
  );
  const logicalOrder = resolveInventoryColumnOrder(columnPreference);
  const visibleKeys = logicalOrder.filter((key) =>
    inventoryOrderColumnVisible(columnPreference, key),
  );
  const hasReadings = units.some(unit => unit.rows.some(row => row.quantitativeProbabilityText?.includes(' · ')));
  const slots: InventorySlot[] = visibleKeys.flatMap(
    (key, index): InventorySlot[] => {
      const previous =
        index > 0 ? inventoryColumnFamily(visibleKeys[index - 1]) : null;
      const dividerBefore =
        inventoryColumnFamily(key) === 'residual' && previous !== 'residual';
      const native = nativeByKey.get(key as (typeof columns)[number]['key']);
      if (native) {
        return [
          {
            kind: 'native' as const,
            id: native.id,
            label: native.label,
            dividerBefore,
            weight: Math.max(native.id === 'probability' && hasReadings ? 4 : 0,
              columnLayout(columnPreference, native.id).weight),
            screenOnly: inventoryOrderColumnScreenOnly(columnPreference, key),
          },
        ];
      }
      const optional = optionalsByKey.get(
        key as RiskInventoryOptionalColumnSetting['key'],
      );
      if (optional)
        return [{ kind: 'optional' as const, optional, dividerBefore }];
      const extra = extrasByKey.get(
        key as RiskInventoryExtraColumnSetting['key'],
      );
      return extra ? [{ kind: 'extra' as const, extra, dividerBefore }] : [];
    },
  );
  const headerGroups = inventoryHeaderRuns(visibleKeys);
  const headerVertical = (columnId: InventoryColumnId) =>
    inventoryScreenColumnHeaderOrientation(columnPreference, columnId) ===
    'VERTICAL';
  const headerLabel = (columnId: InventoryColumnId, fallback: string) =>
    inventoryScreenColumnHeaderLabel(columnPreference, columnId, fallback);
  const totalWeight = slots.reduce((sum, slot) => {
    if (slot.kind === 'native') return sum + slot.weight;
    if (slot.kind === 'optional') return sum + slot.optional.weight;
    return sum + slot.extra.weight;
  }, 0);
  const tableMinWidth = inventoryTableMinWidth(
    slots.flatMap((slot) => (slot.kind === 'native' ? [slot.weight] : [])),
  );
  const [expandedUnitIds, setExpandedUnitIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const toggleUnit = (unitId: string) => {
    setExpandedUnitIds((current) => {
      const next = new Set(current);
      if (next.has(unitId)) next.delete(unitId);
      else next.add(unitId);
      return next;
    });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        ...riskScreenColors(theme),
        ...(theme.palette.mode === 'dark'
          ? {
              '--risk-screen-muted': '#a8b5c7',
              color: 'var(--risk-screen-ink)',
              '& .MuiTypography-root': { color: 'inherit' },
            }
          : {}),
      }}
    >
      {units.map((unit) => {
        const expanded = expandedUnitIds.has(unit.id);
        return (
          <Box
            key={unit.id}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              overflow: 'hidden',
              bgcolor: 'transparent',
            }}
          >
            <UnitHeader
              showTitle={
                columnPreference?.header?.find((item) => item.key === 'TITLE')
                  ?.visible ?? true
              }
              unit={unit}
              expanded={expanded}
              onToggle={() => toggleUnit(unit.id)}
            />
            {expanded ? (
              <>
                <UnitDetails unit={unit} preference={columnPreference} />
                {unit.rows.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ px: 1.5, py: 2 }}
                  >
                    Nenhum fator de risco neste grupo.
                  </Typography>
                ) : (
                  <>
                    <TableContainer
                      sx={{
                        maxHeight: 'calc(100vh - 280px)',
                        overflow: 'auto',
                      }}
                    >
                      <Table
                        stickyHeader
                        size="small"
                        sx={{
                          tableLayout: 'fixed',
                          bgcolor: 'transparent',
                          width: '100%',
                          minWidth: tableMinWidth,
                          '& .MuiTableBody-root, & .MuiTableBody-root .MuiTableRow-root, & .MuiTableBody-root .MuiTableCell-root':
                            {
                              bgcolor: 'transparent',
                            },
                        }}
                      >
                        <colgroup>
                          {slots.map((slot) => (
                            <col
                              key={
                                slot.kind === 'native'
                                  ? slot.id
                                  : slot.kind === 'optional'
                                    ? slot.optional.key
                                    : slot.extra.key
                              }
                              style={{
                                width: `${inventoryWidthPercent(
                                  slot.kind === 'native'
                                    ? slot.weight
                                    : slot.kind === 'optional'
                                      ? slot.optional.weight
                                      : slot.extra.weight,
                                  totalWeight,
                                )}%`,
                              }}
                            />
                          ))}
                        </colgroup>
                        <TableHead>
                          <TableRow>
                            {headerGroups.map((group, index) => (
                              <TableCell
                                key={`${group.family}-${index}`}
                                colSpan={group.colSpan}
                                align={
                                  group.family === 'occupation'
                                    ? 'left'
                                    : 'center'
                                }
                                sx={{
                                  top: 0,
                                  zIndex: 4,
                                  height: INVENTORY_GROUP_HEADER_PX,
                                  py: 0,
                                  boxSizing: 'border-box',
                                  fontWeight: 700,
                                  fontSize: 11,
                                  lineHeight: 1.2,
                                  whiteSpace: 'nowrap',
                                  bgcolor: 'background.default',
                                  ...(group.family === 'residual'
                                    ? residualDividerSx
                                    : {}),
                                }}
                              >
                                {group.label}
                              </TableCell>
                            ))}
                          </TableRow>
                          <TableRow
                            sx={{
                              '& > .MuiTableCell-root': {
                                borderBottom: '2px solid',
                                borderBottomColor: 'text.primary',
                              },
                            }}
                          >
                            {slots.map((slot) => {
                              const screenOnly =
                                slot.kind === 'native'
                                  ? slot.screenOnly
                                  : slot.kind === 'optional'
                                    ? slot.optional.screenOnly
                                    : slot.extra.screenOnly;
                              const wrapHeader = (node: ReactNode) =>
                                screenOnly ? (
                                  <Tooltip title={INVENTORY_SCREEN_ONLY_HINT}>
                                    <Box
                                      component="span"
                                      sx={{
                                        display: 'inline-block',
                                        maxWidth: '100%',
                                      }}
                                    >
                                      {node}
                                    </Box>
                                  </Tooltip>
                                ) : (
                                  node
                                );

                              if (slot.kind === 'extra') {
                                const column = slot.extra;
                                return (
                                  <TableCell
                                    key={column.key}
                                    align={column.align}
                                    title={
                                      screenOnly
                                        ? INVENTORY_SCREEN_ONLY_HINT
                                        : undefined
                                    }
                                    aria-label={
                                      screenOnly
                                        ? `${column.label}. ${INVENTORY_SCREEN_ONLY_HINT}`
                                        : column.label
                                    }
                                    sx={{
                                      top: INVENTORY_GROUP_HEADER_PX,
                                      zIndex: 3,
                                      verticalAlign: 'bottom',
                                      ...(column.align === 'center'
                                        ? { px: 0.5 }
                                        : {}),
                                      fontWeight: 700,
                                      fontSize: 12,
                                      bgcolor: 'background.default',
                                      ...(column.headerVertical
                                        ? {}
                                        : {
                                            lineHeight: 1.15,
                                            whiteSpace: 'nowrap',
                                          }),
                                      ...(slot.dividerBefore
                                        ? residualDividerSx
                                        : {}),
                                      ...(screenOnly ? screenOnlySx : {}),
                                    }}
                                  >
                                    {wrapHeader(
                                      column.headerVertical ? (
                                        <VerticalText
                                          text={column.label}
                                          linePx={inventoryVerticalHeaderBoxPx(
                                            column.label,
                                          )}
                                          stackPx={column.stackPx}
                                          align={column.align}
                                        />
                                      ) : (
                                        column.label
                                      ),
                                    )}
                                  </TableCell>
                                );
                              }
                              if (slot.kind === 'optional') {
                                const column = slot.optional;
                                return (
                                  <TableCell
                                    key={column.key}
                                    align={column.align}
                                    title={
                                      screenOnly
                                        ? INVENTORY_SCREEN_ONLY_HINT
                                        : undefined
                                    }
                                    aria-label={
                                      screenOnly
                                        ? `${column.label}. ${INVENTORY_SCREEN_ONLY_HINT}`
                                        : column.label
                                    }
                                    sx={{
                                      top: INVENTORY_GROUP_HEADER_PX,
                                      zIndex: 3,
                                      verticalAlign: 'bottom',
                                      fontWeight: 700,
                                      fontSize: 12,
                                      bgcolor: 'background.default',
                                      ...(column.headerVertical
                                        ? {}
                                        : {
                                            lineHeight: 1.15,
                                            whiteSpace: 'nowrap',
                                          }),
                                      ...(slot.dividerBefore
                                        ? residualDividerSx
                                        : {}),
                                      ...(screenOnly ? screenOnlySx : {}),
                                    }}
                                  >
                                    {wrapHeader(
                                      column.headerVertical ? (
                                        <VerticalText
                                          text={column.label}
                                          linePx={inventoryVerticalHeaderBoxPx(
                                            column.label,
                                          )}
                                          stackPx={column.stackPx}
                                          align={column.align}
                                        />
                                      ) : (
                                        column.label
                                      ),
                                    )}
                                  </TableCell>
                                );
                              }
                              const layout = columnLayout(
                                columnPreference,
                                slot.id,
                              );
                              const title = headerLabel(slot.id, slot.label);
                              const isHeaderVertical = headerVertical(slot.id);
                              const alignmentSetting =
                                inventoryScreenAlignmentSetting(
                                  columnPreference,
                                  slot.id,
                                );
                              const headerAlign =
                                alignmentSetting?.headerAlignment?.toLowerCase() as
                                  | 'left'
                                  | 'center'
                                  | 'right'
                                  | 'justify'
                                  | undefined;
                              const headerPosition =
                                alignmentSetting?.headerVerticalAlignment;

                              return (
                                <TableCell
                                  key={slot.id}
                                  align={
                                    headerAlign ??
                                    (slot.id === 'type' ? 'left' : layout.align)
                                  }
                                  title={
                                    screenOnly
                                      ? INVENTORY_SCREEN_ONLY_HINT
                                      : undefined
                                  }
                                  aria-label={
                                    screenOnly
                                      ? `${title}. ${INVENTORY_SCREEN_ONLY_HINT}`
                                      : title
                                  }
                                  sx={{
                                    top: INVENTORY_GROUP_HEADER_PX,
                                    zIndex: 3,
                                    verticalAlign:
                                      headerPosition === 'CENTER'
                                        ? 'middle'
                                        : (headerPosition?.toLowerCase() ??
                                          'bottom'),
                                    ...(layout.role === 'text'
                                      ? {}
                                      : { px: 0.5 }),
                                    fontWeight: 700,
                                    fontSize: 12,
                                    ...(isHeaderVertical
                                      ? {}
                                      : { lineHeight: 1.15 }),
                                    bgcolor: 'background.default',
                                    ...(isHeaderVertical ||
                                    layout.role === 'text'
                                      ? {}
                                      : { whiteSpace: 'nowrap' }),
                                    ...(slot.dividerBefore
                                      ? residualDividerSx
                                      : {}),
                                    ...(screenOnly ? screenOnlySx : {}),
                                  }}
                                >
                                  {wrapHeader(
                                    isHeaderVertical ? (
                                      <VerticalText
                                        text={title}
                                        linePx={inventoryVerticalHeaderBoxPx(
                                          title,
                                        )}
                                        stackPx={layout.stackPx}
                                        textAlignment={headerAlign}
                                        align={
                                          headerAlign ??
                                          (slot.id === 'type'
                                            ? 'left'
                                            : layout.align)
                                        }
                                      />
                                    ) : (
                                      title
                                    ),
                                  )}
                                </TableCell>
                              );
                            })}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {unit.rows.map((row) => (
                            <InventoryRow
                              key={`${unit.id}-${row.riskFactorId}-${row.originHomogeneousGroupIds.join(',')}`}
                              row={row}
                              slots={slots}
                              columnPreference={columnPreference}
                            />
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    {slots.some(
                      (slot) => slot.kind === 'native' && slot.id === 'epi',
                    ) &&
                      inventoryEpiLegend(unit.rows.flatMap((row) => row.epis))
                        .length > 0 && (
                        <Box sx={{ mt: 6, px: 2 }}>
                          <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                            Legenda dos CAs
                          </Typography>
                          {inventoryEpiLegend(
                            unit.rows.flatMap((row) => row.epis),
                          ).map((entry) => (
                            <Typography
                              key={entry}
                              sx={{ fontSize: 13, overflowWrap: 'anywhere' }}
                            >
                              {entry}
                            </Typography>
                          ))}
                        </Box>
                      )}
                  </>
                )}
              </>
            ) : null}
          </Box>
        );
      })}
    </Box>
  );
}
