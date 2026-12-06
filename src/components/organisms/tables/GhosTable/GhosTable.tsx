import {
  riskEditorActionSx,
  riskEditorSearchSx,
} from 'configs/theme/risk-editor-action';
import { FC, useCallback, useState } from 'react';

import { Box, BoxProps, useTheme } from '@mui/material';
import SCheckBox from 'components/atoms/SCheckBox';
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
import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import { STableAddButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableAddButton/STableAddButton';
import { STableButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/STableButton';
import { STableSearchContent } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableSearchContent/STableSearchContent';
import { STableSearch as STableSearchV2 } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/STableSearch';
import {
  brandIdentityGlyphDarkSx,
  tableOperationalButtonProps,
} from 'configs/theme/brand-identity-fill';
import { CompanyFlowTableSection } from 'components/organisms/main/CompanyFlow/CompanyFlowTableSection';
import {
  GhoAddLayout,
  initialAddGhoState,
} from 'components/organisms/modals/ModalAddGHO/hooks/useAddGho';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import { StatusEnum } from 'project/enum/status.enum';
import { CharacterizationQuickCountCell } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/CharacterizationQuickCountCell';
import { CharacterizationRisksQuickCell } from '@v2/pages/companies/characterizations/components/CharacterizationTable/quick-actions/CharacterizationRisksQuickCell';

import EditIcon from 'assets/icons/SEditIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import { IGho } from 'core/interfaces/api/IGho';
import {
  IQueryGhos,
  useQueryGhos,
} from 'core/services/hooks/queries/useQueryGhos/useQueryGhos';
import { resolveGseTableOpenStep } from 'components/organisms/modals/ModalAddGHO/gse-wizard-steps';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useGseImportFlow } from './useGseImportFlow';
import { useHierarchyTypeLabels } from 'core/hooks/useHierarchyTypeLabels';
import { formatGseOfficeCountLines } from 'core/utils/gse-effective-office-membership.util';

const GHO_TABLE_PAGE_SIZES = [15, 25, 50, 100] as const;
const DEFAULT_GHO_TABLE_PAGE_SIZE = 15;

export const GhosTable: FC<
  { children?: any } & BoxProps & {
      rowsPerPage?: number;
      workspaceId?: string;
      onSelectData?: (company: IGho) => void;
      selectedData?: IGho[];
      query?: IQueryGhos;
      companyFlowSticky?: boolean;
      companyFlowBelowTabs?: boolean;
      /** Layout amplo (sem backdrop de modal) na edição/criação de GSE. */
      pageGhoLayout?: boolean;
    }
> = ({
  rowsPerPage: rowsPerPageProp,
  workspaceId,
  onSelectData,
  selectedData,
  query,
  companyFlowSticky = false,
  companyFlowBelowTabs = false,
  pageGhoLayout = false,
}) => {
  const { handleSearchChange, search, page, setPage } = useTableSearchAsync();
  const [pageSize, setPageSize] = useState(() =>
    typeof rowsPerPageProp === 'number'
      ? rowsPerPageProp
      : DEFAULT_GHO_TABLE_PAGE_SIZE,
  );

  const isSelect = !!onSelectData;
  const isDark = useTheme().palette.mode === 'dark';
  const hierarchyTypeLabels = useHierarchyTypeLabels();

  const {
    data: risks,
    isLoading: loadRisks,
    count,
  } = useQueryGhos(page, { search, workspaceId, ...query }, pageSize);

  const onRegistersPerPageChange = useCallback(
    (size: number) => {
      if (!(GHO_TABLE_PAGE_SIZES as readonly number[]).includes(size)) return;
      setPageSize(size);
      setPage(1);
    },
    [setPage],
  );

  const { companyId: destCompanyId } = useGetCompanyId();
  const { handleImportGse } = useGseImportFlow({
    destCompanyId,
    destWorkspaceId: workspaceId,
  });

  const { onStackOpenModal } = useModal();

  const handleEditStatus = (status: StatusEnum) => {
    // TODO edit checklist status
  };

  const ghoModalPayload = (
    data: Partial<typeof initialAddGhoState> = {},
  ): typeof initialAddGhoState =>
    ({
      ...initialAddGhoState,
      ...data,
      ...(pageGhoLayout && { layout: 'page' as GhoAddLayout }),
    }) as typeof initialAddGhoState;

  const onAddGHO = () => {
    onStackOpenModal(ModalEnum.GHO_ADD, ghoModalPayload());
  };

  const onEditGHO = (
    gho: IGho,
    action: 'row' | 'edit' | 'cargos' | 'risks' | 'ai' = 'edit',
  ) => {
    onStackOpenModal(
      ModalEnum.GHO_ADD,
      ghoModalPayload({
        ...(gho as any),
        initialWizardStep: resolveGseTableOpenStep(action),
      }),
    );
  };

  const onSelectRow = (risk: IGho) => {
    if (isSelect) {
      onSelectData(risk);
    } else onEditGHO(risk, 'row');
  };

  const header: (BoxProps & { text: string; column: string })[] = [
    { text: 'Nome', column: 'minmax(160px, 1fr)' },
    ...(pageGhoLayout
      ? [
          { text: 'Cargos', column: '90px', justifyContent: 'center' },
          { text: 'Riscos', column: '90px', justifyContent: 'center' },
        ]
      : []),
    { text: 'Status', column: '90px', justifyContent: 'center' },
    { text: 'Editar', column: '80px', justifyContent: 'center' },
  ];

  if (selectedData) header.unshift({ text: '', column: '15px' });

  const tableColumns = header.map(({ column }) => column).join(' ');
  const tableControls = (
    <>
      <STableSearchV2
        onSearch={handleSearchChange}
        search={search}
        inputProps={{ subVariant: 'standard', sx: riskEditorSearchSx }}
      >
        {!isSelect && (
          <STableSearchContent>
            <>
              <STableAddButton polished identityFill onClick={onAddGHO} />
              <STableButton
                onClick={handleImportGse}
                text="Importar GSE"
                tooltip="Importe um GSE existente, copiando nome, descrição e riscos diretos para este estabelecimento."
                icon={<ContentCopyOutlinedIcon sx={{ fontSize: 16 }} />}
                disabled={!workspaceId}
                {...tableOperationalButtonProps}
                buttonProps={{ sx: riskEditorActionSx }}
              />
            </>
          </STableSearchContent>
        )}
      </STableSearchV2>
    </>
  );
  const tableChrome = isSelect ? (
    tableControls
  ) : (
    <RiskEditorSection title="Grupo Similar de Exposição">
      {tableControls}
    </RiskEditorSection>
  );
  const tableHeader = (
    <STableHeader
      sx={{
        mt: 8,
        mb: companyFlowSticky ? 0 : 4,
        pb: 2,
        borderBottom: companyFlowSticky ? 0 : '2px solid',
        borderColor: 'text.primary',
        '&& > div, && .MuiTypography-root': {
          color: 'text.primary',
          fontWeight: 700,
        },
      }}
    >
      {header.map(({ text, ...props }) => (
        <STableHRow key={text} {...props}>
          {text}
        </STableHRow>
      ))}
    </STableHeader>
  );
  const tableBody = (
    <STableBody<(typeof risks)[0]>
      rowsData={risks}
      hideLoadMore
      rowsInitialNumber={pageSize}
      renderRow={(row) => (
        <STableRow
          onClick={() => onSelectRow(row)}
          tabIndex={0}
          role="group"
          aria-label={`Editar GSE: ${row.name}`}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onSelectRow(row);
            }
          }}
          clickable
          key={row.id}
          sx={{
            '&:focus-visible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: 2,
            },
            borderRadius: '999px',
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 'none',
            WebkitBoxShadow: 'none',
            px: 10,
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
          {selectedData && (
            <SCheckBox
              label=""
              checked={!!selectedData.find((exam) => exam.id === row.id)}
            />
          )}
          <TextIconRow clickable text={row.name || '-'} />
          {pageGhoLayout && (
            <CharacterizationQuickCountCell
              count={row.effectiveOfficeCount ?? 0}
              showZeroCount
              emptyTooltip="Abrir cargos do GSE"
              countTooltip={
                <Box>
                  {(row.directOfficeCount != null &&
                  row.inheritedOfficeCount != null
                    ? formatGseOfficeCountLines({
                        effectiveOfficeCount: row.effectiveOfficeCount ?? 0,
                        directOfficeCount: row.directOfficeCount,
                        inheritedOfficeCount: row.inheritedOfficeCount,
                        inheritedOfficeOrigins: row.inheritedOfficeOrigins,
                        typeLabels: hierarchyTypeLabels,
                      })
                    : [
                        (row.effectiveOfficeCount ?? 0) === 1
                          ? '1 cargo abrangido'
                          : `${row.effectiveOfficeCount ?? 0} cargos abrangidos`,
                      ]
                  ).map((line, index) => (
                    <Box key={`${index}-${line}`}>{line}</Box>
                  ))}
                  <Box>Abrir cargos do GSE</Box>
                </Box>
              }
              addTooltip="Adicionar cargo ao GSE"
              onOpen={() => onEditGHO(row, 'cargos')}
              onAdd={() => onEditGHO(row, 'cargos')}
            />
          )}
          {pageGhoLayout && (
            <CharacterizationRisksQuickCell
              count={row.riskCount ?? 0}
              countTooltip="Abrir Fatores de Riscos"
              onOpenFactors={() => onEditGHO(row, 'risks')}
              onOpenAiAnalysis={() => onEditGHO(row, 'ai')}
              aiTooltip="Analisar riscos com IA"
            />
          )}
          <StatusSelect
            large={false}
            sx={{ maxWidth: '90px', borderRadius: '999px', boxShadow: 'none' }}
            selected={'status' in row ? row.status : StatusEnum.ACTIVE}
            statusOptions={[StatusEnum.ACTIVE, StatusEnum.INACTIVE]}
            handleSelectMenu={(option) => handleEditStatus(option.value)}
            disabled
          />
          <IconButtonRow
            icon={<EditIcon />}
            sx={isDark ? brandIdentityGlyphDarkSx : undefined}
            onClick={(e) => {
              e.stopPropagation();
              onEditGHO(row, 'edit');
            }}
          />
        </STableRow>
      )}
    />
  );
  const tablePagination = (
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
      <STablePagination
        mt={2}
        limit={pageSize}
        total={count}
        isLoading={loadRisks}
        page={page}
        setPage={setPage}
        {...(typeof rowsPerPageProp !== 'number' && {
          pageSizeOptions: [...GHO_TABLE_PAGE_SIZES],
          onPageSizeChange: onRegistersPerPageChange,
        })}
      />
    </Box>
  );

  if (companyFlowSticky) {
    return (
      <CompanyFlowTableSection
        shieldRows
        dividerWidth={2}
        dividerColor="text.primary"
        chrome={tableChrome}
        columns={tableColumns}
        loading={loadRisks}
        rowsNumber={pageSize}
        header={tableHeader}
        footer={tablePagination}
        belowModuleTabs={companyFlowBelowTabs}
      >
        {tableBody}
      </CompanyFlowTableSection>
    );
  }

  return (
    <>
      {tableChrome}
      <STable columns={tableColumns} loading={loadRisks} rowsNumber={pageSize}>
        {tableHeader}
        {tableBody}
      </STable>
      {tablePagination}
    </>
  );
};
