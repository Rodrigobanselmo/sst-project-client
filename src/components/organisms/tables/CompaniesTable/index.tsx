import SText from 'components/atoms/SText';
import { statusOptionsConstant } from 'core/constants/maps/status-options.constant';
import {
  editorCommandSearchSx,
  editorCommandSearchBoxSx,
} from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import {
  outlinedTableHeaderSx,
  outlinedTableRowSx,
} from '@v2/components/organisms/STable/common/outlined-table.styles';
import { FC, Fragment, useCallback, useMemo, useState } from 'react';

import BusinessTwoToneIcon from '@mui/icons-material/BusinessTwoTone';
import { Box, BoxProps } from '@mui/material';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import SCheckBox from 'components/atoms/SCheckBox';
import { SSwitch } from '@v2/components/forms/fields/SSwitch/SSwitch';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import {
  STable,
  STableBody,
  STableHeader,
  STableHRow,
  STableRow,
} from 'components/atoms/STable';
import TextIconRow from 'components/atoms/STable/components/Rows/TextIconRow';
import { companyFilterList } from 'components/atoms/STable/components/STableFilter/constants/lists/companyFilterList';
import { FilterTagList } from 'components/atoms/STable/components/STableFilter/FilterTag/FilterTagList';
import { useFilterTable } from 'components/atoms/STable/components/STableFilter/hooks/useFilterTable';
import STablePagination from 'components/atoms/STable/components/STablePagination';
import STableSearch from 'components/atoms/STable/components/STableSearch';
import STableTitle from 'components/atoms/STable/components/STableTitle';
import { ModalUploadFile } from 'components/organisms/modals/ModalUploadFile';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import { TableSortColumnHeader } from 'components/organisms/tables/common/TableSortColumnHeader';
import { useRouter } from 'next/router';
import { StatusEnum } from 'project/enum/status.enum';

import { ModalEnum } from 'core/enums/modal.enums';
import { RoutesEnum } from 'core/enums/routes.enums';
import { useAccess } from 'core/hooks/useAccess';
import { useModal } from 'core/hooks/useModal';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import { ICompany } from 'core/interfaces/api/ICompany';
import { useMutUploadFile } from 'core/services/hooks/mutations/general/useMutUploadFile';
import {
  IQueryCompanies,
  IQueryCompaniesTypes,
  useQueryCompanies,
} from 'core/services/hooks/queries/useQueryCompanies';
import { cnpjMask } from 'core/utils/masks/cnpj.mask';

import { CompanyActionsRow } from './CompanyActionsRow';
import {
  COMPANIES_TABLE_PAGE_SIZES,
  DEFAULT_COMPANIES_PAGE_SIZE,
  isAllowedCompaniesPageSize,
  loadCompaniesHiddenColumns,
  loadCompaniesPageSize,
  loadCompaniesSort,
  saveCompaniesHiddenColumns,
  saveCompaniesPageSize,
  saveCompaniesSort,
  StoredCompaniesSort,
} from './companiesTable.storage';
import {
  CompaniesListSortBy,
  CompaniesTableColumnId,
} from './companiesTable.types';

type ColumnDef = {
  id: CompaniesTableColumnId;
  column: string;
  minWidth: number;
  label: string;
  sortField?: CompaniesListSortBy;
  justifyContent?: BoxProps['justifyContent'];
};

export const CompaniesTable: FC<
  { children?: any } & BoxProps & {
      /** Quando definido (ex.: modais), fixa o tamanho da página e oculta o seletor. */
      rowsPerPage?: number;
      onSelectData?: (company: ICompany) => void;
      selectedData?: ICompany[];
      query?: IQueryCompanies;
      hideTitle?: boolean;
      stickyHeader?: boolean;
      userManagementPresentation?: boolean;
      type?: IQueryCompaniesTypes;
    }
> = ({
  rowsPerPage: rowsPerPageProp,
  onSelectData,
  selectedData,
  query,
  hideTitle,
  stickyHeader = false,
  userManagementPresentation = false,
  type,
}) => {
  const { handleSearchChange, search, setSearch, page, setPage } =
    useTableSearchAsync();
  const [searchInputKey, setSearchInputKey] = useState(0);
  const filterProps = useFilterTable(undefined, { setPage });
  const isSelect = !!onSelectData;
  const { isMaster } = useAccess();
  const [includeInactive, setIncludeInactive] = useState(false);

  const [sort, setSort] = useState<StoredCompaniesSort | null>(() =>
    loadCompaniesSort(),
  );
  const [hiddenColumns, setHiddenColumns] = useState<
    Partial<Record<CompaniesTableColumnId, boolean>>
  >(() => loadCompaniesHiddenColumns());

  const [pageSize, setPageSize] = useState(() =>
    typeof rowsPerPageProp === 'number'
      ? rowsPerPageProp
      : loadCompaniesPageSize(),
  );

  const queryWithSort = useMemo(
    () => ({
      search,
      ...query,
      ...(search && { companiesIds: undefined }),
      ...filterProps.filtersQuery,
      ...(sort && {
        listSortBy: sort.field,
        listSortOrder: sort.order,
      }),
      ...(includeInactive && { includeInactive: true }),
    }),
    [search, query, filterProps.filtersQuery, sort, includeInactive],
  );

  const { companies, count, isLoading } = useQueryCompanies(
    page,
    queryWithSort,
    pageSize,
    type,
  );

  const { onStackOpenModal } = useModal();
  const uploadMutation = useMutUploadFile();

  const { push } = useRouter();

  const handleGoToCompany = (companyId: string) => {
    push(RoutesEnum.COMPANY_EDIT.replace(':companyId', companyId));
  };

  const onSelectRow = (company: ICompany) => {
    if (isSelect) {
      onSelectData(company);
    } else handleGoToCompany(company.id);
  };

  const allColumnDefs: ColumnDef[] = useMemo(
    () => [
      {
        id: 'name',
        column: 'minmax(200px, 4fr)',
        minWidth: 200,
        label: 'Empresa',
        sortField: 'NAME',
      },
      {
        id: 'fantasy',
        column: 'minmax(200px, 3fr)',
        minWidth: 200,
        label: 'Fantasia',
        sortField: 'FANTASY',
      },
      {
        id: 'group',
        column: 'minmax(150px, 1fr)',
        minWidth: 150,
        label: 'Grupo',
        sortField: 'GROUP_NAME',
      },
      {
        id: 'cnpj',
        column: '130px',
        minWidth: 130,
        label: 'CNPJ',
        sortField: 'CNPJ',
      },
      {
        id: 'edit',
        column: '70px',
        minWidth: 70,
        label: 'Editar',
        justifyContent: 'center',
      },
      {
        id: 'status',
        column: '90px',
        minWidth: 90,
        label: 'Status',
        sortField: 'STATUS',
        justifyContent: 'center',
      },
    ],
    [],
  );

  const visibleColumns = useMemo(
    () =>
      allColumnDefs.filter(
        (c) => !hiddenColumns[c.id] && !(isSelect && c.id === 'edit'),
      ),
    [allColumnDefs, hiddenColumns, isSelect],
  );

  const columnPickerItems = useMemo(
    () =>
      allColumnDefs
        .filter((c) => c.id !== 'edit')
        .map((c) => ({ label: c.label, value: c.id })),
    [allColumnDefs],
  );

  const gridTemplate = useMemo(
    () =>
      [
        ...(selectedData ? ['15px'] : []),
        ...visibleColumns.map((c) => c.column),
      ].join(' '),
    [selectedData, visibleColumns],
  );

  const onSort = useCallback(
    (field: CompaniesListSortBy, order: 'asc' | 'desc') => {
      const next = { field, order };
      setSort(next);
      saveCompaniesSort(next);
      setPage(1);
    },
    [setPage],
  );

  const onClearTablePreferences = useCallback(() => {
    setSort(null);
    saveCompaniesSort(null);
    setHiddenColumns({});
    saveCompaniesHiddenColumns({});
    setSearch('');
    setSearchInputKey((k) => k + 1);
    setPage(1);
    if (typeof rowsPerPageProp !== 'number') {
      setPageSize(DEFAULT_COMPANIES_PAGE_SIZE);
      saveCompaniesPageSize(DEFAULT_COMPANIES_PAGE_SIZE);
    }
  }, [rowsPerPageProp, setPage, setSearch]);

  const onHideColumn = useCallback((id: CompaniesTableColumnId) => {
    setHiddenColumns((prev) => {
      const next = { ...prev, [id]: true };
      saveCompaniesHiddenColumns(next);
      return next;
    });
  }, []);

  const onRegistersPerPageChange = useCallback(
    (size: number) => {
      if (!isAllowedCompaniesPageSize(size)) return;
      setPageSize(size);
      saveCompaniesPageSize(size);
      setPage(1);
    },
    [setPage],
  );

  const setHiddenColumnsFromPicker = useCallback(
    (next: Record<CompaniesTableColumnId, boolean>) => {
      setHiddenColumns(next);
      saveCompaniesHiddenColumns(next);
    },
    [],
  );

  const renderCell = (col: ColumnDef, row: ICompany) => {
    switch (col.id) {
      case 'name':
        return <TextIconRow clickable text={row.name} />;
      case 'fantasy':
        return <TextIconRow clickable text={row.fantasy} />;
      case 'group':
        return <TextIconRow clickable text={row?.group?.name || '-- '} />;
      case 'cnpj':
        return <TextIconRow clickable text={cnpjMask.mask(row.cnpj)} />;
      case 'edit':
        return isSelect ? null : <CompanyActionsRow company={row} />;
      case 'status':
        if (userManagementPresentation)
          return (
            <SText fontSize={13} color="text.secondary" textAlign="center">
              {statusOptionsConstant[row.status]?.name || '—'}
            </SText>
          );
        return (
          <StatusSelect
            large
            sx={{ maxWidth: '120px', borderRadius: '999px', boxShadow: 'none' }}
            selected={row.status}
            disabled
            statusOptions={[]}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      {!isSelect && !hideTitle && (
        <STableTitle icon={BusinessTwoToneIcon}>Empresas</STableTitle>
      )}
      <Box>
        <STableSearch
          glass
          key={searchInputKey}
          autoFocus={false}
          commandActions={userManagementPresentation || !isSelect}
          boxProps={{ sx: editorCommandSearchBoxSx }}
          placeholder="Pesquisar empresas"
          inputProps={{ 'aria-label': 'Pesquisar empresas' }}
          sx={editorCommandSearchSx}
          filterProps={{
            filters: companyFilterList,
            ...filterProps,
            polished: true,
          }}
          {...(!isSelect && {
            commandActions: true,
            pinToolbarWithFilter: true,
            onAddClick: () => onStackOpenModal(ModalEnum.COMPANY_EDIT),
            toolbarBeforeFilter: (
              <STableColumnsButton<CompaniesTableColumnId>
                showLabel
                columns={columnPickerItems}
                hiddenColumns={
                  hiddenColumns as Record<CompaniesTableColumnId, boolean>
                }
                setHiddenColumns={setHiddenColumnsFromPicker}
                tableButtonProps={{ command: true }}
              />
            ),
          })}
          onChange={(e) => handleSearchChange(e.target.value)}
          toolbarSx={{ flexWrap: 'wrap', gap: 4 }}
        >
          {!isSelect && isMaster && (
            <Box sx={{ ml: 'auto' }}>
              <SSwitch
                label="Incluir inativas"
                color="text.primary"
                value={includeInactive}
                onChange={(e) => {
                  setIncludeInactive(e.target.checked);
                  setPage(1);
                }}
                formControlProps={{ sx: { m: 0, whiteSpace: 'nowrap' } }}
                switchProps={{
                  sx: {
                    mr: 2,
                    '&& .MuiSwitch-switchBase': { color: 'text.primary' },
                    '&& .MuiSwitch-track': {
                      border: '1px solid',
                      borderColor: 'text.primary',
                      backgroundColor: 'transparent',
                    },
                    '&& .MuiSwitch-switchBase.Mui-checked': {
                      color: 'background.paper',
                    },
                    '&& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      borderColor: 'text.primary',
                      backgroundColor: 'text.primary',
                    },
                  },
                }}
              />
            </Box>
          )}
        </STableSearch>
      </Box>
      <FilterTagList filterProps={filterProps} />
      <STable
        loading={isLoading}
        rowsNumber={pageSize}
        columns={gridTemplate}
        sx={
          stickyHeader
            ? {
                // Use the dashboard scroll container for both axes so sticky follows
                // its vertical scroll, including when columns overflow on mobile.
                overflow: 'visible',
                minWidth: `${
                  visibleColumns.reduce(
                    (width, col) => width + col.minWidth,
                    0,
                  ) +
                  (selectedData ? 25 : 0) +
                  Math.max(0, visibleColumns.length - 1) * 10 +
                  24
                }px`,
              }
            : undefined
        }
      >
        <STableHeader
          sx={{
            ...outlinedTableHeaderSx,
            ...(stickyHeader && {
              position: 'sticky',
              top: 0,
              zIndex: 2,
              backgroundColor: 'background.default',
            }),
          }}
        >
          {selectedData && <STableHRow />}
          {visibleColumns.map((col) =>
            col.id === 'edit' ? (
              <STableHRow key={col.id} justifyContent={col.justifyContent}>
                {col.label}
              </STableHRow>
            ) : (
              <TableSortColumnHeader<CompaniesListSortBy>
                key={col.id}
                label={col.label}
                sortField={col.sortField}
                activeSort={sort}
                justifyContent={col.justifyContent}
                onSort={onSort}
                onHideColumn={() => onHideColumn(col.id)}
                onClearTable={onClearTablePreferences}
              />
            ),
          )}
        </STableHeader>
        <STableBody<(typeof companies)[0]>
          key={pageSize}
          hideLoadMore
          rowsInitialNumber={pageSize}
          rowsData={companies}
          renderRow={(row) => {
            return (
              <STableRow
                clickable
                sx={
                  userManagementPresentation
                    ? outlinedTableRowSx
                    : {
                        borderRadius: 0,
                        border: 'none',
                        borderBottom: '1px solid',
                        backgroundColor: 'transparent',
                        '& .table-row-checkbox': {
                          backgroundColor: 'transparent',
                        },
                        transition: 'background-color 150ms ease',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                          '& .table-row-checkbox': {
                            backgroundColor: 'transparent',
                          },
                        },
                        borderColor:
                          row.status === StatusEnum.INACTIVE
                            ? 'error.dark'
                            : 'divider',
                        boxShadow: 'none',
                        minHeight: 48,
                        px: 5,
                      }
                }
                onClick={() => onSelectRow(row)}
                key={row.id}
                status={
                  row.status == StatusEnum.INACTIVE ? 'inactive' : undefined
                }
              >
                {selectedData && (
                  <SCheckBox
                    icon={<RadioButtonUncheckedIcon />}
                    checkedIcon={<CheckCircleIcon />}
                    inputProps={{
                      'aria-label': `Selecionar empresa ${row.name}`,
                    }}
                    label=""
                    checked={
                      !!selectedData.find((company) => company.id === row.id)
                    }
                  />
                )}
                {visibleColumns.map((col) => (
                  <Fragment key={col.id}>{renderCell(col, row)}</Fragment>
                ))}
              </STableRow>
            );
          }}
        />
      </STable>
      <STablePagination
        sx={
          isSelect
            ? {
                '& > div:last-child > *': {
                  borderRadius: '999px',
                  minWidth: 28,
                  height: 28,
                  maxHeight: 28,
                },
              }
            : undefined
        }
        mt={2}
        registersPerPage={pageSize}
        totalCountOfRegisters={isLoading ? undefined : count}
        currentPage={page}
        onPageChange={setPage}
        {...(typeof rowsPerPageProp !== 'number' && {
          pageSizeOptions: [...COMPANIES_TABLE_PAGE_SIZES],
          onRegistersPerPageChange,
        })}
      />
      <ModalUploadFile
        loading={uploadMutation.isLoading}
        onConfirm={async (files: File[], path: string) =>
          await uploadMutation
            .mutateAsync({
              file: files[0],
              path: path,
            })
            .catch(() => {})
        }
        maxFiles={1}
        accept={
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        }
      />
    </>
  );
};
