import { editorCommandSearchSx } from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { MetricOptions as SButtonGroup } from '../../../MetricOptions';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SPaper } from '@v2/components/atoms/SPaper/SPaper';
import { STableFilterChip } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChip/STableFilterChip';
import { STableFilterChipList } from '@v2/components/organisms/STable/addons/addons-table/STableFilterChipList/STableFilterChipList';
import { STableInfoSection } from '@v2/components/organisms/STable/addons/addons-table/STableInfoSection/STableInfoSection';
import { STableSearchContent } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableSearchContent/STableSearchContent';
import { STableSearch } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import { TablesSelectEnum } from '@v2/components/organisms/STable/hooks/useTableSelect';
import { useTableState } from '@v2/components/organisms/STable/hooks/useTableState';
import { SAbsenteeismEmployeeTotalTable } from '@v2/components/organisms/STable/implementation/absenteeism/SAbsenteeismEmployeeTotalTable/SAbsenteeismEmployeeTotalTable';
import { IAbsenteeismFilterProps } from '@v2/components/organisms/STable/implementation/absenteeism/SAbsenteeismEmployeeTotalTable/SAbsenteeismEmployeeTotalTable.types';
import { useOrderBy } from '@v2/hooks/useOrderBy';
import { persistKeys } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { orderByTranslation } from '@v2/models/.shared/translations/orden-by.translation';
import { AbsenteeismTotalEmployeeResultBrowseModel } from '@v2/models/absenteeism/models/absenteeism-total-employee/absenteeism-total-employee-browse-result.model';
import { orderByAbsenteeismEmployeeTotalTranslation } from '@v2/models/absenteeism/translations/orden-by-absenteeism-employee-total.translation';
import { useFetchBrowseAbsenteeismEmployeeTotal } from '@v2/services/absenteeism/dashboard/browse-absenteeism-employee/hooks/useFetchBrowseAbsenteeismEmployee';
import { AbsenteeismEmployeeTotalOrderByEnum } from '@v2/services/absenteeism/dashboard/browse-absenteeism-employee/service/browse-absenteeism-employee.service';
import { useCallback, useState } from 'react';
import { GraphTitle } from '../../graphs/components/GraphTitle/GraphTitle';

interface Props extends FilterTypesProps {
  companyId: string;
}

const table = TablesSelectEnum.ABSENTEEISM_DASH_EMPLOYEE;

export const TableEmployeeTotal = ({ companyId, ...props }: Props) => {
  const [params, setParams] = useState<IAbsenteeismFilterProps>({});
  const setParamsPrev = (newParams: IAbsenteeismFilterProps) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  };

  const {
    pageLimit,
    pageSizeOptions,
    resetPersistedLimit,
    createPageSizeChangeHandler,
    defaultLimit,
  } = useTablePageLimit(
    params.limit,
    persistKeys.LIMIT_ABSENTEEISM_EMPLOYEE_TOTAL,
  );

  const { data, isLoading } = useFetchBrowseAbsenteeismEmployeeTotal({
    companyId,
    filters: {
      search: params.search,
      ...props,
    },
    orderBy: params.orderBy || [
      {
        field: AbsenteeismEmployeeTotalOrderByEnum.TOTAL,
        order: 'desc',
      },
    ],
    pagination: {
      page: params.page || 1,
      limit: pageLimit,
    },
  });

  const { onOrderBy, orderChipList } = useOrderBy({
    orderByList: params.orderBy,
    setOrderBy: (orderBy) => setParamsPrev({ orderBy }),
    getLabel: ({ order }) => orderByTranslation[order],
    getLeftLabel: ({ field }) =>
      orderByAbsenteeismEmployeeTotalTranslation[field],
  });

  const {
    onCleanData: resetFromTableState,
    onFilterData,
    paramsChipList,
  } = useTableState({
    data: params,
    setData: setParamsPrev,
    chipMap: {
      search: null,
      hierarchiesIds: null,
    },
    cleanData: {
      search: '',
      orderBy: [],
      hierarchiesIds: [],
      page: 1,
      limit: defaultLimit,
    },
  });

  const onCleanData = useCallback(() => {
    resetPersistedLimit();
    resetFromTableState();
  }, [resetPersistedLimit, resetFromTableState]);

  const onPageSizeChange = createPageSizeChangeHandler(onFilterData);

  const onSelectRow = (second: AbsenteeismTotalEmployeeResultBrowseModel) => {
    console.log('Selected row:', second);
  };

  const onChangeOrder = (value: AbsenteeismEmployeeTotalOrderByEnum) => {
    setParamsPrev({
      orderBy: [
        {
          field: value,
          order: 'desc',
        },
      ],
    });
  };

  return (
    <SPaper
      shadow={false}
      sx={{
        borderRadius: '24px',
        backgroundColor: 'transparent',
        borderColor: 'divider',
        minWidth: 0,
        p: 10,
      }}
    >
      <SFlex justify="space-between" flexWrap="wrap" gap={6}>
        <GraphTitle
          title="Funcionários com mais atestados"
          textProps={{
            mb: 10,
          }}
        />
        <SButtonGroup
          onChange={(option) => onChangeOrder(option.value)}
          value={
            params.orderBy?.[0]?.field ||
            AbsenteeismEmployeeTotalOrderByEnum.TOTAL
          }
          buttonProps={{
            sx: {
              minWidth: 150,
            },
          }}
          options={[
            {
              label: 'Total de Atestados',
              value: AbsenteeismEmployeeTotalOrderByEnum.TOTAL,
            },
            {
              label: 'Dias Perdidos',
              value: AbsenteeismEmployeeTotalOrderByEnum.TOTAL_DAYS,
            },
          ]}
        />
      </SFlex>
      <STableSearch
        glass
        inputProps={{
          inputProps: {
            style: { height: '13px', fontSize: '14px', minWidth: 0 },
          },
          subVariant: 'standard',
          placeholder: 'Pesquisar funcionários...',
          sx: {
            ...editorCommandSearchSx,
            width: { xs: '100%', sm: 300 },
            maxWidth: '100%',
            '& input::placeholder': { color: 'text.secondary', opacity: 1 },
          },
        }}
        autoFocus={false}
        search={params.search}
        onSearch={(search) => onFilterData({ search })}
      >
        <STableSearchContent>{null}</STableSearchContent>
      </STableSearch>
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
      <SAbsenteeismEmployeeTotalTable
        table={table}
        filterColumns={{}}
        filters={params}
        setFilters={onFilterData}
        onSelectRow={(row) => onSelectRow(row)}
        data={data?.results}
        isLoading={isLoading}
        pagination={data?.pagination}
        setPage={(page) => onFilterData({ page })}
        setOrderBy={onOrderBy}
        pageSizeOptions={pageSizeOptions}
        onPageSizeChange={onPageSizeChange}
      />
    </SPaper>
  );
};
