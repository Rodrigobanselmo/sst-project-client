import { SSearchSelectMultiple } from '@v2/components/forms/fields/SSearchSelect/SSearchSelectMultiple';
import { IFormModelFilterProps } from '@v2/components/organisms/STable/implementation/SFormModelTable/SFormModelTable.types';
import { formModelCategoryLabels } from '@v2/models/form/maps/form-model-category-map';

export const FormModelTableFilterType = ({
  onFilterData,
  filters,
}: {
  onFilterData: (props: IFormModelFilterProps) => void;
  filters: IFormModelFilterProps;
}) => (
  <SSearchSelectMultiple
    rounded
    value={filters.categories ?? filters.types ?? []}
    boxProps={{ flex: 1 }}
    options={Object.keys(formModelCategoryLabels)}
    label="Tipo"
    getOptionLabel={(option) => formModelCategoryLabels[option]}
    getOptionValue={(option) => option}
    onChange={(categories) => onFilterData({ categories, types: [] })}
  />
);
