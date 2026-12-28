import { GeneralInformationActionOutlet } from '../../GeneralInformationActions';
import React, { FC } from 'react';

import SFlex from 'components/atoms/SFlex';
import SText from 'components/atoms/SText';
import STooltip from 'components/atoms/STooltip';
import {
  selectGhoFilter,
  setGhoFilterValues,
} from 'store/reducers/hierarchy/ghoSlice';

import { useAppDispatch } from 'core/hooks/useAppDispatch';
import { useAppSelector } from 'core/hooks/useAppSelector';

import { useRowColumns } from '../../../hooks/useRowColumns';
import { IColumnOption } from '../../../utils/header.constants';
import { ViewTypeEnum } from '../../../utils/view-risk-type.constant';
import { STGridHeader, StyledSArrowUpFilterIcon } from '../styles';
import { SideHeaderProps as RiskToolProps } from '../types';

export const RiskToolColumns: FC<
  { children?: any } & Partial<RiskToolProps>
> = ({ viewType }) => {
  const dispatch = useAppDispatch();
  const selectedGhoFilter = useAppSelector(selectGhoFilter);
  const { columns } = useRowColumns();

  const handleSetFilters = (row: IColumnOption) => () => {
    if (row.filterKey && row.filterValues)
      dispatch(
        setGhoFilterValues({
          key: row.filterKey,
          values: row.filterValues,
        }),
      );
  };

  return (
    <STGridHeader
      sx={{
        gridTemplateColumns: columns.map((row) => row.grid).join(' '),
        px: viewType === ViewTypeEnum.SIMPLE_BY_GROUP ? '10px' : '8px',
      }}
    >
      {columns.map((column) => {
        const compact =
          column.filterKey === 'occupationalRisk' ||
          column.filterKey === 'residualRisk';
        const isFilterSelected = selectedGhoFilter.key === column.filterKey;
        const isSortable =
          column.filterKey &&
          viewType &&
          [ViewTypeEnum.SIMPLE_BY_RISK, ViewTypeEnum.SIMPLE_BY_GROUP].includes(
            viewType,
          );

        return (
          <STooltip key={column.label} title={column.tooltip}>
            <SFlex
              onClick={isSortable ? handleSetFilters(column) : undefined}
              center
              sx={{
                position: 'relative',
                ...(compact ? { px: 2, gap: 1 } : {}),
                ...(isSortable
                  ? {
                      '&:hover': {
                        borderColor: 'primary.border',
                        backgroundColor: 'action.hover',
                      },
                    }
                  : {}),
                userSelect: 'none',
                cursor: isSortable ? 'pointer' : 'default',
              }}
            >
              <SText
                fontWeight={700}
                color="text.primary"
                sx={{
                  minWidth: 0,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  textAlign: 'center',
                  lineHeight: 1.25,
                }}
              >
                {column.label}
              </SText>
              {!compact && (
                <GeneralInformationActionOutlet column={column.filterKey} />
              )}
              {isSortable && (
                <StyledSArrowUpFilterIcon
                  sx={
                    compact ? { fontSize: 16, flexShrink: 0, ml: 1 } : undefined
                  }
                  filter={isFilterSelected ? selectedGhoFilter.value || '' : ''}
                />
              )}
            </SFlex>
          </STooltip>
        );
      })}
    </STGridHeader>
  );
};
