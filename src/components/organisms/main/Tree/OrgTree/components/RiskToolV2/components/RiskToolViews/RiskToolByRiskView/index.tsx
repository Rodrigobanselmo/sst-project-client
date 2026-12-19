import UnfoldLessIcon from '@mui/icons-material/UnfoldLess';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen';
import { useRiskTableStickyTop } from '@v2/pages/companies/risks/useRiskTableStickyTop';
import React, { FC, useEffect, useMemo, useRef, useState } from 'react';

import { Box, Button, LinearProgress, TextField } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { SToolbarBar } from '@v2/components/atoms/SToolbarBar/SToolbarBar';
import { toolbarSearchFieldSx } from 'configs/theme/toolbar-glass';
import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';

import { useQueryHierarchies } from 'core/services/hooks/queries/useQueryHierarchies';
import { useQueryGHOAll } from 'core/services/hooks/queries/useQueryGHOAll';
import {
  useQueryRiskData,
  useRiskDataOperationWorkspaceId,
} from 'core/services/hooks/queries/useQueryRiskData';
import { IRiskFactors } from 'core/interfaces/api/IRiskFactors';
import {
  coerceRiskDataList,
  RISK_LINKAGE_LOAD_ERROR_MESSAGE,
} from 'core/utils/risk-linkage-guards.util';

import { ViewsDataEnum as V1ViewsDataEnum } from 'components/organisms/main/Tree/OrgTree/components/RiskTool/utils/view-data-type.constant';

import { RiskToolColumns } from '../../RiskToolHeader/RiskToolColumns';
import { useRiskToolWideViewOptional } from '../../RiskToolWideViewContext';
import { useRiskRowsExpandOptional } from '../RiskToolGSEView/RiskRowsExpandContext';
import {
  buildRiskToolByRiskRows,
  filterRiskToolByRiskRows,
  riskToolByRiskRowIds,
} from './build-risk-tool-by-risk-rows.util';
import { RiskToolByRiskRow } from './Row';
import { RiskLinkageToolbar } from '../../RiskLinkageToolbar';

type RiskToolByRiskViewProps = {
  risk: IRiskFactors;
  riskGroupId: string;
  /** Valor da V1 (`state.riskAdd.viewData`). */
  viewData: string;
  /** Ações já existentes da visualização por risco (ex.: residual 1 em todos). */
  extraActions?: React.ReactNode;
  toolbarActions?: React.ReactNode;
};

export const RiskToolByRiskView: FC<RiskToolByRiskViewProps> = ({
  risk,
  riskGroupId,
  viewData,
  extraActions,
  toolbarActions,
}) => {
  const columnsRef = useRef<HTMLDivElement>(null);
  const expandCtx = useRiskRowsExpandOptional();
  const wideCtx = useRiskToolWideViewOptional();
  const workspaceId = useRiskDataOperationWorkspaceId();
  const [search, setSearch] = useState('');
  const stickyTop = useRiskTableStickyTop(
    columnsRef,
    `${risk.id}:${!!expandCtx?.allCollapsed}:${!!wideCtx?.wideView}`,
  );

  const isAll = viewData === 'ALL';
  const isHierarchy = viewData === V1ViewsDataEnum.HIERARCHY;
  const {
    data: hierarchies,
    isLoading: isHierarchyLoading,
    isError: isHierarchyError,
    refetch: refetchHierarchies,
  } = useQueryHierarchies(undefined, { enabled: isHierarchy || isAll });
  const {
    data: ghos,
    isLoading: isGhoLoading,
    isError: isGhoError,
    refetch: refetchGhos,
  } = useQueryGHOAll(undefined, undefined, { enabled: !isHierarchy || isAll });
  const {
    data: riskDataList,
    isLoading: isRiskDataLoading,
    isError: isRiskDataError,
    refetch,
  } = useQueryRiskData(riskGroupId, risk.id);

  const rows = useMemo(
    () =>
      buildRiskToolByRiskRows({
        ghos,
        hierarchies: Object.values(hierarchies),
        riskDataList: coerceRiskDataList(riskDataList),
        viewData,
        workspaceId,
      }),
    [ghos, hierarchies, riskDataList, viewData, workspaceId],
  );

  const knownRowIds = useMemo(() => riskToolByRiskRowIds(rows), [rows]);

  useEffect(() => {
    expandCtx?.setKnownRowIds(knownRowIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expandCtx?.setKnownRowIds, knownRowIds]);

  const activeRows = filterRiskToolByRiskRows(rows.active, search);
  const historicalRows = filterRiskToolByRiskRows(rows.historical, search);
  const groupLabel = isAll
    ? 'origem ou entidade'
    : viewData === V1ViewsDataEnum.GSE
      ? 'GSE'
      : isHierarchy
        ? 'setor ou cargo'
        : viewData === V1ViewsDataEnum.ENVIRONMENT
          ? 'ambiente'
          : 'elemento caracterizado';

  const selectionHeader = toolbarActions ? (
    <>
      <SText sx={{ py: 4, overflowWrap: 'anywhere' }}>{risk.name}</SText>
      <RiskLinkageToolbar>{toolbarActions}</RiskLinkageToolbar>
    </>
  ) : null;

  if (
    isRiskDataLoading ||
    ((isHierarchy || isAll) && isHierarchyLoading) ||
    (!isHierarchy && isGhoLoading)
  )
    return (
      <>
        {selectionHeader}
        <LinearProgress />
      </>
    );

  if (
    isGhoError ||
    isRiskDataError ||
    ((isHierarchy || isAll) && isHierarchyError)
  ) {
    return (
      <>
        {selectionHeader}
        <Box
          sx={{
            py: 4,
            px: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
          }}
        >
          <SText color="text.secondary">
            {RISK_LINKAGE_LOAD_ERROR_MESSAGE}
          </SText>
          <Button
            variant="outlined"
            size="small"
            sx={{ alignSelf: 'flex-start' }}
            onClick={() => {
              void refetch();
              if (!isHierarchy) void refetchGhos();
              if (isHierarchy || isAll) void refetchHierarchies();
            }}
          >
            Tentar novamente
          </Button>
        </Box>
      </>
    );
  }

  const Toolbar = toolbarActions ? RiskLinkageToolbar : SToolbarBar;
  return (
    <>
      {toolbarActions && (
        <SText sx={{ py: 4, overflowWrap: 'anywhere' }}>{risk.name}</SText>
      )}
      <Toolbar
        {...(!toolbarActions ? { sx: { width: '100%', flexShrink: 0 } } : {})}
        search={
          <TextField
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Pesquisar ${groupLabel}`}
            sx={toolbarSearchFieldSx}
            inputProps={{ 'aria-label': `Pesquisar ${groupLabel}` }}
          />
        }
      >
        {toolbarActions}
        {expandCtx?.hasRows && (
          <SActionButton
            appearance="command"
            startIcon={
              expandCtx.allExpanded ? <UnfoldLessIcon /> : <UnfoldMoreIcon />
            }
            size="small"
            onClick={() =>
              expandCtx.allExpanded
                ? expandCtx.collapseAll()
                : expandCtx.expandAll()
            }
          >
            {expandCtx.allExpanded ? 'Recolher todos' : 'Expandir todos'}
          </SActionButton>
        )}
        {wideCtx && (
          <SActionButton
            appearance="command"
            startIcon={
              wideCtx.wideView ? <CloseFullscreenIcon /> : <OpenInFullIcon />
            }
            size="small"
            aria-pressed={wideCtx.wideView}
            onClick={() => wideCtx.toggleWideView()}
          >
            {wideCtx.wideView
              ? 'Sair da visualização ampla'
              : 'Visualização ampla'}
          </SActionButton>
        )}
        {extraActions}
      </Toolbar>

      {!expandCtx?.allCollapsed && (
        <Box
          ref={columnsRef}
          sx={{
            flexShrink: 0,
            position: 'sticky',
            top: stickyTop,
            zIndex: 10,
            bgcolor: 'background.default',
          }}
        >
          <RiskToolColumns />
        </Box>
      )}

      {!knownRowIds.length && (
        <SText color="text.secondary" sx={{ py: 4, px: 2 }}>
          Nenhum {groupLabel} vinculado a este fator de risco
          {workspaceId ? ' no estabelecimento selecionado' : ''}.
        </SText>
      )}

      {!!knownRowIds.length && !activeRows.length && !historicalRows.length && (
        <SText color="text.secondary" sx={{ py: 4, px: 2 }}>
          Nenhum {groupLabel} encontrado para a pesquisa.
        </SText>
      )}

      {activeRows.map((row) => (
        <RiskToolByRiskRow
          key={row.rowId}
          row={row}
          occurrences={coerceRiskDataList(riskDataList)}
          risk={risk}
          riskGroupId={riskGroupId}
        />
      ))}

      {!!historicalRows.length && (
        <>
          <SText
            color="text.secondary"
            fontSize={13}
            fontWeight={600}
            sx={{ px: 1, pt: 3, pb: 1, flexShrink: 0 }}
          >
            Registros encerrados (somente leitura)
          </SText>
          {historicalRows.map((row) => (
            <RiskToolByRiskRow
              key={row.rowId}
              row={row}
              occurrences={coerceRiskDataList(riskDataList)}
              risk={risk}
              riskGroupId={riskGroupId}
            />
          ))}
        </>
      )}
    </>
  );
};
