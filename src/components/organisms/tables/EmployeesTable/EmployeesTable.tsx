import { FC, useCallback, useMemo, useState } from 'react';

import { Box, BoxProps, useTheme } from '@mui/material';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import { SButton } from 'components/atoms/SButton';
import SFlex from 'components/atoms/SFlex';
import {
  STable,
  STableBody,
  STableHeader,
  STableHRow,
  STableRow,
} from 'components/atoms/STable';
import { TextCompanyRow } from 'components/atoms/STable/components/Rows/TextCompanyRow';
import { TextEmployeeRow } from 'components/atoms/STable/components/Rows/TextEmployeeRow';
import TextIconRow from 'components/atoms/STable/components/Rows/TextIconRow';
import { employeeFilterList } from 'components/atoms/STable/components/STableFilter/constants/lists/employeeFilterList';
import { FilterTagList } from 'components/atoms/STable/components/STableFilter/FilterTag/FilterTagList';
import { useFilterTable } from 'components/atoms/STable/components/STableFilter/hooks/useFilterTable';
import STablePagination from 'components/atoms/STable/components/STablePagination';
import STableSearch from 'components/atoms/STable/components/STableSearch';
import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import SText from 'components/atoms/SText';
import { ModalAddExcelEmployees } from 'components/organisms/modals/ModalAddExcelEmployees';
import { initialEditEmployeeState } from 'components/organisms/modals/ModalEditEmployee/hooks/useEditEmployee';
import { StackModalEditEmployee } from 'components/organisms/modals/ModalEditEmployee/ModalEditEmployee';
import { ModalSelectHierarchy } from 'components/organisms/modals/ModalSelectHierarchy';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import { useRouter } from 'next/router';
import { StatusEnum } from 'project/enum/status.enum';

import { statusOptionsConstantEmployee } from 'core/constants/maps/status-options.constant';
import { ApiRoutesEnum } from 'core/enums/api-routes.enums';
import { ModalEnum } from 'core/enums/modal.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { RoutesEnum } from 'core/enums/routes.enums';
import { useImportExport } from 'core/hooks/useImportExport';
import { useModal } from 'core/hooks/useModal';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import {
  TableCheckSelect,
  TableCheckSelectAll,
  useTableSelect,
} from 'core/hooks/useTableSelect';
import { useThrottle } from 'core/hooks/useThrottle';
import { IEmployee } from 'core/interfaces/api/IEmployee';
import { useMutDownloadFile } from 'core/services/hooks/mutations/general/useMutDownloadFile';
import { GetCompanyStructureResponse } from 'core/services/hooks/mutations/general/useMutUploadFile/types';
import { useMutBulkUpdateEmployeeShift } from 'core/services/hooks/mutations/manager/useMutBulkUpdateEmployeeShift';
import { ReportTypeEnum } from 'core/services/hooks/mutations/reports/useMutReport/types';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import {
  IQueryEmployee,
  useQueryEmployees,
} from 'core/services/hooks/queries/useQueryEmployees';
import { queryClient } from 'core/services/queryClient';
import { cpfMask } from 'core/utils/masks/cpf.mask';

import { getEmployeeRowExamData } from '../HistoryExpiredExamCompanyTable/HistoryExpiredExamCompanyTable';
import { BulkDefineEmployeeShiftModal } from './BulkDefineEmployeeShiftModal';
import { EmployeesTableSortHeader } from './components/EmployeesTableSortHeader';
import {
  DEFAULT_EMPLOYEES_PAGE_SIZE,
  EMPLOYEES_TABLE_PAGE_SIZES,
  isAllowedEmployeesPageSize,
  loadEmployeesPageSize,
  loadEmployeesSort,
  loadHiddenEmployeeColumns,
  saveEmployeesPageSize,
  saveEmployeesSort,
  saveHiddenEmployeeColumns,
  StoredEmployeeSort,
} from './employeeTable.storage';
import {
  EmployeeListSortBy,
  EmployeeTableColumnId,
} from './employeeTable.types';
import { EmployeeEstablishmentsCell } from './components/EmployeeEstablishmentsCell';
import { SDropIconEmployee } from './components/SDropIconEmployee/SDropIconEmployee';
import { PermissionCompanyEnum } from 'project/enum/permissionsCompany';
import {
  brandIdentityOutlinedHoverDarkSx,
  brandIdentityOutlinedHoverLightSx,
  BRAND_IDENTITY_TABLE_CONFIG_PILL,
} from 'configs/theme/brand-identity-fill';

type ColumnDef = {
  id: EmployeeTableColumnId;
  column: string;
  label: string;
  sortField?: EmployeeListSortBy;
  justifyContent?: BoxProps['justifyContent'];
};

export const EmployeesTable: FC<
  { children?: any } & BoxProps & {
      /** When set, locks page size (no selector). When omitted, uses persisted 15/25/50/100. */
      rowsPerPage?: number;
      hideModal?: boolean;
      query?: IQueryEmployee;
    }
> = ({ rowsPerPage: rowsPerPageProp, hideModal, query, ...props }) => {
  const isDark = useTheme().palette.mode === 'dark';
  const outlinedHoverSx = isDark
    ? brandIdentityOutlinedHoverDarkSx
    : brandIdentityOutlinedHoverLightSx;
  const tableConfigControlSx = {
    ...BRAND_IDENTITY_TABLE_CONFIG_PILL,
    ...outlinedHoverSx,
  };
  const { handleSearchChange, search, page, setPage } = useTableSearchAsync();
  const { data: company, isLoading: loadCompany } = useQueryCompany();
  const filterProps = useFilterTable(undefined, {
    setPage,
  });
  const downloadMutation = useMutDownloadFile();

  const [sort, setSort] = useState<StoredEmployeeSort | null>(() =>
    loadEmployeesSort(),
  );
  const [hiddenColumns, setHiddenColumns] = useState<
    Partial<Record<EmployeeTableColumnId, boolean>>
  >(
    () =>
      loadHiddenEmployeeColumns() as Partial<
        Record<EmployeeTableColumnId, boolean>
      >,
  );

  const [pageSize, setPageSize] = useState(() =>
    typeof rowsPerPageProp === 'number'
      ? rowsPerPageProp
      : loadEmployeesPageSize(),
  );

  const queryWithSort = useMemo(
    () => ({
      search,
      expiredExam: true,
      ...query,
      ...filterProps.filtersQuery,
      ...(sort && {
        listSortBy: sort.field,
        listSortOrder: sort.order,
      }),
    }),
    [search, query, filterProps.filtersQuery, sort],
  );

  const {
    data: employees,
    isLoading: loadEmployees,
    count,
    isFetching,
    isRefetching,
    refetch,
  } = useQueryEmployees(page, queryWithSort, pageSize);

  const {
    selectedData: selectedIds,
    onToggleSelected,
    onToggleAll,
    onIsSelected,
    setSelectedData: setSelectedIds,
  } = useTableSelect();
  const pageIds = useMemo(() => employees.map((row) => row.id), [employees]);
  const isAllPageSelected =
    pageIds.length > 0 && pageIds.every((id) => onIsSelected(id));
  const [bulkShiftOpen, setBulkShiftOpen] = useState(false);
  const bulkShiftMutation = useMutBulkUpdateEmployeeShift();

  const { onStackOpenModal } = useModal();
  const { push } = useRouter();
  const { handleUploadTable } = useImportExport();

  const handleEditStatus = (status: StatusEnum) => {
    // TODO edit checklist status
  };

  const handleGoToHierarchy = (companyId: string) => {
    push(RoutesEnum.HIERARCHY.replace(/:companyId/g, companyId));
  };

  const onAddEmployee = () => {
    onStackOpenModal(ModalEnum.EMPLOYEES_ADD, {
      companyId: company.id,
      company,
    });
  };

  const onExportClick = () => {
    handleUploadTable({
      companyId: company.id,
      pathApi: ApiRoutesEnum.UPLOAD_COMPANY_STRUCTURE.replace(
        ':companyId',
        company.id,
      ),
      onUpload: () => {
        queryClient.invalidateQueries([QueryEnum.COMPANY, company.id]);
        queryClient.invalidateQueries([QueryEnum.EMPLOYEES]);
      },
      type: ReportTypeEnum.MODEL_EMPLOYEE,
      payload: {
        createEmployee: true,
        createHierarchy: true,
        createHomo: true,
        createHierOnHomo: true,
      } as GetCompanyStructureResponse,
    });
  };

  const onImportClick = () => {
    downloadMutation.mutate(
      ApiRoutesEnum.DOWNLOAD_EMPLOYEES + `/${company.id}`,
    );
  };

  const onEditEmployee = (employee: IEmployee) => {
    onStackOpenModal(ModalEnum.EMPLOYEES_ADD, {
      id: employee.id,
      companyId: employee.companyId,
      cpf: cpfMask.mask(employee.cpf),
      name: employee.name.split(' - ')[0],
      status: employee.status,
      birthday: employee.birthday,
      isComorbidity: employee.isComorbidity,
      phone: employee.phone,
      email: employee.email,
      sex: employee.sex,
      socialName: employee.socialName,
      shiftId: employee.shiftId,
      esocialCode: employee.esocialCode,
      nickname: employee.nickname,
      hierarchyId: employee.hierarchyId,
      hierarchy: {
        id: employee.hierarchyId,
        name: employee?.hierarchy?.name,
      } as any,
    } as typeof initialEditEmployeeState);
  };

  const isSchedule = company.permissions?.includes(
    PermissionCompanyEnum.schedule,
  );

  const allColumnDefs: ColumnDef[] = useMemo(() => {
    const list: ColumnDef[] = [
      {
        id: 'employee',
        column: 'minmax(200px, 3.5fr)',
        label: 'Funcionário',
        sortField: 'NAME',
      },
    ];
    if (query?.all) {
      list.push({
        id: 'company',
        column: '150px',
        label: 'Empresa',
      });
    }
    list.push({
      id: 'setor',
      column: 'minmax(140px, 1.25fr)',
      label: 'Setor',
    });
    list.push({
      id: 'cargo',
      column: 'minmax(200px, 1.75fr)',
      label: 'Cargo',
      sortField: 'HIERARCHY',
    });
    list.push({
      id: 'turno',
      column: 'minmax(120px, 1fr)',
      label: 'Turno',
      sortField: 'SHIFT',
    });
    list.push({
      id: 'establishments',
      column: 'minmax(180px, 1.75fr)',
      label: 'Estab.',
    });
    if (isSchedule) {
      list.push(
        {
          id: 'validity',
          column: '180px',
          label: 'Válidade',
          sortField: 'EXPIRED_DATE_EXAM',
        },
        {
          id: 'lastExam',
          column: '110px',
          label: 'Ultimo Exame',
          sortField: 'LAST_EXAM',
        },
      );
    }
    list.push(
      {
        id: 'status',
        column: '100px',
        label: 'Status',
        sortField: 'STATUS',
        justifyContent: 'center',
      },
      {
        id: 'edit',
        column: '80px',
        label: 'Editar',
        justifyContent: 'center',
      },
    );
    return list;
  }, [query?.all, isSchedule]);

  const columnPickerItems = useMemo(
    () =>
      allColumnDefs
        .filter((c) => c.id !== 'edit')
        .map((c) => ({ label: c.label, value: c.id })),
    [allColumnDefs],
  );

  const setHiddenColumnsFromPicker = useCallback(
    (next: Record<EmployeeTableColumnId, boolean>) => {
      setHiddenColumns(next);
      saveHiddenEmployeeColumns(next);
    },
    [],
  );

  const visibleColumns = useMemo(
    () => allColumnDefs.filter((c) => !hiddenColumns[c.id]),
    [allColumnDefs, hiddenColumns],
  );

  const gridTemplate = useMemo(
    () => `40px ${visibleColumns.map((c) => c.column).join(' ')}`,
    [visibleColumns],
  );

  const onClearSelection = () => setSelectedIds([]);

  const onConfirmBulkShift = async (shiftId: number | null) => {
    if (!selectedIds.length) return;
    await bulkShiftMutation.mutateAsync({
      ids: selectedIds,
      shiftId,
      companyId: company.id,
    });
    setBulkShiftOpen(false);
    onClearSelection();
  };

  const onSort = useCallback(
    (field: EmployeeListSortBy, order: 'asc' | 'desc') => {
      const next = { field, order };
      setSort(next);
      saveEmployeesSort(next);
      setPage(1);
    },
    [setPage],
  );

  const onClearTablePreferences = useCallback(() => {
    setSort(null);
    saveEmployeesSort(null);
    setHiddenColumns({});
    saveHiddenEmployeeColumns({});
    filterProps.clearFilter();
    setPage(1);
    if (typeof rowsPerPageProp !== 'number') {
      setPageSize(DEFAULT_EMPLOYEES_PAGE_SIZE);
      saveEmployeesPageSize(DEFAULT_EMPLOYEES_PAGE_SIZE);
    }
  }, [filterProps, setPage, rowsPerPageProp]);

  const onHideColumn = useCallback((id: EmployeeTableColumnId) => {
    setHiddenColumns((prev) => {
      const next = { ...prev, [id]: true };
      saveHiddenEmployeeColumns(next);
      return next;
    });
  }, []);

  const onRegistersPerPageChange = useCallback(
    (size: number) => {
      if (!isAllowedEmployeesPageSize(size)) return;
      setPageSize(size);
      saveEmployeesPageSize(size);
      setPage(1);
    },
    [setPage],
  );

  const onRefetchThrottle = useThrottle(() => {
    refetch();
    queryClient.invalidateQueries([QueryEnum.EMPLOYEES]);
  }, 1000);

  const renderCell = (
    col: ColumnDef,
    row: IEmployee,
    examRow: ReturnType<typeof getEmployeeRowExamData>,
  ) => {
    const {
      status,
      validity,
      lastExam,
      employee,
      isScheduled,
      isExpired,
      canScheduleWith45Days,
      exam,
    } = examRow;

    switch (col.id) {
      case 'employee':
        return <TextEmployeeRow key="employee" employee={employee} sx={{
          '&&&& .table-row-text:first-of-type': { color: 'text.primary', fontWeight: 400 },
        }} />;
      case 'company':
        return <TextCompanyRow key="company" company={employee.company} />;
      case 'setor':
        return (
          <TextIconRow
            key="setor"
            text={employee.sectorHierarchy?.name || '—'}
            fontSize={12}
            mr={3}
          />
        );
      case 'cargo':
        return (
          <TextIconRow
            key="cargo"
            text={employee.hierarchy?.name}
            fontSize={12}
            mr={3}
          />
        );
      case 'turno':
        return (
          <TextIconRow
            key="turno"
            text={employee.shift?.name || 'Sem turno'}
            fontSize={12}
            color={employee.shift?.name ? undefined : 'text.secondary'}
            mr={3}
          />
        );
      case 'establishments':
        return (
          <EmployeeEstablishmentsCell
            key="establishments"
            employee={employee}
          />
        );
      case 'validity':
        return isSchedule ? (
          <SFlex key="validity" align="center">
            <Box
              sx={{
                minWidth: '7px',
                minHeight: '7px',
                maxWidth: '7px',
                maxHeight: '7px',
                borderRadius: 1,
                backgroundColor: status.color,
              }}
            />
            <TextIconRow
              lineNumber={1}
              fontSize={11}
              color="text.light"
              sx={{ textDecoration: 'underline' }}
              justifyContent="center"
              text={validity}
            />
          </SFlex>
        ) : null;
      case 'lastExam':
        return isSchedule ? (
          <TextIconRow key="lastExam" text={lastExam} />
        ) : null;
      case 'status':
        return (
          <StatusSelect
            key="status"
            large={false}
            sx={{ maxWidth: '130px', borderRadius: '999px', boxShadow: 'none' }}
            iconProps={{ sx: { fontSize: 10 } }}
            textProps={{ fontSize: 10 }}
            selected={row.statusStep || row.status}
            options={statusOptionsConstantEmployee}
            statusOptions={[]}
            handleSelectMenu={(option) => handleEditStatus(option.value)}
          />
        );
      case 'edit':
        return (
          <SFlex key="edit" center>
            <SDropIconEmployee
              employee={row}
              company={company}
              loading={loadEmployees || loadCompany}
              isScheduled={isScheduled}
              isExpired={isExpired}
              onEditEmployee={onEditEmployee}
              canSchedule={canScheduleWith45Days}
              exam={exam}
            />
          </SFlex>
        );
      default:
        return null;
    }
  };

  return (
    <Box {...props}>
      <RiskEditorSection title="Funcionários">
      <Box
        sx={{
          '&&&& button': {
            borderRadius: '999px',
            minHeight: 32,
            borderColor: 'divider',
            backgroundColor: 'background.paper',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
          },
        }}
      >
        <STableSearch
          autoFocus={false}
          boxProps={{ sx: { width: { xs: 200, md: 340 }, flexShrink: 0 } }}
          inputProps={{ style: { height: '13px', fontSize: '14px' } }}
          sx={{
            '&&&& .MuiOutlinedInput-root': {
              borderRadius: '999px',
              boxShadow: 'none',
              backgroundColor: 'background.paper',
            },
            '&&&& .MuiOutlinedInput-notchedOutline': {
              borderWidth: '1px',
              borderColor: 'divider',
              borderRadius: '999px',
            },
            '&&&& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, &&&& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline':
              {
                borderWidth: '1px',
                borderColor: 'primary.main',
              },
          }}
          onAddClick={onAddEmployee}
          onExportClick={onExportClick}
          onImportClick={onImportClick}
          onChange={(e) => handleSearchChange(e.target.value)}
          loadingReload={loadEmployees || isFetching || isRefetching}
          onReloadClick={onRefetchThrottle}
          identitySquareActions
          pinToolbarWithFilter
          filterButtonSx={tableConfigControlSx}
          toolbarBeforeFilter={
            <STableColumnsButton<EmployeeTableColumnId>
              showLabel
              columns={columnPickerItems}
              hiddenColumns={
                hiddenColumns as Record<EmployeeTableColumnId, boolean>
              }
              setHiddenColumns={setHiddenColumnsFromPicker}
              tableButtonProps={{
                variant: 'outlined',
                color: 'paper',
                schema: {
                  backgroundColor: 'transparent',
                  borderColor: 'grey.600',
                  color: 'text.primary',
                  iconColor: 'grey.600',
                },
                textProps: { color: 'text.primary' },
                buttonProps: { sx: tableConfigControlSx },
              }}
            />
          }
          filterProps={{ filters: employeeFilterList, ...filterProps }}
        />
      </Box>
      <FilterTagList filterProps={filterProps} />
      </RiskEditorSection>
      {selectedIds.length > 0 ? (
        <SFlex
          align="center"
          gap={8}
          mt={2}
          mb={1}
          sx={{
            backgroundColor: 'grey.100',
            borderRadius: 1,
            px: 6,
            py: 3,
            flexWrap: 'wrap',
          }}
        >
          <SText fontSize={14} fontWeight={600}>
            {`${selectedIds.length} selecionado(s)`}
          </SText>
          <SButton
            xsmall
            variant="contained"
            onClick={() => setBulkShiftOpen(true)}
            sx={{ width: 'auto' }}
          >
            Definir turno
          </SButton>
          <SButton
            xsmall
            variant="text"
            onClick={onClearSelection}
            sx={{ width: 'auto' }}
          >
            Limpar seleção
          </SButton>
          <SText fontSize={12} color="text.secondary">
            “Selecionar todos” atua somente na página atual.
          </SText>
        </SFlex>
      ) : (
        <SText fontSize={12} color="text.secondary" mt={1} mb={1}>
          Use os checkboxes para selecionar funcionários. “Selecionar todos”
          atua somente na página atual.
        </SText>
      )}
      <STable
        loading={loadEmployees || loadCompany}
        rowsNumber={pageSize}
        columns={gridTemplate}
      >
        <STableHeader
          sx={{
            mt: 8, mb: 4, pb: 2,
            borderBottom: '2px solid', borderColor: 'text.primary',
            '&& > div, && .MuiTypography-root, && button, && .table-row-text': {
              color: 'text.primary', fontWeight: 700,
            },
          }}
        >
          <STableHRow>
            <TableCheckSelectAll
              round
              isSelected={isAllPageSelected}
              onToggleAll={() => onToggleAll(pageIds)}
            />
          </STableHRow>
          {visibleColumns.map((col) =>
            col.id === 'edit' ? (
              <STableHRow key={col.id} justifyContent={col.justifyContent}>
                {col.label}
              </STableHRow>
            ) : (
              <EmployeesTableSortHeader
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
        <STableBody<(typeof employees)[0]>
          key={pageSize}
          rowsData={employees}
          hideLoadMore
          rowsInitialNumber={pageSize}
          renderRow={(row) => {
            const examRow = getEmployeeRowExamData(row);
            return (
              <STableRow
                onClick={() => onEditEmployee(row)}
                clickable
                sx={{
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: 'none',
                  minHeight: 48,
                  px: 5,
                  '&& .table-row-text, && .MuiTypography-root': { color: 'text.secondary' },
                  backgroundColor: 'transparent',
                  '& .table-row-checkbox': { backgroundColor: 'transparent' },
                  transition: 'border-color 150ms ease',
                  '&:hover': {
                    backgroundColor: 'transparent',
                    borderColor: 'primary.border',
                    '& .table-row-checkbox': { backgroundColor: 'transparent' },
                  },
                }}
                key={row.id}
              >
                <Box onClick={(e) => e.stopPropagation()}>
                  <TableCheckSelect
                    round
                    isSelected={onIsSelected(row.id)}
                    onToggleSelected={() => onToggleSelected(row.id)}
                  />
                </Box>
                {visibleColumns.map((col) => renderCell(col, row, examRow))}
              </STableRow>
            );
          }}
        />
      </STable>{' '}
      <STablePagination
        mt={2}
        registersPerPage={pageSize}
        totalCountOfRegisters={loadEmployees ? undefined : count}
        currentPage={page}
        onPageChange={setPage}
        {...(typeof rowsPerPageProp !== 'number' && {
          pageSizeOptions: EMPLOYEES_TABLE_PAGE_SIZES,
          onRegistersPerPageChange,
        })}
      />
      <BulkDefineEmployeeShiftModal
        open={bulkShiftOpen}
        count={selectedIds.length}
        isSaving={bulkShiftMutation.isLoading}
        onClose={() => setBulkShiftOpen(false)}
        onConfirm={onConfirmBulkShift}
      />
      {!hideModal && (
        <>
          <StackModalEditEmployee />
          <ModalAddExcelEmployees />
          <ModalSelectHierarchy />
        </>
      )}
    </Box>
  );
};
