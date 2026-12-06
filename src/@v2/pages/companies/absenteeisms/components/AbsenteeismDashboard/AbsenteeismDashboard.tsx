import { Box } from '@mui/material';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SDatePicker } from '@v2/components/forms/fields/SDatePicker/SDatePicker';
import { SSearchSelect } from '@v2/components/forms/fields/SSearchSelect/SSearchSelect';
import { SSearchSelectMultiple } from '@v2/components/forms/fields/SSearchSelect/SSearchSelectMultiple';
import { useQueryParamsState } from '@v2/hooks/useQueryParamsState';
import { useFetchBrowseAllWorkspaces } from '@v2/services/enterprise/workspace/browse-all-workspaces/hooks/useFetchBrowseAllWorkspaces';
import { GraphBarTimeCompare } from './components/graphs/GraphBarTimeCompare/GraphBarTimeCompare';
import { GraphBarTotal } from './components/graphs/GraphBarTotal/GraphBarTotal';
import { GraphPieCompare } from './components/graphs/GraphPieCompare/GraphPieCompare';
import { GraphPieRangeDays } from './components/graphs/GraphPieRangeDays/GraphPieRangeDays';
import { GraphPieType } from './components/graphs/GraphPieType/GraphPieType';
import { TableEmployeeTotal } from './components/tables/table-employee-total/TableEmployeeTotal';
import { TableHierarchyTotal } from './components/tables/table-hierarchy-total/TableHierarchyTotal';

export const AbsenteeismDashboard = ({ companyId }: { companyId: string }) => {
  const { queryParams, setQueryParams } = useQueryParamsState<{
    workspacesIds?: string[];
    startDate?: Date | '' | null;
    endDate?: Date | '' | null;
  }>();

  const { workspaces, isLoadingAllWorkspaces } = useFetchBrowseAllWorkspaces({
    companyId,
  });

  return (
    <Box
      width={'100%'}
      sx={{
        '&&&& .MuiOutlinedInput-root': {
          borderRadius: '999px',
          boxShadow: 'none',
          backgroundColor: 'background.paper',
        },
        '&&&& .MuiOutlinedInput-notchedOutline': {
          borderRadius: '999px',
          borderWidth: '1px',
          borderColor: 'divider',
        },
        '&&&& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline, &&&& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline':
          { borderWidth: '1px', borderColor: 'primary.main' },
        minWidth: 0,
        color: 'text.primary',
        '& .MuiInputBase-input, & .MuiInputLabel-root': {
          color: 'text.primary',
        },
        '& input::placeholder': { color: 'text.secondary', opacity: 1 },
        '& .MuiInputAdornment-root, & .MuiInputAdornment-root button': {
          color: 'text.secondary',
        },
        '& .MuiSkeleton-root': { borderRadius: '999px' },
        '& .table-row-text': { color: 'text.primary' },
        '& .MuiPaginationItem-root': {
          borderRadius: '50%',
          width: 32,
          height: 32,
          minWidth: '32px',
          maxWidth: '32px',
        },
        '& .MuiButtonGroup-root': {
          gap: 2,
          flexWrap: 'wrap',
          boxShadow: 'none',
        },
        '& .MuiButtonGroup-grouped': { borderRadius: '999px !important' },
      }}
    >
      <GraphBarTimeCompare companyId={companyId} />
      <SFlex gap={6} pb={8} flexWrap="wrap">
        <SSearchSelect
          label="Ano"
          boxProps={{ width: '100px' }}
          value={
            queryParams.startDate &&
            queryParams.endDate &&
            new Date(queryParams.startDate).getFullYear() ===
              new Date(queryParams.endDate).getFullYear()
              ? new Date(queryParams.startDate).getFullYear()
              : null
          }
          getOptionLabel={(option) => option.toString()}
          getOptionValue={(option) => option}
          onChange={(year) =>
            setQueryParams({
              startDate: year ? new Date(year, 0, 1) : '',
              endDate: year ? new Date(year, 11, 31) : '',
            })
          }
          placeholder="filtrar por estabelecimentos"
          options={[
            new Date().getFullYear(),
            new Date().getFullYear() - 1,
            new Date().getFullYear() - 2,
            new Date().getFullYear() - 3,
            new Date().getFullYear() - 4,
            new Date().getFullYear() - 5,
          ]}
        />
        <SSearchSelectMultiple
          label="Estabelecimentos"
          value={
            workspaces?.shortResults.filter((w) =>
              queryParams.workspacesIds?.includes(w.id),
            ) || []
          }
          getOptionLabel={(option) => option?.name}
          getOptionValue={(option) => option?.id}
          onChange={(option) =>
            setQueryParams({ workspacesIds: option.map((o) => o.id) })
          }
          loading={isLoadingAllWorkspaces}
          placeholder="filtrar por estabelecimentos"
          options={workspaces?.shortResults || []}
        />
        <SDatePicker
          label="Data Inicial"
          boxProps={{ width: '180px' }}
          value={
            queryParams.startDate === ''
              ? new Date(new Date().setFullYear(new Date().getFullYear() - 1))
              : queryParams.startDate ||
                new Date(new Date().setFullYear(new Date().getFullYear() - 1))
          }
          onChange={(date) => setQueryParams({ startDate: date })}
        />
        <SDatePicker
          label="Data Final"
          boxProps={{ width: '180px' }}
          value={
            queryParams.endDate === ''
              ? new Date()
              : queryParams.endDate || new Date()
          }
          onChange={(date) => setQueryParams({ endDate: date })}
        />
      </SFlex>
      <SFlex gap={6} flexDirection="column">
        <SFlex gap={6} display="grid" gridTemplateColumns="minmax(0, 1fr)">
          <TableHierarchyTotal
            companyId={companyId}
            workspacesIds={queryParams.workspacesIds}
            startDate={queryParams.startDate || undefined}
            endDate={queryParams.endDate || undefined}
          />
          <GraphPieCompare />
        </SFlex>
        <SFlex
          gap={6}
          display="grid"
          gridTemplateColumns={{
            xs: 'minmax(0, 1fr)',
            lg: 'minmax(0, 1fr) 400px',
          }}
        >
          <GraphBarTotal
            companyId={companyId}
            workspacesIds={queryParams.workspacesIds}
            startDate={queryParams.startDate || undefined}
            endDate={queryParams.endDate || undefined}
          />
          <GraphPieRangeDays
            companyId={companyId}
            workspacesIds={queryParams.workspacesIds}
            startDate={queryParams.startDate || undefined}
            endDate={queryParams.endDate || undefined}
          />
        </SFlex>
        <SFlex
          gap={6}
          display="grid"
          gridTemplateColumns={{
            xs: 'minmax(0, 1fr)',
            lg: '400px minmax(0, 1fr)',
          }}
        >
          <GraphPieType
            companyId={companyId}
            workspacesIds={queryParams.workspacesIds}
            startDate={queryParams.startDate || undefined}
            endDate={queryParams.endDate || undefined}
          />
          <TableEmployeeTotal
            companyId={companyId}
            workspacesIds={queryParams.workspacesIds}
            startDate={queryParams.startDate || undefined}
            endDate={queryParams.endDate || undefined}
          />
        </SFlex>
      </SFlex>
    </Box>
  );
};
