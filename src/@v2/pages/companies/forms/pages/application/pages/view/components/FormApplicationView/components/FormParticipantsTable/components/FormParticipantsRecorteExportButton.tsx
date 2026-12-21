import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  buildEstablishmentAggregates,
  getFormParticipantEstablishmentLabel,
} from '@v2/models/form/helpers/form-participants-aggregate-by-establishment';
import { buildEstablishmentHierarchyAggregates } from '@v2/models/form/helpers/form-participants-aggregate-by-establishment-hierarchy';
import { buildEstablishmentSectorAggregates } from '@v2/models/form/helpers/form-participants-aggregate-by-establishment-sector';
import { buildHierarchyTypeAggregates } from '@v2/models/form/helpers/form-participants-aggregate-by-hierarchy-type';
import {
  buildHierarchyGroupAggregates,
  buildSectorWithHierarchyGroupAggregates,
  type HierarchyGroupForParticipants,
} from '@v2/models/form/helpers/form-participants-aggregate-by-hierarchy-group';
import { buildSectorAggregates } from '@v2/models/form/helpers/form-participants-aggregate-by-sector';
import { getResponseRateBarColor } from '@v2/models/form/helpers/form-participants-response-rate-colors';
import { buildAdherenceEvolutionPdfSection } from '@v2/models/form/helpers/form-participants-adherence-evolution-pdf-svg';
import type { IFormParticipantsAdherenceEvolutionModel } from '@v2/models/form/models/form-participants/form-participants-adherence-evolution.model';
import {
  getFormParticipantHierarchyChain,
  getFormParticipantSectorLabel,
} from '@v2/models/form/helpers/form-participant-hierarchy-display';
import {
  buildCombinedHierarchyNestedAggregates,
  type CombinedHierarchyNestedGroup,
} from '@v2/models/form/helpers/form-participants-aggregate-by-combined-hierarchy';
import {
  buildDiagnosticFilterPdfNotes,
  deriveDiagnosticSummaryFromLeaves,
  filterCombinedHierarchyDiagnosticGroups,
  filterFlatDiagnosticGroups,
  filterParentChildDiagnosticGroups,
  INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
  isRecorteDiagnosticFilterActive,
  type RecorteDiagnosticFilterParams,
} from '@v2/models/form/helpers/form-participants-diagnostic-group-filters';
import { collectFilteredDiagnosticLeaves } from '@v2/models/form/helpers/form-participants-diagnostic-group-leaves';
import {
  getCombinedHierarchyGroupingConfig,
  getCombinedHierarchyLevelsForDisplay,
  getEstablishmentHierarchyGroupingConfig,
  getEstablishmentHierarchyMissingLabel,
  getFlatHierarchyGroupingConfig,
  getFlatHierarchyMissingLabel,
  getGroupedPdfColumnLabel,
  getGroupedPdfSectionTitle,
  getGroupedPdfTitle,
  isGroupedViewMode,
  isHierarchyGroupViewMode,
  type FormParticipantsPdfViewMode,
} from '@v2/models/form/helpers/form-participants-hierarchy-grouping.config';
import { browseHierarchyGroups } from '@v2/services/forms/hierarchy-group/browse-hierarchy-groups/service/browse-hierarchy-groups.service';
import { FormApplicationReadModel } from '@v2/models/form/models/form-application/form-application-read.model';
import type { FormParticipantsBrowseResultModel } from '@v2/models/form/models/form-participants/form-participants-browse-result.model';
import {
  browseAllFilteredFormParticipants,
  FORM_PARTICIPANTS_GROUPED_FETCH_CAP,
} from '@v2/services/forms/form-participants/browse-form-participants/service/browse-all-filtered-form-participants';
import { browseFormParticipants } from '@v2/services/forms/form-participants/browse-form-participants/service/browse-form-participants.service';
import {
  BrowseFormParticipantsFilters,
  FormParticipantsOrderByEnum,
} from '@v2/services/forms/form-participants/browse-form-participants/service/browse-form-participants.types';
import { IOrderByParams } from '@v2/types/order-by-params.type';
import { SPdfExportIcon } from '@v2/components/atoms/SPdfExportIcon/SPdfExportIcon';
import {
  Alert,
  Button,
  CircularProgress,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { useCallback, useRef, useState } from 'react';

const EXPORT_ROW_CAP_LIST = 10_000;

export type { FormParticipantsPdfViewMode };

export type AggregateRecorte = {
  summary: Awaited<ReturnType<typeof browseFormParticipants>>['filterSummary'];
  tableHtml: string;
  title: string;
};

type Props = {
  aggregate?: AggregateRecorte;
  disabled?: boolean;
  companyId: string;
  applicationId: string;
  formApplication?: FormApplicationReadModel;
  filters: BrowseFormParticipantsFilters;
  orderBy: IOrderByParams<FormParticipantsOrderByEnum>[];
  hierarchyLabels: string;
  viewMode: FormParticipantsPdfViewMode;
  typeLabels?: unknown;
  hierarchyGroups?: HierarchyGroupForParticipants[];
  diagnosticFilter?: RecorteDiagnosticFilterParams;
  /** Série já carregada na tela. Ausência = PDF antigo, sem gráfico. */
  evolution?: IFormParticipantsAdherenceEvolutionModel;
};

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const GROUPED_ORDER_BY: IOrderByParams<FormParticipantsOrderByEnum>[] = [
  { field: FormParticipantsOrderByEnum.HIERARCHY, order: 'asc' },
  { field: FormParticipantsOrderByEnum.NAME, order: 'asc' },
];

type AggregatePdfRow = {
  label: string;
  total: number;
  responded: number;
  notResponded: number;
  responseRatePercent: number;
};

function renderAggregatePdfTableRow(
  g: AggregatePdfRow,
  rowClass: string,
  indentPx = 0,
): string {
  const c = getResponseRateBarColor(g.responseRatePercent);
  const w = Math.min(100, Math.max(0, g.responseRatePercent));
  const pct = g.responseRatePercent.toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
  const indentStyle = indentPx > 0 ? ` style="padding-left:${indentPx}px"` : '';
  return `<tr class="${rowClass}">
    <td${indentStyle}>${escapeHtml(g.label)}</td>
    <td class="num">${g.total}</td>
    <td class="num">${g.responded}</td>
    <td class="num">${g.notResponded}</td>
    <td class="num">${pct}%</td>
    <td><div class="cellbar"><div style="width:${w}%;max-width:100%;background:${c}"></div></div></td>
  </tr>`;
}

function renderCombinedHierarchyNestedPdfRows(
  groups: CombinedHierarchyNestedGroup[],
): string[] {
  const rows: string[] = [];

  const visit = (group: CombinedHierarchyNestedGroup) => {
    rows.push(
      renderAggregatePdfTableRow(
        group,
        group.depth === 0 ? 'est-row' : 'group-row',
        group.depth === 0 ? 0 : 8 + group.depth * 16,
      ),
    );

    group.subgroups.forEach(visit);

    group.leaves.forEach((leaf) => {
      rows.push(
        renderAggregatePdfTableRow(leaf, 'sector-row', 24 + group.depth * 16),
      );
    });
  };

  groups.forEach(visit);
  return rows;
}

function renderFlatHierarchyPdfSection(
  rows: FormParticipantsBrowseResultModel[],
  config: NonNullable<ReturnType<typeof getFlatHierarchyGroupingConfig>>,
  typeLabels?: unknown,
  diagnosticFilter?: RecorteDiagnosticFilterParams,
): string {
  const aggregates = filterFlatDiagnosticGroups(
    buildHierarchyTypeAggregates(
      rows,
      config.hierarchyType,
      getFlatHierarchyMissingLabel(config, typeLabels),
    ),
    diagnosticFilter ?? INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
  );
  const tableRows = aggregates
    .map((g) => renderAggregatePdfTableRow({ label: g.groupLabel, ...g }, ''))
    .join('');

  return `<h2 style="font-size:15px;margin:20px 0 8px">${escapeHtml(getGroupedPdfSectionTitle(config.viewMode, typeLabels))}</h2>
        <table><thead><tr>
          <th>${escapeHtml(getGroupedPdfColumnLabel(config.viewMode, typeLabels))}</th><th class="num">Participantes</th><th class="num">Responderam</th>
          <th class="num">Não responderam</th><th class="num">Taxa</th><th>Resposta</th>
        </tr></thead><tbody>${tableRows || '<tr><td colspan="6">Nenhum participante no recorte.</td></tr>'}</tbody></table>`;
}

function renderCombinedHierarchyPdfSection(
  rows: FormParticipantsBrowseResultModel[],
  config: NonNullable<ReturnType<typeof getCombinedHierarchyGroupingConfig>>,
  typeLabels?: unknown,
  diagnosticFilter?: RecorteDiagnosticFilterParams,
): string {
  const levels =
    getCombinedHierarchyLevelsForDisplay(config.viewMode, typeLabels) ??
    config.levels;
  const groups = filterCombinedHierarchyDiagnosticGroups(
    buildCombinedHierarchyNestedAggregates(rows, levels),
    diagnosticFilter ?? INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
  );
  const tableRows = renderCombinedHierarchyNestedPdfRows(groups).join('');

  return `<h2 style="font-size:15px;margin:20px 0 8px">${escapeHtml(getGroupedPdfSectionTitle(config.viewMode, typeLabels))}</h2>
        <table><thead><tr>
          <th>${escapeHtml(getGroupedPdfColumnLabel(config.viewMode, typeLabels))}</th><th class="num">Participantes</th><th class="num">Responderam</th>
          <th class="num">Não responderam</th><th class="num">Taxa</th><th>Resposta</th>
        </tr></thead><tbody>${tableRows || '<tr><td colspan="6">Nenhum participante no recorte.</td></tr>'}</tbody></table>`;
}

function renderEstablishmentHierarchyPdfSection(
  rows: FormParticipantsBrowseResultModel[],
  config: NonNullable<
    ReturnType<typeof getEstablishmentHierarchyGroupingConfig>
  >,
  typeLabels?: unknown,
  diagnosticFilter?: RecorteDiagnosticFilterParams,
): string {
  const groups = filterParentChildDiagnosticGroups(
    buildEstablishmentHierarchyAggregates(
      rows,
      config.hierarchyType,
      getEstablishmentHierarchyMissingLabel(config, typeLabels),
    ),
    (est) => est.hierarchyGroups,
    (est, hierarchyGroups, metrics) => ({
      ...est,
      hierarchyGroups,
      ...metrics,
    }),
    diagnosticFilter ?? INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
  );
  const tableRows = groups
    .flatMap((est) => [
      renderAggregatePdfTableRow(
        { label: est.establishmentLabel, ...est },
        'est-row',
      ),
      ...est.hierarchyGroups.map((group) =>
        renderAggregatePdfTableRow(
          { label: group.groupLabel, ...group },
          'sector-row',
        ),
      ),
    ])
    .join('');

  return `<h2 style="font-size:15px;margin:20px 0 8px">${escapeHtml(getGroupedPdfSectionTitle(config.viewMode, typeLabels))}</h2>
        <table><thead><tr>
          <th>${escapeHtml(getGroupedPdfColumnLabel(config.viewMode, typeLabels))}</th><th class="num">Participantes</th><th class="num">Responderam</th>
          <th class="num">Não responderam</th><th class="num">Taxa</th><th>Resposta</th>
        </tr></thead><tbody>${tableRows || '<tr><td colspan="6">Nenhum participante no recorte.</td></tr>'}</tbody></table>`;
}

function renderHierarchyGroupPdfSection(
  rows: FormParticipantsBrowseResultModel[],
  hierarchyGroups: HierarchyGroupForParticipants[],
  typeLabels?: unknown,
  diagnosticFilter?: RecorteDiagnosticFilterParams,
): string {
  const aggregates = filterFlatDiagnosticGroups(
    buildHierarchyGroupAggregates(rows, hierarchyGroups),
    diagnosticFilter ?? INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
  );
  const tableRows = aggregates
    .map((g) => renderAggregatePdfTableRow(g, ''))
    .join('');

  return `<h2 style="font-size:15px;margin:20px 0 8px">${escapeHtml(getGroupedPdfSectionTitle('grouped_hierarchy_group', typeLabels))}</h2>
        <table><thead><tr>
          <th>${escapeHtml(getGroupedPdfColumnLabel('grouped_hierarchy_group', typeLabels))}</th><th class="num">Participantes</th><th class="num">Responderam</th>
          <th class="num">Não responderam</th><th class="num">Taxa</th><th>Resposta</th>
        </tr></thead><tbody>${tableRows || '<tr><td colspan="6">Nenhum participante no recorte.</td></tr>'}</tbody></table>`;
}

function renderSectorWithHierarchyGroupPdfSection(
  rows: FormParticipantsBrowseResultModel[],
  hierarchyGroups: HierarchyGroupForParticipants[],
  typeLabels?: unknown,
  diagnosticFilter?: RecorteDiagnosticFilterParams,
): string {
  const blocks = filterParentChildDiagnosticGroups(
    buildSectorWithHierarchyGroupAggregates(rows, hierarchyGroups),
    (block) => block.sectors,
    (block, sectors, metrics) => ({ ...block, sectors, ...metrics }),
    diagnosticFilter ?? INACTIVE_RECORTE_DIAGNOSTIC_FILTER,
  );
  const tableRows = blocks
    .flatMap((block) => [
      renderAggregatePdfTableRow(
        { label: block.groupLabel, ...block },
        'group-row',
      ),
      ...block.sectors.map((sector) =>
        renderAggregatePdfTableRow(
          { label: sector.sectorLabel, ...sector },
          'sector-row',
        ),
      ),
    ])
    .join('');

  return `<h2 style="font-size:15px;margin:20px 0 8px">${escapeHtml(getGroupedPdfSectionTitle('grouped_sector_hierarchy_group', typeLabels))}</h2>
        <table><thead><tr>
          <th>${escapeHtml(getGroupedPdfColumnLabel('grouped_sector_hierarchy_group', typeLabels))}</th><th class="num">Participantes</th><th class="num">Responderam</th>
          <th class="num">Não responderam</th><th class="num">Taxa</th><th>Resposta</th>
        </tr></thead><tbody>${tableRows || '<tr><td colspan="6">Nenhum participante no recorte.</td></tr>'}</tbody></table>`;
}

function buildGroupedTableSection(
  viewMode: FormParticipantsPdfViewMode,
  rows: FormParticipantsBrowseResultModel[],
  hierarchyGroups: HierarchyGroupForParticipants[],
  typeLabels?: unknown,
  diagnosticFilter?: RecorteDiagnosticFilterParams,
): string {
  const filter = diagnosticFilter ?? INACTIVE_RECORTE_DIAGNOSTIC_FILTER;

  if (viewMode === 'grouped_hierarchy_group') {
    return renderHierarchyGroupPdfSection(
      rows,
      hierarchyGroups,
      typeLabels,
      filter,
    );
  }

  if (viewMode === 'grouped_sector_hierarchy_group') {
    return renderSectorWithHierarchyGroupPdfSection(
      rows,
      hierarchyGroups,
      typeLabels,
      filter,
    );
  }

  if (viewMode === 'grouped') {
    const aggregates = filterFlatDiagnosticGroups(
      buildSectorAggregates(rows),
      filter,
    );
    const tableRows = aggregates
      .map((g) =>
        renderAggregatePdfTableRow({ label: g.sectorLabel, ...g }, ''),
      )
      .join('');

    return `<h2 style="font-size:15px;margin:20px 0 8px">${escapeHtml(getGroupedPdfSectionTitle(viewMode, typeLabels))}</h2>
        <table><thead><tr>
          <th>${escapeHtml(getGroupedPdfColumnLabel(viewMode, typeLabels))}</th><th class="num">Participantes</th><th class="num">Responderam</th>
          <th class="num">Não responderam</th><th class="num">Taxa</th><th>Resposta</th>
        </tr></thead><tbody>${tableRows || '<tr><td colspan="6">Nenhum participante no recorte.</td></tr>'}</tbody></table>`;
  }

  if (viewMode === 'grouped_establishment') {
    const aggregates = filterFlatDiagnosticGroups(
      buildEstablishmentAggregates(rows),
      filter,
    );
    const tableRows = aggregates
      .map((g) =>
        renderAggregatePdfTableRow({ label: g.establishmentLabel, ...g }, ''),
      )
      .join('');

    return `<h2 style="font-size:15px;margin:20px 0 8px">${escapeHtml(getGroupedPdfSectionTitle(viewMode, typeLabels))}</h2>
        <table><thead><tr>
          <th>${escapeHtml(getGroupedPdfColumnLabel(viewMode, typeLabels))}</th><th class="num">Participantes</th><th class="num">Responderam</th>
          <th class="num">Não responderam</th><th class="num">Taxa</th><th>Resposta</th>
        </tr></thead><tbody>${tableRows || '<tr><td colspan="6">Nenhum participante no recorte.</td></tr>'}</tbody></table>`;
  }

  if (viewMode === 'grouped_establishment_sector') {
    const groups = filterParentChildDiagnosticGroups(
      buildEstablishmentSectorAggregates(rows),
      (est) => est.sectors,
      (est, sectors, metrics) => ({ ...est, sectors, ...metrics }),
      filter,
    );
    const tableRows = groups
      .flatMap((est) => [
        renderAggregatePdfTableRow(
          { label: est.establishmentLabel, ...est },
          'est-row',
        ),
        ...est.sectors.map((sector) =>
          renderAggregatePdfTableRow(
            { label: sector.sectorLabel, ...sector },
            'sector-row',
          ),
        ),
      ])
      .join('');

    return `<h2 style="font-size:15px;margin:20px 0 8px">${escapeHtml(getGroupedPdfSectionTitle(viewMode, typeLabels))}</h2>
        <table><thead><tr>
          <th>${escapeHtml(getGroupedPdfColumnLabel(viewMode, typeLabels))}</th><th class="num">Participantes</th><th class="num">Responderam</th>
          <th class="num">Não responderam</th><th class="num">Taxa</th><th>Resposta</th>
        </tr></thead><tbody>${tableRows || '<tr><td colspan="6">Nenhum participante no recorte.</td></tr>'}</tbody></table>`;
  }

  const flatConfig = getFlatHierarchyGroupingConfig(viewMode);
  if (flatConfig) {
    return renderFlatHierarchyPdfSection(rows, flatConfig, typeLabels, filter);
  }

  const combinedConfig = getCombinedHierarchyGroupingConfig(viewMode);
  if (combinedConfig) {
    return renderCombinedHierarchyPdfSection(
      rows,
      combinedConfig,
      typeLabels,
      filter,
    );
  }

  const establishmentHierarchyConfig =
    getEstablishmentHierarchyGroupingConfig(viewMode);
  if (establishmentHierarchyConfig) {
    return renderEstablishmentHierarchyPdfSection(
      rows,
      establishmentHierarchyConfig,
      typeLabels,
      filter,
    );
  }

  const tableRows = rows
    .map((r) => {
      const hier = `${getFormParticipantSectorLabel(r)} — ${getFormParticipantHierarchyChain(r)}`;
      return `<tr><td>${escapeHtml(r.name)}</td><td>${escapeHtml(getFormParticipantEstablishmentLabel(r))}</td><td>${escapeHtml(hier)}</td><td>${r.hasResponded ? 'Sim' : 'Não'}</td></tr>`;
    })
    .join('');

  return `<h2 style="font-size:15px;margin:20px 0 8px">${escapeHtml(getGroupedPdfSectionTitle(viewMode, typeLabels))}</h2>
        <table><thead><tr><th>Nome</th><th>Estabelecimento</th><th>${escapeHtml(getGroupedPdfColumnLabel(viewMode, typeLabels))}</th><th>Respondeu</th></tr></thead>
        <tbody>${tableRows}</tbody></table>`;
}

export const FormParticipantsRecorteExportButton = ({
  companyId,
  applicationId,
  formApplication,
  filters,
  orderBy,
  hierarchyLabels,
  viewMode,
  typeLabels,
  hierarchyGroups: hierarchyGroupsProp,
  diagnosticFilter,
  evolution,
  aggregate,
  disabled = false,
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [exportError, setExportError] = useState<string>();
  const [reportHtml, setReportHtml] = useState('');
  const reportFrame = useRef<HTMLIFrameElement>(null);

  const onExport = useCallback(async () => {
    setExportError(undefined);
    setLoading(true);
    try {
      const isGroupedFetch = !aggregate && isGroupedViewMode(viewMode);

      const bundle = aggregate
        ? { filterSummary: aggregate.summary, results: [] }
        : isGroupedFetch
          ? await browseAllFilteredFormParticipants({
              companyId,
              applicationId,
              filters,
              orderBy: GROUPED_ORDER_BY,
            })
          : await browseFormParticipants({
              companyId,
              applicationId,
              filters,
              orderBy,
              pagination: { page: 1, limit: EXPORT_ROW_CAP_LIST },
            });

      const fs = bundle.filterSummary;
      const rows = bundle.results ?? [];

      let hierarchyGroups = hierarchyGroupsProp ?? [];
      if (
        !aggregate &&
        isHierarchyGroupViewMode(viewMode) &&
        hierarchyGroups.length === 0
      ) {
        const fetched = await browseHierarchyGroups({
          companyId,
          applicationId,
        });
        hierarchyGroups = fetched.map((g) => ({
          id: g.id,
          name: g.name,
          hierarchyIds: g.hierarchyIds,
        }));
      }
      const groupedRowsIncomplete =
        isGroupedFetch &&
        (rows.length < fs.totalParticipants ||
          fs.totalParticipants > FORM_PARTICIPANTS_GROUPED_FETCH_CAP);
      const generatedAt = new Date().toLocaleString('pt-BR');
      const appName = formApplication?.name ?? applicationId;

      const activeDiagnosticFilter =
        diagnosticFilter ?? INACTIVE_RECORTE_DIAGNOSTIC_FILTER;
      const diagnosticFiltersActive =
        isGroupedFetch &&
        isRecorteDiagnosticFilterActive(activeDiagnosticFilter);
      const displaySummary =
        diagnosticFiltersActive && !fs.hasUnidentifiedResponses
          ? deriveDiagnosticSummaryFromLeaves(
              collectFilteredDiagnosticLeaves({
                viewMode,
                rows,
                filter: activeDiagnosticFilter,
                typeLabels,
                hierarchyGroups,
              }),
            )
          : fs;

      const barColor = getResponseRateBarColor(
        displaySummary.responseRatePercent,
      );
      const barW = Math.min(
        100,
        Math.max(0, displaySummary.responseRatePercent),
      );

      const pctLabel = displaySummary.responseRatePercent.toLocaleString(
        'pt-BR',
        {
          minimumFractionDigits: 0,
          maximumFractionDigits: 1,
        },
      );

      const sharedStyles = `
          body{font-family:system-ui,sans-serif;padding:24px;color:#222}
          h1{font-size:18px;margin:0 0 8px}
          .meta{color:#555;font-size:13px;margin-bottom:16px}
          .section-title{font-size:14px;font-weight:600;color:#c2410c;text-align:center;margin:24px 0 12px}
          .pct{font-size:32px;font-weight:700;text-align:center;margin:8px 0 16px;color:${barColor}}
          .bar-wrap{width:100%;margin:0 0 20px}
          .bar{height:20px;background:#e0e0e0;border-radius:10px;overflow:hidden;border:1px solid #ccc;box-sizing:border-box}
          .bar > div{height:100%;min-width:2px;border-radius:10px;width:${barW}%;max-width:100%;background:${barColor};-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
          .bar,.bar > div{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
          .sub{font-size:14px;color:#444;text-align:center;margin-bottom:12px;font-weight:500}
          .recorte-intro{page-break-inside:avoid;break-inside:avoid;margin-bottom:8px}
          .evolution-block{width:100%;margin:4px 0 16px;page-break-inside:avoid;break-inside:avoid;page-break-after:auto}
          .evolution-svg{display:block;width:100%;height:auto;margin:0;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
          .evolution-summary{font-size:12px;color:#333;text-align:center;margin:6px 0 0;font-weight:600}
          .evolution-note{font-size:11px;color:#666;text-align:center;margin:4px 0 0}
          table{border-collapse:collapse;width:100%;font-size:13px;margin-top:8px}
          th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}
          th{background:#f5f5f5}
          .note{font-size:12px;color:#666;margin-top:16px}
          .cellbar{height:12px;background:#e0e0e0;border-radius:6px;overflow:hidden;border:1px solid #ddd;min-width:120px}
          .cellbar > div{height:100%;min-width:2px;border-radius:6px;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
          .num{text-align:right}
          .est-row td:first-child{font-weight:700;background:#f0f0f0}
          .group-row td:first-child{font-weight:700;background:#f0f0f0}
          .sector-row td:first-child{padding-left:24px;color:#555}
          @media print{
            table{page-break-inside:auto;border-collapse:collapse}
            thead{display:table-header-group!important}
            tbody{display:table-row-group}
            tfoot{display:table-footer-group}
            tr.est-row,tr.group-row{page-break-inside:avoid;break-inside:avoid}
            tbody tr{page-break-inside:auto;break-inside:auto}
            .recorte-intro,.evolution-block{page-break-inside:avoid;break-inside:avoid}
            .evolution-svg{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
          }
      `;

      const tableSection =
        aggregate?.tableHtml ??
        buildGroupedTableSection(
          viewMode,
          rows,
          hierarchyGroups,
          typeLabels,
          activeDiagnosticFilter,
        );

      let noteHtml = '';
      if (isGroupedFetch) {
        const capNote = groupedRowsIncomplete
          ? `Agrupamento limitado a ${rows.length} participantes carregados. Total no recorte: ${fs.totalParticipants}.`
          : '';
        noteHtml = capNote ? `<p class="note">${escapeHtml(capNote)}</p>` : '';
      } else if (
        !aggregate &&
        (fs.totalParticipants > EXPORT_ROW_CAP_LIST ||
          rows.length < fs.totalParticipants)
      ) {
        noteHtml = `<p class="note">${fs.totalParticipants > EXPORT_ROW_CAP_LIST ? `Listagem limitada a ${EXPORT_ROW_CAP_LIST} linhas. ` : ''}Total no recorte: ${fs.totalParticipants} participantes.</p>`;
      }

      const diagnosticNotesHtml = buildDiagnosticFilterPdfNotes(
        activeDiagnosticFilter,
      )
        .map((line) => `<p class="note">${escapeHtml(line)}</p>`)
        .join('');

      const titleMain =
        aggregate?.title ?? getGroupedPdfTitle(viewMode, typeLabels);
      const evolutionHtml =
        diagnosticFiltersActive || displaySummary.responseTrackingUnavailable
          ? ''
          : buildAdherenceEvolutionPdfSection(evolution);

      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Recorte — ${escapeHtml(appName)}</title>
        <style>${sharedStyles}</style></head><body>
        <div class="recorte-intro">
        <h1>${escapeHtml(titleMain)}</h1>
        <div class="meta">
        <strong>Gerado em:</strong> ${escapeHtml(generatedAt)}<br/>
        <strong>Filtros (hierarquia):</strong> ${escapeHtml(hierarchyLabels || 'Nenhum filtro de hierarquia')}</div>
        <p class="section-title">Taxa de resposta no recorte</p>
        <div class="pct">${displaySummary.responseTrackingUnavailable ? 'Indisponível neste filtro' : pctLabel + '%'}</div>
        ${displaySummary.responseTrackingUnavailable ? '' : '<div class="bar-wrap"><div class="bar"><div></div></div></div>'}
        <div class="sub">${displaySummary.responseTrackingUnavailable ? (aggregate ? 'Taxa indisponível para este recorte; os dados protegidos permanecem ocultos.' : 'Remova os filtros para acompanhar o total da campanha sem identificação.') : `Total: ${displaySummary.totalParticipants} participantes | ${displaySummary.hasUnidentifiedResponses ? 'Respostas recebidas' : 'Responderam'}: ${displaySummary.respondedCount} | ${displaySummary.hasUnidentifiedResponses ? 'Saldo para o público previsto' : 'Não responderam'}: ${displaySummary.notRespondedCount}`}</div>
        ${displaySummary.hasUnidentifiedResponses ? '<p class="note">Link compartilhado: inclui envios sem identificação. A taxa compara respostas recebidas ao público previsto; não identifica funcionários nem garante respondentes únicos. O saldo não representa pessoas identificadas que não responderam.</p>' : ''}
        </div>
        ${evolutionHtml}
        ${aggregate || !displaySummary.hasUnidentifiedResponses ? tableSection : ''}
        ${diagnosticNotesHtml}
        ${noteHtml}
        </body></html>`;

      setReportHtml(html);
    } catch {
      setExportError(
        'Não foi possível gerar o relatório do recorte. Tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  }, [
    aggregate,
    applicationId,
    companyId,
    filters,
    formApplication?.name,
    orderBy,
    hierarchyLabels,
    viewMode,
    typeLabels,
    hierarchyGroupsProp,
    diagnosticFilter,
    evolution,
  ]);

  return (
    <>
      <Dialog
        open={!!reportHtml}
        onClose={() => setReportHtml('')}
        fullWidth
        maxWidth="xl"
        PaperProps={{ sx: { borderRadius: '28px' } }}
      >
        <DialogTitle sx={{ color: 'text.primary' }}>
          Recorte de participação
        </DialogTitle>
        <DialogContent>
          <iframe
            ref={reportFrame}
            title="Prévia do recorte de participação"
            srcDoc={reportHtml}
            style={{
              width: '100%',
              height: '70vh',
              border: 0,
              background: '#fff',
              borderRadius: '16px',
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 6, gap: 4 }}>
          <Button
            variant="outlined"
            sx={{ borderRadius: '999px', textTransform: 'none' }}
            onClick={() => setReportHtml('')}
          >
            Fechar
          </Button>
          <Button
            variant="contained"
            sx={{ borderRadius: '999px', textTransform: 'none' }}
            onClick={() => {
              reportFrame.current?.contentWindow?.focus();
              reportFrame.current?.contentWindow?.print();
            }}
          >
            Imprimir / salvar PDF
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={!!exportError} onClose={() => setExportError(undefined)}>
        <Alert severity="error" onClose={() => setExportError(undefined)}>
          {exportError}
        </Alert>
      </Snackbar>
      <SActionButton
        appearance="command"
        size="small"
        startIcon={
          loading ? (
            <CircularProgress color="inherit" size={16} />
          ) : (
            <SPdfExportIcon />
          )
        }
        onClick={() => void onExport()}
        disabled={loading || disabled}
        sx={{
          textTransform: 'none',
          fontWeight: 600,
          whiteSpace: 'nowrap',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.dark',
            outlineOffset: 2,
          },
        }}
      >
        Exportar participantes (PDF)
      </SActionButton>
    </>
  );
};
