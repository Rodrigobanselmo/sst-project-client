import AddIcon from '@mui/icons-material/Add';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { Box } from '@mui/material';
import { STableFilterChip } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChip/STableFilterChip';
import { STableFilterChipList } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChipList/STableFilterChipList';
import { STableInfoSection } from '@v2/components/organisms/STable/addons/addons-table/STableInfoSection/STableInfoSection';
import { STableAddButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableAddButton/STableAddButton';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import { STableFilterButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableFilterButton/STableFilterButton';
import { STableSearchContent } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableSearchContent/STableSearchContent';
import { STableSearch } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import { tableUtilityPillButtonProps } from 'configs/theme/brand-identity-fill';
import { useTableState } from '@v2/components/organisms/STable/hooks/useTableState';
import { DocumentControlColumnsEnum } from '@v2/components/organisms/STable/implementation/SDocumentControlTable/enums/document-control-columns.enum';
import { commentColumns } from '@v2/components/organisms/STable/implementation/SDocumentControlTable/maps/document-control-column-map';
import { SDocumentControlTable } from '@v2/components/organisms/STable/implementation/SDocumentControlTable/SDocumentControlTable';
import { IDocumentControlFilterProps } from '@v2/components/organisms/STable/implementation/SDocumentControlTable/SDocumentControlTable.types';
import { useOrderBy } from '@v2/hooks/useOrderBy';
import { persistKeys, usePersistedState } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { useQueryParamsState } from '@v2/hooks/useQueryParamsState';
import { orderByTranslation } from '@v2/models/.shared/translations/orden-by.translation';
import { ordenByDocumentControlTranslation } from '@v2/models/security/translations/orden-by-document-control.translation';
import { useFetchBrowseDocumentControl } from '@v2/services/enterprise/document-control/document-control/browse-document-control/hooks/useFetchBrowseDocumentControl';
import { DocumentControlOrderByEnum } from '@v2/services/enterprise/document-control/document-control/browse-document-control/service/browse-document-control.types';
import {
  ConsultationLockedAction,
  useModuleConsultation,
} from 'core/constants/useCommercialModuleAccess';
import { PermissionCompanyEnum } from 'project/enum/permissionsCompany';
import { useDocumentControlActions } from '../../hooks/useDocumentControlActions';
import { DocumentControlTableFilter } from './components/DocumentControlTableFilter/DocumentControlTableFilter';
import { useCallback } from 'react';

export const DocumentControlTable = ({
  workspaceId,
  companyId,
}: {
  workspaceId: string;
  companyId: string;
}) => {
  const documentsConsultation = useModuleConsultation(companyId, PermissionCompanyEnum.document);
  const [hiddenColumns, setHiddenColumns] = usePersistedState<
    Record<DocumentControlColumnsEnum, boolean>
  >(persistKeys.COLUMNS_DOCUMENT_CONTROL, {} as any);

  const { onDocumentControlAdd, onDocumentControlClick } =
    useDocumentControlActions({
      companyId,
      workspaceId,
    });

  const { queryParams, setQueryParams } =
    useQueryParamsState<IDocumentControlFilterProps>();

  const {
    pageLimit,
    pageSizeOptions,
    resetPersistedLimit,
    createPageSizeChangeHandler,
    defaultLimit,
  } = useTablePageLimit(queryParams.limit, persistKeys.LIMIT_DOCUMENT_CONTROL);

  const { documentControl, isLoading } = useFetchBrowseDocumentControl({
    companyId,
    workspaceId,
    filters: {
      search: queryParams.search,
      types: queryParams.types,
    },
    orderBy: queryParams.orderBy || [
      {
        field: DocumentControlOrderByEnum.NAME,
        order: 'asc',
      },
    ],
    pagination: {
      page: queryParams.page || 1,
      limit: pageLimit,
    },
  });

  const { onOrderBy, orderChipList } = useOrderBy({
    orderByList: queryParams.orderBy,
    setOrderBy: (orderBy) => setQueryParams({ orderBy }),
    getLabel: ({ order }) => orderByTranslation[order],
    getLeftLabel: ({ field }) => ordenByDocumentControlTranslation[field],
  });

  const {
    onCleanData: resetFromTableState,
    onFilterData,
    paramsChipList,
  } = useTableState({
    data: queryParams,
    setData: setQueryParams,
    chipMap: {
      search: null,
      types: (value) => ({
        leftLabel: 'Tipo',
        label: value,
        onDelete: () =>
          setQueryParams({
            page: 1,
            types: queryParams.types?.filter((type) => type !== value),
          }),
      }),
    },
    cleanData: {
      search: '',
      types: [],
      orderBy: [],
      page: 1,
      limit: defaultLimit,
    },
  });

  const onCleanData = useCallback(() => {
    resetPersistedLimit();
    resetFromTableState();
  }, [resetPersistedLimit, resetFromTableState]);

  const onPageSizeChange = createPageSizeChangeHandler(onFilterData);

  return (
    <Box
      sx={{
        minWidth: 0,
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
      <Box
        sx={{
          mt: 12,
          '& > div': { flexWrap: 'wrap', gap: 4 },
          '& > div > div:last-child': { flexWrap: 'wrap', minWidth: 0 },
        }}
      >
        <STableSearch
          autoFocus={false}
          inputProps={{
            inputProps: {
              'aria-label': 'Pesquisar no acervo técnico',
              style: { height: '13px', fontSize: '14px', minWidth: 0 },
            },
            sx: {
              width: { xs: '100%', sm: 320 },
              maxWidth: '100%',
              flex: { xs: '1 1 100%', sm: '0 1 320px' },
              '&&&& .MuiOutlinedInput-root': {
                borderRadius: '999px',
                boxShadow: 'none',
              },
              '&&&& .MuiOutlinedInput-notchedOutline': {
                borderRadius: '999px',
                borderWidth: '1px',
                borderColor: 'divider',
              },
              '&&&& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, &&&& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline':
                { borderWidth: '1px', borderColor: 'primary.main' },
            },
          }}
          search={queryParams.search}
          onSearch={(search) => onFilterData({ search })}
        >
          <STableSearchContent>
            <ConsultationLockedAction locked={documentsConsultation}>
              <SActionButton
                appearance="brand-heavy"
                startIcon={<AddIcon />}
                onClick={onDocumentControlAdd}
                disabled={documentsConsultation}
              >
                Adicionar
              </SActionButton>
            </ConsultationLockedAction>
            <STableColumnsButton
              rounded
              showLabel
              hiddenColumns={hiddenColumns}
              setHiddenColumns={setHiddenColumns}
              columns={commentColumns}
              tableButtonProps={tableUtilityPillButtonProps}
            />
            <STableFilterButton
              rounded
              tableButtonProps={tableUtilityPillButtonProps}
            >
              <DocumentControlTableFilter
                data={documentControl?.filters}
                onFilterData={onFilterData}
                filters={queryParams}
                companyId={companyId}
                workspaceId={workspaceId}
              />
            </STableFilterButton>
          </STableSearchContent>
        </STableSearch>
      </Box>
      <STableInfoSection>
        <STableFilterChipList rounded onClean={onCleanData}>
          {[...orderChipList, ...paramsChipList]?.map((chip) => (
            <STableFilterChip
              rounded
              key={1}
              leftLabel={chip.leftLabel}
              label={chip.label}
              onDelete={chip.onDelete}
            />
          ))}
        </STableFilterChipList>
      </STableInfoSection>
      <SDocumentControlTable
        filters={queryParams}
        setFilters={onFilterData}
        filterColumns={{}}
        setHiddenColumns={(hidden) =>
          setHiddenColumns({ ...hiddenColumns, ...hidden })
        }
        hiddenColumns={hiddenColumns}
        onSelectRow={(row) => onDocumentControlClick(row.id)}
        data={documentControl?.results}
        isLoading={isLoading}
        pagination={documentControl?.pagination}
        setPage={(page) => onFilterData({ page })}
        setOrderBy={onOrderBy}
        pageSizeOptions={pageSizeOptions}
        onPageSizeChange={onPageSizeChange}
      />
    </Box>
  );
};
