import { ModelCheckbox } from './ModelCheckbox';
import {
  DocumentModelClassificationEnum,
  getDocumentModelClassificationsForType,
  getDocumentModelFilterDisabledReason,
  toggleDocumentModelClassificationFilter,
  documentModelMatchesClassificationFilters,
} from 'project/enum/document-model-classification.enum';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import {
  Box,
  FormControlLabel,
  Typography,
  MenuItem,
  TextField,
} from '@mui/material';
import Add from '@mui/icons-material/Add';
import { useState } from 'react';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { STable } from '@v2/components/organisms/STable/common/STable/STable';
import { ITableData } from '@v2/components/organisms/STable/common/STable/STable.types';
import { STableHeader } from '@v2/components/organisms/STable/common/STableHeader/STableHeader';
import { STableBody } from '@v2/components/organisms/STable/common/STableBody/STableBody';
import { STableRow } from '@v2/components/organisms/STable/common/STableRow/STableRow';
import { STableActionHRow } from '@v2/components/organisms/STable/common/STableActionHRow/STableActionHRow';
import {
  outlinedTableHeaderSx,
  outlinedTableRowSx,
} from '@v2/components/organisms/STable/common/outlined-table.styles';
import { STextRow } from '@v2/components/organisms/STable/addons/addons-rows/STextRow/STextRow';
import { STablePagination } from '@v2/components/organisms/STable/addons/addons-table/STablePagination/STablePagination';
import { STableSearch } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import { STableSearchContent } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableSearchContent/STableSearchContent';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import { STableFilterButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableFilterButton/STableFilterButton';
import { editorCommandSearchSx } from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import { useTablePageLimit } from '@v2/hooks/useTablePageLimit';
import { persistKeys, usePersistedState } from '@v2/hooks/usePersistState';
import { CompanyDocumentModel } from 'core/hooks/useCompanyDocumentModels';
import { DOCUMENT_MODEL_TYPES } from 'core/constants/company-models-navigation.constants';
const columns = [
  { value: 'name', label: 'Nome do modelo' },
  { value: 'type', label: 'Tipo' },
  { value: 'scope', label: 'Disponibilidade' },
  { value: 'status', label: 'Status' },
];
type Column = 'name' | 'type' | 'scope' | 'status';
const labels = Object.fromEntries(
  DOCUMENT_MODEL_TYPES.map((item) => [item.id, item.label]),
);
export function DocumentModelsTable({
  models,
  type,
  isLoading,
  onOpen,
  onCreate,
  getClassificationDisabledReason,
}: {
  models: CompanyDocumentModel[];
  type: string;
  isLoading: boolean;
  onOpen: (row: CompanyDocumentModel) => void;
  onCreate?: () => void;
  getClassificationDisabledReason?: (tag: DocumentModelClassificationEnum, type: DocumentTypeEnum) => string | undefined;
}) {
  const [search, setSearch] = useState('');
  const [compatibleOnly, setCompatibleOnly] = useState(true);
  const [status, setStatus] = useState('all');
  const [tags, setTags] = useState<DocumentModelClassificationEnum[]>([]);
  const [page, setPage] = useState(1);
  const classificationDisabledReason = (tag: DocumentModelClassificationEnum) =>
    getDocumentModelFilterDisabledReason(tags, tag, type as DocumentTypeEnum) ||
    getClassificationDisabledReason?.(tag, type as DocumentTypeEnum);
  const [order, setOrder] = useState<{
    field: Column;
    direction: 'asc' | 'desc';
  }>({ field: 'name', direction: 'asc' });
  const [hidden, setHidden] = usePersistedState<Record<string, boolean>>(
    'COLUMNS_COMPANY_DOCUMENT_MODELS',
    {},
  );
  const { pageLimit, pageSizeOptions, createPageSizeChangeHandler } =
    useTablePageLimit(undefined, persistKeys.LIMIT_COMPANY_DOCUMENT_MODELS);
  const value = (row: CompanyDocumentModel, field: Column) =>
    field === 'scope'
      ? row.system
        ? 'Sistema'
        : row.workspaceId
          ? 'Estabelecimento específico'
          : 'Empresa'
      : field === 'status'
        ? row.status === 'ACTIVE'
          ? 'Ativo'
          : 'Inativo'
        : field === 'type'
          ? labels[row.type] || row.type
          : row.name;
  const filtered = models
    .filter(
      (row) =>
        row.type === type &&
        (!compatibleOnly || !row.disabledReason) &&
        documentModelMatchesClassificationFilters(
          row.establishmentProfile === 'BOTH'
            ? [
                ...(row.classifications || []),
                DocumentModelClassificationEnum.TERCEIROS,
                DocumentModelClassificationEnum.ESTABELECIMENTO_PROPRIO,
              ]
            : row.classifications,
          tags,
        ) &&
        (status === 'all' || row.status === status) &&
        row.name
          .toLocaleLowerCase('pt-BR')
          .includes(search.toLocaleLowerCase('pt-BR')),
    )
    .sort(
      (a, b) =>
        value(a, order.field).localeCompare(value(b, order.field), 'pt-BR', {
          numeric: true,
        }) * (order.direction === 'asc' ? 1 : -1),
    );
  const safePage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / pageLimit)),
  );
  const data = filtered.slice((safePage - 1) * pageLimit, safePage * pageLimit);
  const table: ITableData<CompanyDocumentModel>[] = columns.map((column) => ({
    column:
      column.value === 'name'
        ? 'minmax(320px, 3fr)'
        : column.value === 'scope'
          ? 'minmax(200px, 1fr)'
          : 'minmax(100px, .6fr)',
    hidden: !!hidden[column.value],
    header: (
      <STableActionHRow
        direction={order.field === column.value ? order.direction : undefined}
        menu={({ close }) => (
          <Box>
            {(['asc', 'desc'] as const).map((direction) => (
              <MenuItem
                key={direction}
                onClick={() => {
                  setOrder({ field: column.value as Column, direction });
                  setPage(1);
                  close();
                }}
              >
                {direction === 'asc'
                  ? 'Ordenar crescente'
                  : 'Ordenar decrescente'}
              </MenuItem>
            ))}
          </Box>
        )}
      >
        {column.label}
      </STableActionHRow>
    ),
    row: (row) => (
      <STextRow lineNumber={2} text={value(row, column.value as Column)} />
    ),
  }));
  return (
    <Box
      sx={{
        '& .MuiFormControlLabel-label': { color: 'text.primary' },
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
      <FormControlLabel
        label="Mostrar somente modelos compatíveis com a empresa e o estabelecimento"
        control={<ModelCheckbox checked={compatibleOnly} onChange={(event) => { setCompatibleOnly(event.target.checked); setPage(1); }} />}
      />
      <Typography sx={{ color: 'text.secondary', mb: 4 }}>
        Modelos com FRPS exigem uma aplicação do método correspondente encerrada ou com resultados parciais permitidos.
      </Typography>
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
        }}
      >
        <STableSearch
          glass
          autoFocus={false}
          search={search}
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          inputProps={{
            subVariant: 'standard',
            placeholder: 'Pesquisar modelos de documentos...',
            inputProps: { 'aria-label': 'Pesquisar modelos de documentos' },
            sx: {
              ...editorCommandSearchSx,
              width: { xs: '100%', sm: 320 },
              maxWidth: '100%',
            },
          }}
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
              <STableColumnsButton
                showLabel
                columns={columns}
                hiddenColumns={hidden}
                setHiddenColumns={setHidden}
                tableButtonProps={{ command: true }}
              />
              <STableFilterButton
                rounded
                text={tags.length ? `Filtros (${tags.length})` : 'Filtros'}
                tableButtonProps={{ command: true }}
              >
                <Box
                  sx={{
                    p: 8,
                    width: 400,
                    maxWidth: 'calc(100vw - 64px)',
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <TextField
                    select
                    label="Status do modelo"
                    fullWidth
                    value={status}
                    onChange={(event) => {
                      setStatus(event.target.value);
                      setPage(1);
                    }}
                  >
                    <MenuItem value="all">Todos</MenuItem>
                    <MenuItem value="ACTIVE">Ativos</MenuItem>
                    <MenuItem value="INACTIVE">Inativos</MenuItem>
                  </TextField>
                  <Box
                    component="fieldset"
                    sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}
                  >
                    <Typography
                      component="legend"
                      sx={{ color: 'text.primary', mb: 4 }}
                    >
                      Classificações do modelo
                    </Typography>
                    <Typography
                      sx={{ color: 'text.secondary', fontSize: 12, mb: 4 }}
                    >
                      Sem seleção, todos os modelos são exibidos. Ao selecionar,
                      o modelo deve atender a todas as tags marcadas.
                    </Typography>
                    <Box
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                        gap: 3,
                      }}
                    >
                      {getDocumentModelClassificationsForType(
                        type as DocumentTypeEnum,
                      ).map(({ value, label }) => (
                        <FormControlLabel
                          key={value}
                          disabled={!!classificationDisabledReason(value)}
                          title={classificationDisabledReason(value)}
                          sx={{
                            m: 0,
                            '& .MuiFormControlLabel-label': {
                              color: 'text.primary',
                            },
                          }}
                          label={label}
                          control={
                            <ModelCheckbox
                              size="small"
                              checked={tags.includes(value)}
                              onChange={() => {
                                setTags(
                                  toggleDocumentModelClassificationFilter(
                                    tags,
                                    value,
                                    type as DocumentTypeEnum,
                                  ),
                                );
                                setPage(1);
                              }}
                            />
                          }
                        />
                      ))}
                    </Box>
                  </Box>
                  <SActionButton
                    disabled={!tags.length && status === 'all'}
                    onClick={() => {
                      setTags([]);
                      setStatus('all');
                      setPage(1);
                    }}
                  >
                    Limpar filtros
                  </SActionButton>
                </Box>
              </STableFilterButton>
            </Box>
            {onCreate && (
              <SActionButton
                appearance="brand-icon"
                startIcon={<Add />}
                onClick={onCreate}
              >
                Adicionar
              </SActionButton>
            )}
          </STableSearchContent>
        </STableSearch>
      </Box>
      <STable
        table={table}
        data={data}
        isLoadingMore={isLoading}
        renderHeader={(headers) => (
          <STableHeader sx={{ ...outlinedTableHeaderSx, px: '20px' }}>
            {headers}
          </STableHeader>
        )}
        renderBody={({ data: rows, rows: renderers }) => (
          <STableBody
            rows={rows}
            renderRow={(row) => (
              <STableRow
                key={row.id}
                clickable={!row.disabledReason}
                aria-disabled={!!row.disabledReason}
                title={row.disabledReason}
                role="button"
                tabIndex={row.disabledReason ? -1 : 0}
                aria-label={`Abrir modelo ${row.name}`}
                onClick={() => { if (!row.disabledReason) onOpen(row); }}
                onKeyDown={(event) => {
                  if (!row.disabledReason && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    onOpen(row);
                  }
                }}
                minHeight={48}
                sx={{
                  ...outlinedTableRowSx,
                  opacity: row.disabledReason ? 0.6 : 1,
                  borderRadius: '24px',
                  px: '20px',
                  py: '16px',
                  '& > *': { minWidth: 0 },
                }}
              >
                {renderers.map((render) => render(row))}
                {row.disabledReason && <Typography sx={{ gridColumn: '1 / -1', color: 'text.secondary', fontSize: 12 }}>{row.disabledReason}</Typography>}
              </STableRow>
            )}
          />
        )}
      />
      <STablePagination
        isLoading={isLoading}
        total={filtered.length}
        limit={pageLimit}
        page={safePage}
        setPage={setPage}
        pageSizeOptions={pageSizeOptions}
        onPageSizeChange={createPageSizeChangeHandler(({ page }) =>
          setPage(page || 1),
        )}
      />
    </Box>
  );
}
