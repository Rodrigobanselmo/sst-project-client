import { formModelCategoryLabels } from '@v2/models/form/maps/form-model-category-map';
import { FormModelClassifications } from '../FormModelClassifications/FormModelClassifications';
import { Box } from '@mui/material';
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
import { useTableState } from '@v2/components/organisms/STable/hooks/useTableState';
import { FormModelColumnsEnum } from '@v2/components/organisms/STable/implementation/SFormModelTable/enums/form-model-columns.enum';
import { commentColumns } from '@v2/components/organisms/STable/implementation/SFormModelTable/maps/fomr-model-column-map';
import { useOrderBy } from '@v2/hooks/useOrderBy';
import { persistKeys, usePersistedState } from '@v2/hooks/usePersistState';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { useQueryParamsState } from '@v2/hooks/useQueryParamsState';
import { useFormModelActions } from './hooks/useFormModelActions';
import { IFormModelFilterProps } from '@v2/components/organisms/STable/implementation/SFormModelTable/SFormModelTable.types';
import { useFetchBrowseFormModel } from '@v2/services/forms/form/browse-form-model/hooks/useFetchBrowseFormModel';
import { FormModelOrderByEnum } from '@v2/services/forms/form/browse-form-model/service/browse-form-model.types';
import { orderByTranslation } from '@v2/models/.shared/translations/orden-by.translation';
import { orderByFormModelTranslation } from '@v2/models/form/translations/orden-by-form-model.translation';
import { tableUtilityPillButtonProps } from 'configs/theme/brand-identity-fill';
import { FormModelTableFilter } from './components/FormApplicationTableFilter/FormApplicationTableFilter';
import { SFormModelTable } from '@v2/components/organisms/STable/implementation/SFormModelTable/SFormModelTable';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import NoteAddOutlined from '@mui/icons-material/NoteAddOutlined';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useCallback, useRef, useState } from 'react';
import { FormModelDuplicateDialog } from './components/FormModelDuplicateDialog/FormModelDuplicateDialog';

export const FormModelTable = ({ companyId }: { companyId: string }) => {
  const formsConsultation = useFormsConsultation(companyId);
  const [classifications, setClassifications] = useState<
    Record<string, string>
  >({});
  const [tags, setTags] = useState<string[]>([]);
  const [hiddenColumns, setHiddenColumns] = usePersistedState<
    Record<FormModelColumnsEnum, boolean>
  >(persistKeys.COLUMNS_FORMS_MODEL, {} as any);

  const addMenuAnchorRef = useRef<HTMLDivElement>(null);
  const [addMenuAnchor, setAddMenuAnchor] = useState<null | HTMLElement>(null);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);

  const { onFormModelAdd, onFormModelClick } = useFormModelActions({
    companyId,
  });

  const { queryParams, setQueryParams } =
    useQueryParamsState<IFormModelFilterProps>();

  const {
    pageLimit,
    pageSizeOptions,
    resetPersistedLimit,
    createPageSizeChangeHandler,
    defaultLimit,
  } = useTablePageLimit(queryParams.limit, persistKeys.LIMIT_FORMS_MODEL);

  const {
    formModel,
    isLoading,
    refetch: refetchModels,
  } = useFetchBrowseFormModel({
    companyId,
    filters: {
      categories: queryParams.categories ?? queryParams.types,
      tag: queryParams.tag || undefined,
      search: queryParams.search,
    },
    orderBy: queryParams.orderBy || [
      {
        field: FormModelOrderByEnum.NAME,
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
    getLeftLabel: ({ field }) => orderByFormModelTranslation[field],
  });

  const {
    onCleanData: resetFromTableState,
    onFilterData,
    paramsChipList,
  } = useTableState<IFormModelFilterProps>({
    data: {
      ...queryParams,
      types: undefined,
      categories: queryParams.categories ?? queryParams.types,
    },
    setData: setQueryParams,
    chipMap: {
      search: null,
      types: null,
      categories: (value) => ({
        leftLabel: 'Tipo',
        label: formModelCategoryLabels[value] ?? value,
        onDelete: () =>
          setQueryParams({
            page: 1,
            types: [],
            categories: (queryParams.categories ?? queryParams.types)?.filter(
              (type) => type !== value,
            ),
          }),
      }),
      tag: (value) => ({
        leftLabel: 'Assunto',
        label: value,
        onDelete: () => setQueryParams({ page: 1, tag: '' }),
      }),
    },
    cleanData: {
      search: '',
      types: [],
      categories: [],
      tag: '',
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
      <Box
        sx={{
          '& > .MuiBox-root': {
            flexWrap: { xs: 'wrap', md: 'nowrap' },
            rowGap: '12px',
          },
          '& > .MuiBox-root > .MuiBox-root:last-child': {
            minWidth: 0,
            flexWrap: 'wrap',
            flexBasis: { xs: '100%', md: 'auto' },
            ml: { xs: 0, md: 2 },
          },
          '&&&& button:not([data-action-button])': {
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
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 4,
              }}
            >
              <FormModelClassifications
                companyId={companyId}
                onLabels={setClassifications}
                onTags={setTags}
                onSaved={() => void refetchModels()}
              />
              <STableColumnsButton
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
                <FormModelTableFilter
                  tags={tags}
                  onFilterData={onFilterData}
                  filters={queryParams}
                />
              </STableFilterButton>
            </Box>
            <div ref={addMenuAnchorRef}>
              <ConsultationLockedAction locked={formsConsultation}>
                <SActionButton
                  data-action-button
                  appearance="brand-heavy"
                  startIcon={<Add />}
                  sx={{ height: '30px', minHeight: '30px' }}
                  disabled={formsConsultation}
                  onClick={() => setAddMenuAnchor(addMenuAnchorRef.current)}
                >
                  Adicionar
                </SActionButton>
              </ConsultationLockedAction>
            </div>
          </STableSearchContent>
        </STableSearch>
      </Box>
      <Menu
        PaperProps={{
          sx: {
            borderRadius: '24px',
            color: 'text.primary',
            '& .MuiListItemText-primary': { color: 'text.primary' },
            '& .MuiListItemIcon-root': { color: 'text.secondary' },
          },
        }}
        anchorEl={addMenuAnchor}
        open={Boolean(addMenuAnchor)}
        onClose={() => setAddMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        <MenuItem
          onClick={() => {
            setAddMenuAnchor(null);
            onFormModelAdd();
          }}
        >
          <ListItemIcon>
            <NoteAddOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Formulário em branco" />
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAddMenuAnchor(null);
            setDuplicateDialogOpen(true);
          }}
        >
          <ListItemIcon>
            <ContentCopyOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Copiar modelo existente" />
        </MenuItem>
      </Menu>
      <FormModelDuplicateDialog
        open={duplicateDialogOpen}
        onClose={() => setDuplicateDialogOpen(false)}
        companyId={companyId}
      />
      <STableInfoSection>
        <STableFilterChipList rounded onClean={onCleanData}>
          {[...orderChipList, ...paramsChipList]?.map((chip) => (
            <STableFilterChip
              rounded
              key={`${chip.leftLabel}-${chip.label}`}
              leftLabel={chip.leftLabel}
              label={chip.label}
              onDelete={chip.onDelete}
            />
          ))}
        </STableFilterChipList>
      </STableInfoSection>
      <SFormModelTable
        classifications={classifications}
        filters={queryParams}
        setFilters={onFilterData}
        filterColumns={{}}
        setHiddenColumns={(hidden) =>
          setHiddenColumns({ ...hiddenColumns, ...hidden })
        }
        hiddenColumns={hiddenColumns}
        onSelectRow={(row) => onFormModelClick(row.id)}
        data={formModel?.results || []}
        isLoading={isLoading}
        pagination={formModel?.pagination}
        setPage={(page) => onFilterData({ page })}
        setOrderBy={onOrderBy}
        pageSizeOptions={pageSizeOptions}
        onPageSizeChange={onPageSizeChange}
      />
    </Box>
  );
};
