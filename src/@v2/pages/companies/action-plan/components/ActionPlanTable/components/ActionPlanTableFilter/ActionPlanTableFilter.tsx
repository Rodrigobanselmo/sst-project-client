import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SSwitch } from '@v2/components/forms/fields/SSwitch/SSwitch';
import { IActionPlanFilterProps } from '@v2/components/organisms/STable/implementation/SActionPlanTable/SActionPlanTable.types';
import { ActionPlanBrowseViewEnum } from '@v2/models/security/enums/action-plan-browse-view.enum';
import { ActionPlanBrowseFilterModel } from '@v2/models/security/models/action-plan/action-plan-browse-filter.model';
import { ActionPlanTableFilterHierarchy } from './components/ActionPlanTableFilterHierarchy';
import { ActionPlanTableFilterLevel } from './components/ActionPlanTableFilterLevel';
import { ActionPlanTableFilterResponsible } from './components/ActionPlanTableFilterResponsible';
import { ActionPlanTableFilterStatus } from './components/ActionPlanTableFilterStatus';
import { ActionPlanTableFilterRiskTypes } from './components/ActionPlanTableFilterRiskTypes';
import { ActionPlanTableFilterGenerateSource } from './components/ActionPlanTableFilterGenerateSource';
import { ActionPlanTableFilterOperationalGrouping } from './components/ActionPlanTableFilterOperationalGrouping';

interface ActionPlanTableFilterProps {
  onFilterData: (props: IActionPlanFilterProps) => void;
  filters: IActionPlanFilterProps;
  modelFilters?: ActionPlanBrowseFilterModel;
  companyId: string;
  workspaceId?: string;
}

export const ActionPlanTableFilter = ({
  onFilterData,
  filters,
  companyId,
  workspaceId,
  modelFilters,
}: ActionPlanTableFilterProps) => {
  return (
    <SFlex
      direction="column"
      gap={7}
      width={400}
      pb={3}
      sx={{
        maxWidth: 'calc(100vw - 64px)',
        '& .MuiInputLabel-root': { color: 'text.secondary' },
        '& .MuiInputLabel-root.Mui-focused': { color: 'text.primary' },
        '& .MuiOutlinedInput-root': {
          borderRadius: '999px',
          color: 'text.primary',
        },
        '& .MuiOutlinedInput-notchedOutline': {
          borderRadius: '999px',
          borderColor: 'divider',
        },
        '& input::placeholder': { color: 'text.secondary', opacity: 1 },
      }}
    >
      <ActionPlanTableFilterStatus
        filters={filters}
        onFilterData={onFilterData}
      />
      {modelFilters && (
        <ActionPlanTableFilterRiskTypes
          filters={filters}
          onFilterData={onFilterData}
          modelFilters={modelFilters}
        />
      )}
      <ActionPlanTableFilterResponsible
        filters={filters}
        onFilterData={onFilterData}
        companyId={companyId}
      />
      <ActionPlanTableFilterGenerateSource
        filters={filters}
        onFilterData={onFilterData}
        companyId={companyId}
      />
      <ActionPlanTableFilterLevel
        filters={filters}
        onFilterData={onFilterData}
      />
      <ActionPlanTableFilterHierarchy
        filters={filters}
        onFilterData={onFilterData}
        workspaceId={workspaceId}
        companyId={companyId}
      />
      {filters.view !== ActionPlanBrowseViewEnum.GROUPED && (
        <ActionPlanTableFilterOperationalGrouping
          filters={filters}
          onFilterData={onFilterData}
        />
      )}
      <SSwitch
        color="text.primary"
        label="Filtrar somente itens Expirados"
        value={!!filters.isExpired}
        formControlProps={{
          sx: {
            m: 0,
            mt: 2,
            gap: '6px',
            alignItems: 'center',
            '& .MuiFormControlLabel-label': {
              lineHeight: 1.5,
              color: 'text.primary',
            },
          },
        }}
        onChange={(e) => onFilterData({ isExpired: e.target.checked })}
      />
    </SFlex>
  );
};
