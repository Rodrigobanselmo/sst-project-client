import React, { useMemo, useState } from 'react';

import { Box, ButtonBase } from '@mui/material';
import { RiskColumnDivider } from '../../../RiskToolHeader/RiskColumnDivider';

import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { RiskEnum } from 'project/enum/risk.enums';

import { useAppSelector } from 'core/hooks/useAppSelector';
import { stringNormalize } from 'core/utils/strings/stringNormalize';

import { useRiskCatalogDndOptional } from '../../../../risk-catalog-dnd/RiskCatalogDndProvider';
import { RiskToolSingleRiskRow } from '../../../SideRowTable/SingleRisk';
import { useRiskRowsExpandOptional } from '../RiskRowsExpandContext';
import { RiskToolGSEViewRowRiskBox } from './RiskBox';
import { RiskFactorAiOccurrenceBoundary } from '../../../../risk-factors-ai/RiskFactorsAiProvider';
import { SideRowProps } from './types';

// STBoxStack é flex column com altura fixa. overflow≠visible no filho zera
// min-height automático → flex-shrink esmaga o corpo. Ver flexShrink:0 abaixo.
export const RiskToolGSEViewRow = React.memo<SideRowProps>(
  ({
    risk,
    riskData,
    riskGroupId,
    cleanHierarchy = false,
    showDivider = false,
    readOnly = false,
    showOrigin = false,
    showEditHereAction = false,
  }) => {
    const searchSelected = useAppSelector((state) => state?.gho.searchRisk);
    const expandCtx = useRiskRowsExpandOptional();
    const dnd = useRiskCatalogDndOptional();
    const [generalExpanded, setGeneralExpanded] = useState(false);

    const rowId = useMemo(
      () => String(riskData?.id || risk?.id || riskData?.riskId || ''),
      [risk?.id, riskData?.id, riskData?.riskId],
    );

    if (!risk?.id) return null;

    const isRepresentAll = risk.type === RiskEnum.OUTROS && !!risk.representAll;

    const isToFilter =
      !!searchSelected &&
      !stringNormalize(risk.name ?? '').includes(
        stringNormalize(searchSelected),
      );

    const expanded = expandCtx ? expandCtx.isExpanded(rowId) : false;
    const borderColor = riskData?.endDate ? 'error.main' : 'divider';

    const isBatchSelecting = !!dnd?.isSelectingDestination && !readOnly;
    const isBatchSource =
      isBatchSelecting && dnd?.batchSession?.sourceRiskId === risk.id;
    const isBatchDestination =
      isBatchSelecting && dnd?.batchSession?.sourceRiskId !== risk.id;

    if (isRepresentAll)
      return (
        <RiskFactorAiOccurrenceBoundary riskData={riskData} disabled>
          <Box
            component="section"
            aria-label="Informações gerais do conjunto caracterizado"
            sx={{
              width: '100%',
              flexShrink: 0,
              mt: 8,
              pt: 6,
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <ButtonBase
              onClick={() => setGeneralExpanded((value) => !value)}
              aria-expanded={generalExpanded}
              aria-label={`${generalExpanded ? 'Recolher' : 'Expandir'} informações gerais`}
              sx={{
                px: 4,
                py: 4,
                color: 'text.secondary',
                fontSize: 12,
                gap: 2,
              }}
            >
              <ExpandMoreIcon
                sx={{
                  fontSize: 20,
                  transform: generalExpanded
                    ? 'rotate(0deg)'
                    : 'rotate(-90deg)',
                }}
              />
              Informações gerais · aplicáveis a todo o conjunto caracterizado
            </ButtonBase>
            <Box sx={{ display: generalExpanded ? 'block' : 'none' }}>
              <RiskToolSingleRiskRow
                hide={false}
                riskGroupId={riskGroupId}
                risk={risk}
                riskData={riskData}
                isRepresentAll
                readOnly={readOnly}
              />
            </Box>
          </Box>
        </RiskFactorAiOccurrenceBoundary>
      );

    return (
      <RiskFactorAiOccurrenceBoundary
        riskData={riskData}
        disabled={readOnly || isRepresentAll}
      >
        <Box
          key={risk.id}
          sx={{
            display: isToFilter ? 'none' : 'block',
            width: '100%',
            mb: 4,
            border: cleanHierarchy ? 0 : '1px solid',
            borderColor: isBatchDestination
              ? 'primary.main'
              : isBatchSource
                ? 'warning.main'
                : borderColor,
            borderRadius: cleanHierarchy ? 0 : expanded ? '24px' : '999px',
            '&& .item_box': {
              borderRadius: cleanHierarchy
                ? 0
                : expanded
                  ? '24px 24px 0 0'
                  : '999px',
              borderBottom: 'none',
              borderColor,
              paddingTop: cleanHierarchy ? '12px' : undefined,
              paddingBottom: cleanHierarchy ? '12px' : undefined,
              paddingLeft: '12px',
              paddingRight: '12px',
            },
            backgroundColor: isBatchDestination
              ? 'rgba(25, 118, 210, 0.04)'
              : 'transparent',
            boxShadow: isBatchDestination
              ? '0 0 0 1px rgba(25, 118, 210, 0.25)'
              : undefined,
            transition:
              'border-color 120ms ease, background-color 120ms ease, box-shadow 120ms ease, opacity 120ms ease',
            // Crítico: não deixar o flex pai (STBoxStack) esmagar esta linha.
            flexShrink: 0,
            overflow: 'visible',
            cursor: isBatchDestination ? 'copy' : undefined,
          }}
        >
          {cleanHierarchy && showDivider && (
            <RiskColumnDivider />
          )}
          <Box
            sx={{
              ...(isBatchDestination
                ? {
                    backgroundColor: 'rgba(25, 118, 210, 0.06)',
                    borderBottom: '1px solid',
                    borderColor: 'primary.light',
                  }
                : {}),
              ...(isBatchSource
                ? {
                    backgroundColor: 'rgba(237, 108, 2, 0.06)',
                  }
                : {}),
            }}
          >
            <RiskToolGSEViewRowRiskBox
              riskData={riskData}
              data={risk}
              hide={false}
              riskGroupId={riskGroupId}
              isRepresentAll={isRepresentAll}
              expanded={expanded}
              framed
              hideRiskTypeTag={cleanHierarchy}
              readOnly={readOnly}
              showOrigin={showOrigin}
              showOriginActions={false}
              showEditHereAction={showEditHereAction}
              onToggleExpand={
                expandCtx && rowId ? () => expandCtx.toggle(rowId) : undefined
              }
            />
          </Box>
          {expanded && (
            <Box
              sx={{
                width: '100%',
                borderRadius: 0,
                // Match the header's 10px inset: 2px here + 8px in RowColumns.
                px: cleanHierarchy ? '2px' : undefined,
                overflowX: 'auto',
                overflowY: 'visible',
                backgroundColor: isBatchDestination
                  ? 'rgba(25, 118, 210, 0.03)'
                  : 'transparent',
              }}
            >
              <RiskToolSingleRiskRow
                hide={false}
                riskGroupId={riskGroupId}
                risk={risk}
                riskData={riskData}
                isRepresentAll={isRepresentAll}
                readOnly={readOnly}
              />
            </Box>
          )}
        </Box>
      </RiskFactorAiOccurrenceBoundary>
    );
  },
);
