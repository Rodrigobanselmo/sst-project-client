import {
  outlinedTableHeaderSx,
  outlinedTableRowSx,
} from '@v2/components/organisms/STable/common/outlined-table.styles';
import { Box, Typography } from '@mui/material';
import { FC } from 'react';

import { useTheme } from '@mui/material';
import { FormBrowseResultModel } from '@v2/models/form/models/form/form-browse-result.model';
import { FormModelOrderByEnum } from '@v2/services/forms/form/browse-form-model/service/browse-form-model.types';
import { formModelCategoryLabels } from '@v2/models/form/maps/form-model-category-map';
import { SBooleanRow } from '../../addons/addons-rows/SBooleanRow/SBooleanRow';
import { STagRow } from '../../addons/addons-rows/STagRow/STagRow';
import { STextRow } from '../../addons/addons-rows/STextRow/STextRow';
import { STablePagination } from '../../addons/addons-table/STablePagination/STablePagination';
import { STable } from '../../common/STable/STable';
import { ITableData } from '../../common/STable/STable.types';
import { STableBody } from '../../common/STableBody/STableBody';
import { STableHeader } from '../../common/STableHeader/STableHeader';
import { STableRow } from '../../common/STableRow/STableRow';
import { mapOrderByTable } from '../../helpers/map-order-by-table.helper';
import { FormModelHeaderRow } from './components/FormModelHeaderRow/FormModelHeaderRow';
import { FormModelColumnsEnum as columnsEnum } from './enums/form-model-columns.enum';
import { getHiddenColumn } from './helpers/get-hidden-column';
import { FormModelColumnMap as columnMap } from './maps/fomr-model-column-map';
import { IFormModelTableTableProps } from './SFormModelTable.types';

function getFormModelTypeTagPresentation(isDark: boolean) {
  if (isDark) {
    return {
      backgroundColor: 'transparent',
      color: 'text.secondary',
      borderColor: 'divider',
    } as const;
  }

  return {
    backgroundColor: 'grey.100',
    color: 'text.label',
    borderColor: 'grey.400',
  } as const;
}

export const SFormModelTable: FC<IFormModelTableTableProps> = ({
  data = [],
  classifications,
  filters,
  setFilters,
  isLoading,
  pagination,
  setPage,
  setOrderBy,
  onSelectRow,
  hiddenColumns,
  setHiddenColumns,
  pageSizeOptions,
  onPageSizeChange,
}) => {
  const orderByMap = mapOrderByTable(filters.orderBy);
  const typeTagPresentation = getFormModelTypeTagPresentation(
    useTheme().palette.mode === 'dark',
  );

  const tableRows: ITableData<FormBrowseResultModel>[] = [
    // NAME
    {
      column: 'minmax(420px, 1.2fr)',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.NAME),
      header: (
        <FormModelHeaderRow
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          field={FormModelOrderByEnum.NAME}
          text={columnMap[columnsEnum.NAME].label}
        />
      ),
      row: (row) => (
        <Box sx={{ minWidth: 0 }}>
          <STextRow lineNumber={2} text={row.name} />
          {classifications?.[row.id] && (
            <Typography
              sx={{
                fontSize: 11,
                color: 'text.secondary',
                mt: '6px',
                overflowWrap: 'anywhere',
              }}
            >
              {classifications[row.id]}
            </Typography>
          )}
        </Box>
      ),
    },

    // DESCRIPTION
    {
      column: 'minmax(200px, 3fr)',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.DESCRIPTION),
      header: (
        <FormModelHeaderRow
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.DESCRIPTION]: true })}
          field={FormModelOrderByEnum.DESCRIPTION}
          text={columnMap[columnsEnum.DESCRIPTION].label}
        />
      ),
      row: (row) => <STextRow lineNumber={2} text={row.description || '-'} />,
    },

    // SYSTEM
    {
      column: '80px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.SYSTEM),
      header: (
        <FormModelHeaderRow
          justify="center"
          text={columnMap[columnsEnum.SYSTEM].label}
        />
      ),
      row: (row) => <SBooleanRow round checked={row.system} />,
    },

    // SHARABLE
    {
      column: '80px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.SHAREABLE_LINK),
      header: (
        <FormModelHeaderRow
          justify="center"
          text={columnMap[columnsEnum.SHAREABLE_LINK].label}
        />
      ),
      row: (row) => <SBooleanRow round checked={row.shareableLink} />,
    },

    // ANONYMOUS
    {
      column: '80px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.ANONYMOUS),
      header: (
        <FormModelHeaderRow
          justify="center"
          text={columnMap[columnsEnum.ANONYMOUS].label}
        />
      ),
      row: (row) => <SBooleanRow round checked={row.anonymous} />,
    },

    // TYPES
    {
      column: '180px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.TYPE),
      header: (
        <FormModelHeaderRow
          setOrderBy={setOrderBy}
          justify="center"
          orderByMap={orderByMap}
          onClean={() => setFilters({ ...filters, types: [], categories: [] })}
          field={FormModelOrderByEnum.TYPE}
          text={columnMap[columnsEnum.TYPE].label}
        />
      ),
      row: (row) => (
        <Box sx={{ '& > div': { borderRadius: '999px' } }}>
          <STagRow
            justify="center"
            lineNumber={1}
            text={formModelCategoryLabels[row.category ?? row.type] ?? 'Normal'}
            backgroundColor={typeTagPresentation.backgroundColor}
            color={typeTagPresentation.color}
            borderColor={typeTagPresentation.borderColor}
          />
        </Box>
      ),
    },

    // CREATED_AT
    {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.CREATED_AT),
      header: (
        <FormModelHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          field={FormModelOrderByEnum.CREATED_AT}
          onHidden={() => setHiddenColumns({ [columnsEnum.CREATED_AT]: true })}
          text={columnMap[columnsEnum.CREATED_AT].label}
        />
      ),
      row: (row) => <STextRow justify="center" text={row.formattedCreatedAt} />,
    },
    // UPDATED_AT
    {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.UPDATED_AT),
      header: (
        <FormModelHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.UPDATED_AT]: true })}
          field={FormModelOrderByEnum.UPDATED_AT}
          text={columnMap[columnsEnum.UPDATED_AT].label}
        />
      ),
      row: (row) => <STextRow justify="center" text={row.formattedUpdatedAt} />,
    },
  ];

  return (
    <>
      <STable
        isLoadingMore={isLoading}
        table={tableRows}
        data={data}
        renderHeader={(headers) => (
          <STableHeader sx={{ ...outlinedTableHeaderSx, px: '20px' }}>
            {headers}
          </STableHeader>
        )}
        renderBody={({ data, rows }) => (
          <STableBody
            rows={data}
            renderRow={(row) => {
              return (
                <STableRow
                  clickable
                  onClick={() => onSelectRow(row)}
                  key={row.id}
                  minHeight={48}
                  sx={{
                    ...outlinedTableRowSx,
                    borderRadius: '24px',
                    px: '20px',
                    py: '16px',
                    '& > *': { minWidth: 0 },
                  }}
                >
                  {rows.map((render) => render(row))}
                </STableRow>
              );
            }}
          />
        )}
      />
      <STablePagination
        isLoading={isLoading}
        total={pagination?.total}
        limit={pagination?.limit}
        page={pagination?.page}
        setPage={setPage}
        pageSizeOptions={pageSizeOptions}
        onPageSizeChange={onPageSizeChange}
      />
    </>
  );
};
