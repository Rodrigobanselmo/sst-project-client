import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import { useTableSelect } from '../../hooks/useTableSelect';
import { FC } from 'react';

import { CommentBrowseResultModel } from '@v2/models/security/models/comment/comment-browse-result.model';
import { CommentOrderByEnum } from '@v2/services/security/action-plan/comment/browse-comments/service/browse-action-plan.types';
import { SSelectHRow } from '../../addons/addons-rows/SCheckSelectFullRow/SCheckSelectHRow';
import { SSelectRow } from '../../addons/addons-rows/SCheckSelectFullRow/SCheckSelectRow';
import { STextRow } from '../../addons/addons-rows/STextRow/STextRow';
import { STablePagination } from '../../addons/addons-table/STablePagination/STablePagination';
import { STable } from '../../common/STable/STable';
import { ITableData } from '../../common/STable/STable.types';
import { STableBody } from '../../common/STableBody/STableBody';
import { STableHeader } from '../../common/STableHeader/STableHeader';
import { STableRow } from '../../common/STableRow/STableRow';
import { mapOrderByTable } from '../../helpers/map-order-by-table.helper';
import { CommentHeaderRow } from './components/CommentHeaderRow/CommentHeaderRow';
import { CommentColumnsEnum as columnsEnum } from './enums/comment-columns.enum';
import { getHiddenColumn } from './helpers/get-hidden-column';
import { CommentColumnMap as columnMap } from './maps/comment-column-map';
import { ICommentTableTableProps } from './SCommentTable.types';
import { CommentApproveSelect } from './components/CommentApproveSelect/CommentApproveSelect';
import { commentTextTypeTranslation } from '@v2/models/security/translations/comment-text-type.translation';
import { STagRow } from '../../addons/addons-rows/STagRow/STagRow';
import { commentTypeTranslation } from '@v2/models/security/translations/comment-type.translation';
import { Box, Skeleton } from '@mui/material';
import { SText } from '@v2/components/atoms/SText/SText';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';

export const SCommentTable: FC<ICommentTableTableProps> = ({
  companyId,
  data = [],
  table,
  filters,
  setFilters,
  isLoading,
  pagination,
  setPage,
  setOrderBy,
  onSelectRow,
  hiddenColumns,
  filterColumns,
  setHiddenColumns,
  pageSizeOptions,
  onPageSizeChange,
}) => {
  useTableSelect((state) => state.versions[table]);
  const selectedIds = useTableSelect((state) => state.getIds)(table)();
  const selectionAppearance = {
    icon: <RadioButtonUncheckedIcon />,
    checkedIcon: <CheckCircleIcon />,
    indeterminateIcon: <RemoveCircleOutlineIcon />,
  };
  const orderByMap = mapOrderByTable(filters.orderBy);

  const tableRows: ITableData<CommentBrowseResultModel>[] = [
    // CHECK_BOX
    {
      column: '20px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.CHECK_BOX),
      header: (
        <SSelectHRow
          table={table}
          ids={data.map((row) => row.id)}
          {...selectionAppearance}
          disabled={data.length === 0}
          checked={
            data.length > 0 && data.every((row) => selectedIds.includes(row.id))
          }
          indeterminate={
            data.some((row) => selectedIds.includes(row.id)) &&
            !data.every((row) => selectedIds.includes(row.id))
          }
          inputProps={{
            'aria-label': 'Selecionar todas as revisões desta página',
          }}
        />
      ),
      row: (row) => (
        <SSelectRow
          table={table}
          id={row.id}
          {...selectionAppearance}
          inputProps={{
            'aria-label': `Selecionar revisão de ${row.recommendation.name}`,
          }}
        />
      ),
    },
    // CREATED BY
    {
      column: '150px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.CREATED_BY),
      header: (
        <CommentHeaderRow
          orderByMap={orderByMap}
          setOrderBy={setOrderBy}
          field={CommentOrderByEnum.CREATOR}
          onHidden={() => setHiddenColumns({ [columnsEnum.CREATED_BY]: true })}
          text={columnMap[columnsEnum.CREATED_BY].label}
        />
      ),
      row: (row) => (
        <STextRow
          text={row.createdBy?.name}
          // bottomText={row.createdBy?.email}
          tooltipMinLength={20}
        />
      ),
    },
    // TYPE TEXT
    {
      column: '110px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.TEXT_TYPE),
      header: (
        <CommentHeaderRow
          orderByMap={orderByMap}
          setOrderBy={setOrderBy}
          justify="center"
          field={CommentOrderByEnum.TEXT_TYPE}
          onHidden={() => setHiddenColumns({ [columnsEnum.TEXT_TYPE]: true })}
          text={columnMap[columnsEnum.TEXT_TYPE].label}
        />
      ),
      row: (row) => (
        <STagRow
          text={row.textType ? commentTextTypeTranslation[row.textType] : '-'}
        />
      ),
    },
    // ORIGIN
    {
      column: '150px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.ORIGIN),
      header: (
        <CommentHeaderRow
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.ORIGIN]: true })}
          text={columnMap[columnsEnum.ORIGIN].label}
        />
      ),
      row: (row) => (
        <STextRow
          lineNumber={2}
          text={`${row.origin.name} (${row.originType})`}
        />
      ),
    },
    // GENERATE_SOURCES
    {
      column: '200px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.GENERATE_SOURCES),
      header: (
        <CommentHeaderRow
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ [columnsEnum.GENERATE_SOURCES]: true })
          }
          text={columnMap[columnsEnum.GENERATE_SOURCES].label}
        />
      ),
      row: (row) => (
        <STextRow
          lineNumber={2}
          text={row.generateSources?.map((source) => (
            <>
              {source.name} <br />
              <br />
            </>
          ))}
        />
      ),
    },
    // RECCOMENDATION
    {
      column: '1fr',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.RECCOMENDATION),
      header: (
        <CommentHeaderRow
          orderByMap={orderByMap}
          onHidden={() =>
            setHiddenColumns({ [columnsEnum.RECCOMENDATION]: true })
          }
          text={columnMap[columnsEnum.RECCOMENDATION].label}
        />
      ),
      row: (row) => <STextRow lineNumber={3} text={row.recommendation.name} />,
    },
    // TYPE CHANGES
    {
      column: '180px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.CHANGES),
      header: (
        <CommentHeaderRow
          orderByMap={orderByMap}
          setOrderBy={setOrderBy}
          justify="center"
          field={CommentOrderByEnum.TYPE}
          onHidden={() => setHiddenColumns({ [columnsEnum.CHANGES]: true })}
          text={columnMap[columnsEnum.CHANGES].label}
        />
      ),
      row: (row) => {
        const color = row.isCanceled
          ? 'error.main'
          : row.isDone
            ? 'success.main'
            : 'warning.main';

        return (
          <Box
            sx={{
              '& > div': { borderRadius: '999px' },
              '& .table-row-text': {
                color: (theme) =>
                  row.isCanceled
                    ? theme.palette.mode === 'dark'
                      ? theme.palette.error.light
                      : theme.palette.error.dark
                    : row.isDone
                      ? theme.palette.mode === 'dark'
                        ? theme.palette.success.light
                        : theme.palette.success.dark
                      : theme.palette.mode === 'dark'
                        ? theme.palette.warning.light
                        : theme.palette.warning.dark,
              },
            }}
          >
            <STagRow
              borderColor={color}
              color={color}
              backgroundColor="transparent"
              boxProps={{ sx: { minWidth: 0 } }}
              text={row.formatedChanges}
            />
          </Box>
        );
      },
    },
    // TEXT
    {
      column: '1fr',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.TEXT),
      header: (
        <CommentHeaderRow
          orderByMap={orderByMap}
          setOrderBy={setOrderBy}
          field={CommentOrderByEnum.TEXT_TYPE}
          onHidden={() => setHiddenColumns({ [columnsEnum.TEXT]: true })}
          text={columnMap[columnsEnum.TEXT].label}
        />
      ),
      row: (row) => (
        <STextRow
          lineNumber={3}
          text={`${
            row.textType ? `(${commentTextTypeTranslation[row.textType]}) ` : ''
          }${row.text || '-'}`}
        />
      ),
    },

    // APPROVED
    {
      column: '150px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.APPROVED),
      header: (
        <CommentHeaderRow
          justify="center"
          orderByMap={orderByMap}
          setOrderBy={setOrderBy}
          field={CommentOrderByEnum.IS_APPROVED}
          onHidden={() => setHiddenColumns({ [columnsEnum.APPROVED]: true })}
          text={columnMap[columnsEnum.APPROVED].label}
        />
      ),
      row: (row) => <CommentApproveSelect companyId={companyId} row={row} />,
    },
    // CREATED_AT
    {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.CREATED_AT),
      header: (
        <CommentHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          field={CommentOrderByEnum.CREATED_AT}
          onHidden={() => setHiddenColumns({ [columnsEnum.CREATED_AT]: true })}
          text={columnMap[columnsEnum.CREATED_AT].label}
        />
      ),
      row: (row) => <STextRow justify="center" text={row.formatedCreatedAt} />,
    },
    // UPDATED_AT
    {
      column: '100px',
      hidden: getHiddenColumn(hiddenColumns, columnsEnum.UPDATED_AT),
      header: (
        <CommentHeaderRow
          justify="center"
          setOrderBy={setOrderBy}
          orderByMap={orderByMap}
          onHidden={() => setHiddenColumns({ [columnsEnum.UPDATED_AT]: true })}
          field={CommentOrderByEnum.UPDATED_AT}
          text={columnMap[columnsEnum.UPDATED_AT].label}
        />
      ),
      row: (row) => <STextRow justify="center" text={row.formatedUpdatedAt} />,
    },
  ];

  return (
    <>
      {isLoading ? (
        <Box
          role="status"
          aria-label="Carregando revisões"
          sx={{ display: 'grid', gap: 4 }}
        >
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton
              key={index}
              variant="rounded"
              height={56}
              sx={{ borderRadius: '999px' }}
            />
          ))}
        </Box>
      ) : (
        <STable
          isLoadingMore={false}
          table={tableRows}
          data={data}
          renderHeader={(headers) => (
            <STableHeader
              sx={{
                mb: 10,
                backgroundColor: 'transparent',
                '& .MuiTypography-root': {
                  color: 'text.primary',
                  fontWeight: 600,
                },
              }}
            >
              {headers}
            </STableHeader>
          )}
          renderBody={({ data, rows }) => (
            <STableBody
              rows={data}
              hideEmpty
              renderRow={(row) => {
                return (
                  <STableRow
                    clickable
                    onClick={() => onSelectRow(row)}
                    key={row.id}
                    minHeight={56}
                    tabIndex={0}
                    role="button"
                    aria-label={`Consultar revisão de ${row.recommendation.name}`}
                    onKeyDown={(event) => {
                      if (
                        event.target === event.currentTarget &&
                        (event.key === 'Enter' || event.key === ' ')
                      ) {
                        event.preventDefault();
                        onSelectRow(row);
                      }
                    }}
                    sx={{
                      borderRadius: '999px',
                      border: '1px solid',
                      borderColor: 'divider',
                      backgroundColor: 'transparent',
                      boxShadow: 'none',
                      px: 8,
                      py: 5,
                      '& .table-row-checkbox': {
                        backgroundColor: 'transparent',
                      },
                      '&:hover, &:focus-visible, &:focus-within': {
                        outline: 'none',
                        borderColor: 'primary.main',
                        backgroundColor: 'transparent',
                        '& .table-row-checkbox': {
                          backgroundColor: 'transparent',
                        },
                      },
                    }}
                  >
                    {rows.map((render) => render(row))}
                  </STableRow>
                );
              }}
            />
          )}
        />
      )}
      {!isLoading && data.length === 0 && (
        <Box
          role="status"
          sx={{
            borderRadius: '24px',
            border: '1px solid',
            borderColor: 'divider',
            p: 10,
            color: 'text.secondary',
          }}
        >
          Nenhum dado encontrado
        </Box>
      )}
      <STablePagination
        isLoading={false}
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
