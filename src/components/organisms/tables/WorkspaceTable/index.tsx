import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';

import { Box, BoxProps, useTheme } from '@mui/material';
import FolderCopyOutlinedIcon from '@mui/icons-material/FolderCopyOutlined';
import {
  brandIdentityGlyphDarkSx,
  tableUtilityPillButtonProps,
} from 'configs/theme/brand-identity-fill';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import AddIcon from '@mui/icons-material/Add';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  STable,
  STableBody,
  STableHeader,
  STableHRow,
  STableRow,
} from 'components/atoms/STable';
import IconButtonRow from 'components/atoms/STable/components/Rows/IconButtonRow';
import TextIconRow from 'components/atoms/STable/components/Rows/TextIconRow';
import { STablePagination } from '@v2/components/organisms/STable/addons/addons-table/STablePagination/STablePagination';
import STableSearch from 'components/atoms/STable/components/STableSearch';
import STableTitle from 'components/atoms/STable/components/STableTitle';
import { ModalAddWorkspace } from 'components/organisms/modals/ModalAddWorkspace';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import { TableSortColumnHeader } from 'components/organisms/tables/common/TableSortColumnHeader';
import { StatusEnum } from 'project/enum/status.enum';

import EditIcon from 'assets/icons/SEditIcon';
import SWorkspaceIcon from 'assets/icons/SWorkspaceIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { usePushRoute } from 'core/hooks/actions-push/usePushRoute';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import { IWorkspace } from 'core/interfaces/api/ICompany';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { StructuralArchivedButton } from '@v2/features/sst-operational/StructuralArchivedButton';

import { buildWorkspaceEditModalData } from './build-workspace-edit-modal-data';

import {
  DEFAULT_WORKSPACE_COMPANY_PAGE_SIZE,
  isAllowedWorkspaceCompanyPageSize,
  loadWorkspaceCompanyHiddenColumns,
  loadWorkspaceCompanyPageSize,
  loadWorkspaceCompanySort,
  saveWorkspaceCompanyHiddenColumns,
  saveWorkspaceCompanyPageSize,
  saveWorkspaceCompanySort,
  StoredWorkspaceCompanySort,
  WORKSPACE_COMPANY_TABLE_PAGE_SIZES,
} from './workspaceCompanyTable.storage';
import {
  WorkspaceCompanyColumnId,
  WorkspaceCompanySortBy,
} from './workspaceCompanyTable.types';

type ColumnDef = {
  id: WorkspaceCompanyColumnId;
  column: string;
  minWidth: number;
  label: string;
  sortField?: WorkspaceCompanySortBy;
  justifyContent?: BoxProps['justifyContent'];
};

function compareWorkspaces(
  a: IWorkspace,
  b: IWorkspace,
  field: WorkspaceCompanySortBy,
  order: 'asc' | 'desc',
): number {
  const dir = order === 'asc' ? 1 : -1;
  const va = (v: unknown) => String(v ?? '');
  switch (field) {
    case 'NAME':
      return (
        dir *
        va(a.name).localeCompare(va(b.name), 'pt-BR', { sensitivity: 'base' })
      );
    case 'DESCRIPTION':
      return (
        dir *
        va(a.description).localeCompare(va(b.description), 'pt-BR', {
          sensitivity: 'base',
        })
      );
    case 'ABBREVIATION':
      return (
        dir *
        va(a.abbreviation).localeCompare(va(b.abbreviation), 'pt-BR', {
          sensitivity: 'base',
        })
      );
    case 'STATUS':
      return (
        dir *
        va(a.status).localeCompare(va(b.status), 'pt-BR', {
          sensitivity: 'base',
        })
      );
    default:
      return 0;
  }
}

export const WorkspaceTable: FC<
  { children?: any } & BoxProps & {
      hideModal?: boolean;
      stickyHeader?: boolean;
      /** When set, locks page size (no selector). */
      rowsPerPage?: number;
    }
> = ({ hideModal, stickyHeader = false, rowsPerPage: rowsPerPageProp }) => {
  const isDark = useTheme().palette.mode === 'dark';
  const { data, isLoading } = useQueryCompany();
  const { onOpenModal } = useModal();
  const { handleAddWorkspace } = usePushRoute();
  const { handleSearchChange, search, setSearch, page, setPage } =
    useTableSearchAsync();

  const [searchInputKey, setSearchInputKey] = useState(0);

  const [sort, setSort] = useState<StoredWorkspaceCompanySort | null>(() =>
    loadWorkspaceCompanySort(),
  );
  const [hiddenColumns, setHiddenColumns] = useState<
    Partial<Record<WorkspaceCompanyColumnId, boolean>>
  >(() => loadWorkspaceCompanyHiddenColumns());

  const [pageSize, setPageSize] = useState(() =>
    typeof rowsPerPageProp === 'number'
      ? rowsPerPageProp
      : loadWorkspaceCompanyPageSize(),
  );

  const handleEditStatus = (status: StatusEnum) => {
    // TODO edit checklist status
  };

  const handleEdit = (row: IWorkspace) => {
    onOpenModal(ModalEnum.WORKSPACE_ADD, buildWorkspaceEditModalData(row));
  };

  const allColumnDefs: ColumnDef[] = useMemo(
    () => [
      {
        id: 'name',
        column: 'minmax(200px, 5fr)',
        minWidth: 200,
        label: 'Nome',
        sortField: 'NAME',
      },
      {
        id: 'description',
        column: 'minmax(150px, 1fr)',
        minWidth: 150,
        label: 'Descrição',
        sortField: 'DESCRIPTION',
      },
      {
        id: 'abbreviation',
        column: 'minmax(100px, 150px)',
        minWidth: 150,
        label: 'Sigla',
        sortField: 'ABBREVIATION',
      },
      {
        id: 'status',
        column: '80px',
        minWidth: 80,
        label: 'Status',
        sortField: 'STATUS',
        justifyContent: 'center',
      },
      {
        id: 'edit',
        column: '80px',
        minWidth: 80,
        label: 'Editar',
        justifyContent: 'center',
      },
    ],
    [],
  );

  const visibleColumns = useMemo(
    () => allColumnDefs.filter((c) => !hiddenColumns[c.id]),
    [allColumnDefs, hiddenColumns],
  );

  const columnPickerItems = useMemo(
    () =>
      allColumnDefs
        .filter((c) => c.id !== 'edit')
        .map((c) => ({ label: c.label, value: c.id })),
    [allColumnDefs],
  );

  const filteredWorkspaces = useMemo(() => {
    const list = [...(data?.workspace || [])];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter((w) => (w.name || '').toLowerCase().includes(q));
  }, [data?.workspace, search]);

  const defaultSort: StoredWorkspaceCompanySort = {
    field: 'NAME',
    order: 'asc',
  };
  const sortForData = sort ?? defaultSort;
  const sortForHeader = sort ?? defaultSort;

  const sortedWorkspaces = useMemo(() => {
    return [...filteredWorkspaces].sort((a, b) =>
      compareWorkspaces(a, b, sortForData.field, sortForData.order),
    );
  }, [filteredWorkspaces, sortForData.field, sortForData.order]);

  const totalCount = sortedWorkspaces.length;

  useEffect(() => {
    const lastPage = Math.max(1, Math.ceil(totalCount / pageSize) || 1);
    if (page > lastPage) setPage(lastPage);
  }, [totalCount, pageSize, page, setPage]);

  const pagedWorkspaces = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedWorkspaces.slice(start, start + pageSize);
  }, [sortedWorkspaces, page, pageSize]);

  const onSort = useCallback(
    (field: WorkspaceCompanySortBy, order: 'asc' | 'desc') => {
      const next = { field, order };
      setSort(next);
      saveWorkspaceCompanySort(next);
      setPage(1);
    },
    [setPage],
  );

  const onClearTablePreferences = useCallback(() => {
    setSort(null);
    saveWorkspaceCompanySort(null);
    setHiddenColumns({});
    saveWorkspaceCompanyHiddenColumns({});
    setSearch('');
    setSearchInputKey((k) => k + 1);
    setPage(1);
    if (typeof rowsPerPageProp !== 'number') {
      setPageSize(DEFAULT_WORKSPACE_COMPANY_PAGE_SIZE);
      saveWorkspaceCompanyPageSize(DEFAULT_WORKSPACE_COMPANY_PAGE_SIZE);
    }
  }, [rowsPerPageProp, setPage, setSearch]);

  const onHideColumn = useCallback((id: WorkspaceCompanyColumnId) => {
    setHiddenColumns((prev) => {
      const next = { ...prev, [id]: true };
      saveWorkspaceCompanyHiddenColumns(next);
      return next;
    });
  }, []);

  const onRegistersPerPageChange = useCallback(
    (size: number) => {
      if (!isAllowedWorkspaceCompanyPageSize(size)) return;
      setPageSize(size);
      saveWorkspaceCompanyPageSize(size);
      setPage(1);
    },
    [setPage],
  );

  const setHiddenColumnsFromPicker = useCallback(
    (next: Record<WorkspaceCompanyColumnId, boolean>) => {
      setHiddenColumns(next);
      saveWorkspaceCompanyHiddenColumns(next);
    },
    [],
  );

  const renderCell = (col: ColumnDef, row: IWorkspace) => {
    switch (col.id) {
      case 'name':
        return <TextIconRow key="name" text={row.name} />;
      case 'description':
        return <TextIconRow key="desc" text={row.description || ' -- '} />;
      case 'abbreviation':
        return <TextIconRow key="abbr" text={row.abbreviation} />;
      case 'status':
        return (
          <StatusSelect
            key="status"
            large
            sx={{ maxWidth: '120px', borderRadius: '999px', boxShadow: 'none' }}
            selected={row.status}
            disabled
            statusOptions={[StatusEnum.ACTIVE, StatusEnum.INACTIVE]}
            handleSelectMenu={(option) => handleEditStatus(option.value)}
          />
        );
      case 'edit':
        return (
          <IconButtonRow
            key="edit"
            onClick={() => handleEdit(row)}
            icon={<EditIcon />}
            sx={isDark ? brandIdentityGlyphDarkSx : undefined}
          />
        );
      default:
        return null;
    }
  };

  const gridTemplate = visibleColumns.map((c) => c.column).join(' ');

  return (
    <Box
      sx={{
        '&&&& .MuiPagination-root .MuiPaginationItem-root.MuiButtonBase-root': {
          borderRadius: '50%',
          width: 32,
          minWidth: '32px',
          maxWidth: '32px',
          height: 32,
          minHeight: '32px',
          p: 0,
        },
      }}
    >
      <Box sx={{ mt: 6 }}>
        <RiskEditorSection
          title="Estabelecimentos"
          defaultExpanded={false}
          toolbar={
            <STableSearch
              key={searchInputKey}
              placeholder="Buscar por nome do estabelecimento..."
              mb={0}
              boxProps={{
                sx: {
                  width: 360,
                  maxWidth: 360,
                  flex: '1 1 220px',
                  minWidth: 180,
                },
              }}
              toolbarSx={{ flexWrap: 'wrap', gap: 4 }}
              autoFocus={false}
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
              onChange={(e) => handleSearchChange(e.target.value)}
              toolbarAfterAdd={
                <>
                  <SActionButton
                    startIcon={<FolderCopyOutlinedIcon />}
                    onClick={() => onOpenModal(ModalEnum.ESTABLISHMENT_GROUPS)}
                  >
                    Grupos de estabelecimentos
                  </SActionButton>
                </>
              }
              toolbarBeforeFilter={
                <STableColumnsButton<WorkspaceCompanyColumnId>
                  showLabel
                  rounded
                  columns={columnPickerItems}
                  hiddenColumns={
                    hiddenColumns as Record<WorkspaceCompanyColumnId, boolean>
                  }
                  setHiddenColumns={setHiddenColumnsFromPicker}
                  tableButtonProps={tableUtilityPillButtonProps}
                />
              }
            >
              <Box sx={{ flex: 1 }} />
              {data?.id && (
                <StructuralArchivedButton
                  companyId={data.id}
                  table="Workspace"
                  label="Consultar estabelecimentos encerrados"
                  iconOnly
                />
              )}
              <SActionButton
                appearance="brand-heavy"
                startIcon={<AddIcon />}
                onClick={handleAddWorkspace}
              >
                Adicionar
              </SActionButton>
            </STableSearch>
          }
        />
      </Box>
      <STable
        loading={isLoading}
        rowsNumber={pageSize}
        columns={gridTemplate}
        sx={
          stickyHeader
            ? {
                // Keep the dashboard as the scroll container for the sticky header.
                overflow: 'visible',
                minWidth: `${
                  visibleColumns.reduce(
                    (width, col) => width + col.minWidth,
                    0,
                  ) +
                  Math.max(0, visibleColumns.length - 1) * 10 +
                  24
                }px`,
              }
            : undefined
        }
      >
        <STableHeader
          sx={{
            ...(stickyHeader && {
              position: 'sticky',
              top: 0,
              zIndex: 2,
              backgroundColor: 'background.default',
            }),
            mt: 8,
            mb: 4,
            pb: 2,
            borderBottom: '2px solid',
            borderColor: 'text.primary',
            '&& > div, && .MuiTypography-root': {
              color: 'text.primary',
              fontWeight: 700,
            },
          }}
        >
          {visibleColumns.map((col) =>
            col.id === 'edit' ? (
              <STableHRow key={col.id} justifyContent={col.justifyContent}>
                {col.label}
              </STableHRow>
            ) : (
              <TableSortColumnHeader<WorkspaceCompanySortBy>
                key={col.id}
                label={col.label}
                sortField={col.sortField}
                activeSort={sortForHeader}
                justifyContent={col.justifyContent}
                onSort={onSort}
                onHideColumn={() => onHideColumn(col.id)}
                onClearTable={onClearTablePreferences}
              />
            ),
          )}
        </STableHeader>
        <STableBody<IWorkspace>
          key={pageSize}
          rowsData={pagedWorkspaces}
          hideLoadMore
          rowsInitialNumber={pageSize}
          renderRow={(row) => (
            <STableRow
              key={row.id}
              sx={{
                borderRadius: '999px',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: 'none',
                minHeight: 48,
                px: 5,
                backgroundColor: 'transparent',
                '& .table-row-checkbox': { backgroundColor: 'transparent' },
                transition: 'border-color 150ms ease',
                '&:hover': {
                  backgroundColor: 'transparent',
                  borderColor: 'primary.border',
                  '& .table-row-checkbox': { backgroundColor: 'transparent' },
                },
              }}
            >
              {visibleColumns.map((col) => renderCell(col, row))}
            </STableRow>
          )}
        />
      </STable>
      <STablePagination
        mt={2}
        limit={pageSize}
        total={totalCount}
        isLoading={isLoading}
        page={page}
        setPage={setPage}
        {...(typeof rowsPerPageProp !== 'number' && {
          pageSizeOptions: [...WORKSPACE_COMPANY_TABLE_PAGE_SIZES],
          onPageSizeChange: onRegistersPerPageChange,
        })}
      />
      {!hideModal && <ModalAddWorkspace />}
    </Box>
  );
};
