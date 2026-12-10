import { Box, Typography } from '@mui/material';
import { STableFilterChip } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChip/STableFilterChip';
import { STableFilterChipList } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChipList/STableFilterChipList';
import { STableInfoSection } from '@v2/components/organisms/STable/addons/addons-table/STableInfoSection/STableInfoSection';
import Add from '@mui/icons-material/Add';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import {
  ConsultationLockedAction,
  useFormsConsultation,
} from 'core/constants/useCommercialModuleAccess';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import { STableFilterButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableFilterButton/STableFilterButton';
import { STableSearchContent } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableSearchContent/STableSearchContent';
import { STableSearch } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import { tableUtilityPillButtonProps } from 'configs/theme/brand-identity-fill';
import { useTableState } from '@v2/components/organisms/STable/hooks/useTableState';
import { FormApplicationColumnsEnum } from '@v2/components/organisms/STable/implementation/SFormApplicationTable/enums/form-application-columns.enum';
import { commentColumns } from '@v2/components/organisms/STable/implementation/SFormApplicationTable/maps/fomr-application-column-map';
import { useOrderBy } from '@v2/hooks/useOrderBy';
import { persistKeys, usePersistedState } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { useQueryParamsState } from '@v2/hooks/useQueryParamsState';
import { orderByTranslation } from '@v2/models/.shared/translations/orden-by.translation';
import { useFormApplicationActions } from './hooks/useFormApplicationActions';
import { FormApplicationTableFilter } from './components/FormApplicationTableFilter/FormApplicationTableFilter';
import { IFormApplicationFilterProps } from '@v2/components/organisms/STable/implementation/SFormApplicationTable/SFormApplicationTable.types';
import { FormApplicationOrderByEnum } from '@v2/services/forms/form-application/browse-form-application/service/browse-form-application.types';
import { useFetchBrowseFormApplication } from '@v2/services/forms/form-application/browse-form-application/hooks/useFetchBrowseFormApplication';
import { orderByFormApplicationTranslation } from '@v2/models/form/translations/orden-by-form-application.translation';
import { SFormApplicationTable } from '@v2/components/organisms/STable/implementation/SFormApplicationTable/SFormApplicationTable';
import { useCallback } from 'react';

export const FormApplicationTable = ({ companyId }: { companyId: string }) => {
  const formsConsultation = useFormsConsultation(companyId);
  const [hiddenColumns, setHiddenColumns] = usePersistedState<
    Record<FormApplicationColumnsEnum, boolean>
  >(persistKeys.COLUMNS_FORMS_APPLICATION, {} as any);

  const { onFormApplicationAdd, onFormApplicationClick } =
    useFormApplicationActions({
      companyId,
    });

  const { queryParams, setQueryParams } =
    useQueryParamsState<IFormApplicationFilterProps>();

  const {
    pageLimit,
    pageSizeOptions,
    resetPersistedLimit,
    createPageSizeChangeHandler,
    defaultLimit,
  } = useTablePageLimit(queryParams.limit, persistKeys.LIMIT_FORMS_APPLICATION);

  const { formApplication, isLoading } = useFetchBrowseFormApplication({
    companyId,
    filters: {
      search: queryParams.search,
      status: queryParams.status,
    },
    orderBy: queryParams.orderBy || [
      {
        field: FormApplicationOrderByEnum.STATUS,
        order: 'desc',
      },
      {
        field: FormApplicationOrderByEnum.CREATED_AT,
        order: 'desc',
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
    getLeftLabel: ({ field }) => orderByFormApplicationTranslation[field],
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
      status: (value) => ({
        leftLabel: 'Status',
        label: value,
        onDelete: () =>
          setQueryParams({
            page: 1,
            status: queryParams.status?.filter((type) => type !== value),
          }),
      }),
    },
    cleanData: {
      search: '',
      status: [],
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
      <Typography variant="body2" sx={{ mb: '16px', color: 'text.secondary' }}>
        Aqui ficam as pesquisas aplicadas e as verificações internas criadas
        para o plano de ação. Clique no nome de uma verificação para preencher o
        checklist e acompanhar suas revisões e histórico.
      </Typography>
      <Box
        sx={{
          '&&&& button:not([data-primary-action])': {
            borderRadius: '999px',
            borderColor: 'divider',
            backgroundColor: 'background.paper',
            boxShadow: 'none',
          },
        }}
      >
        <STableSearch
          autoFocus={false}
          inputProps={{
            sx: {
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
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <STableColumnsButton
                showLabel
                hiddenColumns={hiddenColumns}
                setHiddenColumns={setHiddenColumns}
                columns={commentColumns}
                tableButtonProps={tableUtilityPillButtonProps}
              />
              <STableFilterButton
                tableButtonProps={tableUtilityPillButtonProps}
              >
                <FormApplicationTableFilter
                  data={formApplication?.filters}
                  onFilterData={onFilterData}
                  filters={queryParams}
                  companyId={companyId}
                />
              </STableFilterButton>
            </Box>
            <ConsultationLockedAction locked={formsConsultation}>
              <SActionButton
                data-primary-action
                appearance="brand-heavy"
                sx={{ height: '30px', minHeight: '30px' }}
                startIcon={<Add />}
                disabled={formsConsultation}
                onClick={onFormApplicationAdd}
              >
                Adicionar
              </SActionButton>
            </ConsultationLockedAction>
          </STableSearchContent>
        </STableSearch>
      </Box>
      <STableInfoSection>
        <STableFilterChipList onClean={onCleanData}>
          {[...orderChipList, ...paramsChipList]?.map((chip) => (
            <STableFilterChip
              key={1}
              leftLabel={chip.leftLabel}
              label={chip.label}
              onDelete={chip.onDelete}
            />
          ))}
        </STableFilterChipList>
      </STableInfoSection>
      <SFormApplicationTable
        filters={queryParams}
        setFilters={onFilterData}
        filterColumns={{}}
        setHiddenColumns={(hidden) =>
          setHiddenColumns({ ...hiddenColumns, ...hidden })
        }
        hiddenColumns={hiddenColumns}
        onSelectRow={(row) => onFormApplicationClick(row.id)}
        data={formApplication?.results}
        isLoading={isLoading}
        pagination={formApplication?.pagination}
        setPage={(page) => onFilterData({ page })}
        setOrderBy={onOrderBy}
        pageSizeOptions={pageSizeOptions}
        onPageSizeChange={onPageSizeChange}
      />
    </Box>
  );
};
