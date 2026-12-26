import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';

import { Box } from '@mui/material';

import SText from 'components/atoms/SText';
import STooltip from 'components/atoms/STooltip';
import { SMenuSimpleFilter } from 'components/molecules/SMenuSearch/SMenuSimpleFilter';
import sortArray from 'sort-array';

import SHierarchyIcon from 'assets/icons/SHierarchyIcon';

import { resolveOriginRiskName } from 'core/constants/maps/origin-risk';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { HomoTypeEnum } from 'core/enums/homo-type.enum';
import { useListGhoQuery } from 'core/hooks/useListGhoQuery';
import { IGho } from 'core/interfaces/api/IGho';
import { matchesWorkspaceFilter } from 'core/utils/matches-workspace-filter.util';

import { STagSearchSelect } from '../../../molecules/STagSearchSelect';
import { characterizationDisplayName } from 'core/utils/risk-linkage-guards.util';
import { GhoFilter } from './constants/filters';
import { IGHOTypeSelectProps } from './types';

export const GhoSelect: FC<{ children?: any } & IGHOTypeSelectProps> = ({
  large,
  handleSelect,
  multiple,
  text,
  companyId,
  selectedId,
  tooltipText,
  defaultFilter = HomoTypeEnum.GSE,
  filterOptions,
  allFilters,
  workspaceId,
  ...props
}) => {
  const { ghoListData, ghoTree } = useListGhoQuery(companyId);
  const hierarchyTypeLabels = useHierarchyTypeLabels();

  const [activeFilters, setActiveFilters] = useState<string[]>([
    defaultFilter as any,
  ]);
  const [allFilterTypes, setAllFilterTypes] = useState<
    Record<HomoTypeEnum, boolean>
  >({} as Record<HomoTypeEnum, boolean>);

  useEffect(() => {
    setActiveFilters([defaultFilter as any]);
  }, [defaultFilter]);

  const handleSelectRisk = (options: IGho) => {
    if (multiple) {
      const ids = options as unknown as string[];
      const selected = ids.map((id) => ghoTree[id]).filter(Boolean);
      handleSelect?.(selected as IGho[]);
    } else {
      if (options && typeof options.id === 'string')
        handleSelect?.(
          ghoTree[options.id] || { id: '' },
          (options as any).parents,
        );
    }
  };

  const getText = useCallback(
    (selectedId?: string, text?: string) => {
      if (!selectedId) return text || '';
      const ghoData = ghoTree[selectedId || ''];

      if (ghoData) {
        let name = '';

        const ghoOriginName = resolveOriginRiskName(
          ghoData?.type,
          hierarchyTypeLabels,
        );

        if (ghoOriginName) name = `(${ghoOriginName}) `;

        const isGho = !ghoData.type;

        if (ghoData.name)
          name =
            name +
            (!isGho
              ? characterizationDisplayName(ghoData.description, ghoData.name)
              : ghoData.name);

        return name;
      }
      if (text) return text;

      return '';
    },
    [ghoTree, hierarchyTypeLabels],
  );

  const handleActiveFilter = useCallback((filterFilter: string) => {
    return setActiveFilters([filterFilter]);
  }, []);

  const options = useMemo(() => {
    const typesSelected: Record<HomoTypeEnum, boolean> = {} as Record<
      HomoTypeEnum,
      boolean
    >;

    const listdata = ghoListData();
    if (!listdata?.length) return [];

    const list = listdata
      .map((gho) => {
        if (
          !filterOptions ||
          (filterOptions && gho.type && filterOptions.includes(gho.type))
        ) {
          (typesSelected as any)[gho.type || HomoTypeEnum.GSE] = true;
        }

        return {
          ...gho,
          name: gho.type
            ? characterizationDisplayName(gho.description, gho.name)
            : gho.name,
        };
      })
      .filter((h) => (h.type || HomoTypeEnum.GSE) === activeFilters[0])
      .filter((h) => matchesWorkspaceFilter(workspaceId, h.workspaceIds));

    (!activeFilters ||
      (filterOptions && filterOptions?.length > 1) ||
      allFilters) &&
      setAllFilterTypes(typesSelected);

    if (!list) return [];
    if (selectedId)
      list.unshift({
        ...list[0],
        id: '',
        name: 'Remover seleção',
      });

    return sortArray(list, { by: 'name', order: 'asc' });
  }, [
    ghoListData,
    activeFilters,
    filterOptions,
    allFilters,
    selectedId,
    workspaceId,
  ]);

  const textField = getText(selectedId, text);
  const isNotSelected = !selectedId;

  return (
    <STagSearchSelect
      multiple={multiple}
      options={options}
      icon={SHierarchyIcon}
      text={textField}
      bg={isNotSelected ? undefined : 'info.main'}
      active
      keys={['name']}
      large={large}
      handleSelectMenu={handleSelectRisk}
      tooltipTitle={tooltipText ? tooltipText(textField) : ''}
      optionsFieldName={{ valueField: 'id', contentField: 'name' }}
      renderContent={(option) => {
        if (!option.id)
          return (
            <SText my={-2} sx={{ opacity: 0.7 }} fontSize={13}>
              {option.name}
            </SText>
          );

        const originLabel = resolveOriginRiskName(
          ghoTree[option.id]?.type,
          hierarchyTypeLabels,
        );
        return (
          <STooltip withWrapper placement="bottom-end" title={option.name}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                flexDirection: 'column',
                gap: 3,
                py: 4,
                width: '100%',
                minWidth: 0,
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              {originLabel && (
                <Box
                  component="span"
                  data-entity-type-tag
                  sx={{
                    flexShrink: 0,
                    px: 4,
                    py: 1,
                    border: '1px solid',
                    borderColor: 'text.secondary',
                    borderRadius: '999px',
                    bgcolor: 'action.selected',
                    color: 'text.primary',
                    fontSize: 12,
                    fontWeight: 700,
                    lineHeight: 1.5,
                  }}
                >
                  {originLabel}
                </Box>
              )}
              <SText
                fontSize={13}
                sx={{ width: '100%', minWidth: 0, overflowWrap: 'anywhere', lineHeight: 1.6 }}
              >
                {option.name}
              </SText>
            </Box>
          </STooltip>
        );
      }}
      renderFilter={() => (
        <SMenuSimpleFilter
          polished={props.menuProps?.polishedLayout}
          options={
            GhoFilter.filter(
              (filter) => !allFilterTypes || allFilterTypes?.[filter.filter],
            ) as any
          }
          activeFilters={activeFilters}
          onClickFilter={handleActiveFilter}
        />
      )}
      {...props}
    />
  );
};
