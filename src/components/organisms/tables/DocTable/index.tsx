import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { RiskEditorSection } from 'components/molecules/RiskEditorSection';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';

import ReplayOutlined from '@mui/icons-material/ReplayOutlined';
import VerifiedIcon from '@mui/icons-material/Verified';
import { Box, BoxProps, FormControl, MenuItem, Select } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import { alpha } from '@mui/material/styles';
import { STableColumnsButton } from '@v2/components/organisms/STable/addons/addons-table/STableSearch/components/STableButton/components/STableColumnsButton/STableColumnsButton';
import {
  brandIdentityFillSx,
  brandIdentityToolbarAddSx,
  BRAND_IDENTITY_TOOLBAR_ACTION_HEIGHT,
  tableUtilityPillButtonProps,
} from 'configs/theme/brand-identity-fill';
import SFlex from 'components/atoms/SFlex';
import {
  STable,
  STableBody,
  STableHeader,
  STableHRow,
  STableRow,
} from 'components/atoms/STable';
import IconButtonRow from 'components/atoms/STable/components/Rows/IconButtonRow';
import TextIconRow from 'components/atoms/STable/components/Rows/TextIconRow';
import { STableButton } from 'components/atoms/STable/components/STableButton';
import { STablePagination } from '@v2/components/organisms/STable/addons/addons-table/STablePagination/STablePagination';
import STableSearch from 'components/atoms/STable/components/STableSearch';
import { STagButton } from 'components/atoms/STagButton';
import SText from 'components/atoms/SText';
import { CompanyFlowTableSection } from 'components/organisms/main/CompanyFlow/CompanyFlowTableSection';
import { initialMainDocState } from 'components/organisms/modals/ModalAddDocVersion/hooks/useMainActions';
import {
  filterOfficialVersionsBySeries,
  filterUnofficialVersions,
  formatRevisionDisplayLabel,
  getDocumentVersionFamilyLabel,
  getOfficialDeleteTooltip,
  isLatestOfficialVersionInSeries,
  isOfficialDocumentVersion,
  isPromoteToOfficialEnabledForDocumentType,
  isUnofficialDocumentVersion,
  resolveOfficialRevisionSeries,
  validatePromoteTestToOfficial,
} from 'components/organisms/modals/ModalAddDocVersion/helpers/document-version.helpers';
import { resolveRegenerateProfessionals } from 'components/organisms/modals/ModalAddDocVersion/helpers/document-generation-professionals.helpers';
import { ModalAddRiskGroup } from 'components/organisms/modals/ModalAddRiskGroup';
import { ModalSelectDocPgr } from 'components/organisms/modals/ModalSelectDocPgr';
import { ModalShowHierarchyTree } from 'components/organisms/modals/ModalShowHierarchyTree';
import { ModalViewDocDownload } from 'components/organisms/modals/ModalViewDocDownloads';
import { initialViewDocDownloadState } from 'components/organisms/modals/ModalViewDocDownloads/hooks/useModalViewDocDownload';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import { TableSortColumnHeader } from 'components/organisms/tables/common/TableSortColumnHeader';
import dayjs from 'dayjs';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { StatusEnum } from 'project/enum/status.enum';

import SDownloadIcon from 'assets/icons/SDownloadIcon';
import { SDeleteIcon } from 'assets/icons/SDeleteIcon';
import { SReloadIcon } from 'assets/icons/SReloadIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { QueryEnum } from 'core/enums/query.enums';
import { useGetCompanyId } from 'core/hooks/useGetCompanyId';
import { useAccess } from 'core/hooks/useAccess';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import { IRiskDocument } from 'core/interfaces/api/IRiskData';
import {
  IQueryDocVersion,
  useQueryDocVersions,
} from 'core/services/hooks/queries/useQueryDocVersions/useQueryDocVersions';
import { useMutDeleteDocVersion } from 'core/services/hooks/mutations/checklist/documentData/useMutDeleteDocVersion/useMutDeleteDocVersion';
import { useMutPromoteTestToOfficialDocumentVersion } from 'core/services/hooks/mutations/checklist/documentData/useMutPromoteTestToOfficialDocumentVersion/useMutPromoteTestToOfficialDocumentVersion';
import { useMutResetOfficialSeries } from 'core/services/hooks/mutations/checklist/documentData/useMutResetOfficialSeries/useMutResetOfficialSeries';
import { useMutResetUnofficialVersions } from 'core/services/hooks/mutations/checklist/documentData/useMutResetUnofficialVersions/useMutResetUnofficialVersions';
import { useQueryDocumentData } from 'core/services/hooks/queries/useQueryDocumentData/useQueryDocumentData';
import { queryClient } from 'core/services/queryClient';

import { useConfirmationModal } from '@v2/components/organisms/SModal/hooks/useConfirmationModal';

import {
  compareDocVersions,
  DOC_VERSIONS_FETCH_LIMIT,
  filterDocsByFamily,
  isTestDownloadExpired,
} from './docTable.helpers';
import {
  DEFAULT_DOC_VERSIONS_PAGE_SIZE,
  DOC_VERSIONS_TABLE_PAGE_SIZES,
  isAllowedDocVersionsPageSize,
  loadDocVersionsFamilyFilter,
  loadDocVersionsPageSize,
  loadDocVersionsSort,
  loadHiddenDocVersionsColumns,
  saveDocVersionsFamilyFilter,
  saveDocVersionsPageSize,
  saveDocVersionsSort,
  saveHiddenDocVersionsColumns,
  StoredDocVersionsSort,
} from './docTable.storage';
import {
  DocTableColumnId,
  DocTableFamilyFilter,
  DocTableSortBy,
} from './docTable.types';

type ColumnDef = {
  id: DocTableColumnId;
  column: string;
  label: string;
  sortField?: DocTableSortBy;
  justifyContent?: BoxProps['justifyContent'];
};

const FAMILY_FILTER_LABELS: Record<DocTableFamilyFilter, string> = {
  all: 'Todos',
  test: 'Teste',
  official: 'Oficial',
};

const pgrResetInteractPaint = {
  filter: 'none',
  ...brandIdentityFillSx,
  '& .MuiSvgIcon-root, & .MuiIcon-root, & svg, & .MuiBox-root': {
    color: 'primary.identityOn',
  },
} as const;

/**
 * STableButton outlined cai em MuiButton-outlinedPrimary.
 * O hover global de outlinedPrimary empata/vence `&&:hover` e mantém o
 * fill soft — por isso o reset parecia neutro no mouse.
 */
const pgrResetOperationalSx = {
  ...brandIdentityToolbarAddSx,
  '& .MuiSvgIcon-root, & .MuiIcon-root, & svg': {
    fontSize: 16,
    color: 'inherit',
  },
  '&&&:hover': pgrResetInteractPaint,
  '&&&:focus-visible': pgrResetInteractPaint,
  '&&&:active': pgrResetInteractPaint,
  '&&.MuiButton-outlinedPrimary:hover': pgrResetInteractPaint,
  '&&.MuiButton-outlinedPrimary:focus-visible': pgrResetInteractPaint,
  '&&.MuiButton-outlinedPrimary:active': pgrResetInteractPaint,
} as const;

const EXPIRED_DOWNLOAD_TOOLTIP =
  'Arquivo expirado. Use Editar revisão para regerar com base nos dados atuais do sistema.';

const PROMOTE_TO_OFFICIAL_CONFIRMATION_MESSAGE =
  'Esta ação criará uma versão oficial a partir desta versão de teste. A versão de teste será mantida. O arquivo oficial será gerado com base nas informações atuais do sistema e nos parâmetros salvos desta revisão. Deseja continuar?';

const ACTION_ICON_SLOT_SIZE = 32;

const actionIconButtonSx = {
  flexShrink: 0,
  width: ACTION_ICON_SLOT_SIZE,
  height: ACTION_ICON_SLOT_SIZE,
  mx: 0,
  svg: { fontSize: 18, color: 'grey.600' },
} as const;

const ActionIconSlotPlaceholder = () => (
  <Box
    aria-hidden
    sx={{
      width: ACTION_ICON_SLOT_SIZE,
      height: ACTION_ICON_SLOT_SIZE,
      flexShrink: 0,
    }}
  />
);

export const DocTable: FC<
  { children?: any } & BoxProps & {
      hideTitle?: boolean;
      /** Quando definido, fixa o tamanho da página e oculta o seletor. */
      rowsPerPage?: number;
      query?: Partial<IQueryDocVersion>;
      type: DocumentTypeEnum;
      workspaceId?: string;
      workspaceName?: string;
      companyFlowSticky?: boolean;
      companyFlowBelowTabs?: boolean;
    }
> = ({
  rowsPerPage: rowsPerPageProp,
  hideTitle,
  query,
  type,
  workspaceId,
  workspaceName,
  companyFlowSticky = false,
  companyFlowBelowTabs = false,
}) => {
  const { handleSearchChange, search, setSearch, page, setPage } =
    useTableSearchAsync();
  const [searchInputKey, setSearchInputKey] = useState(0);
  const [versionsExpanded, setVersionsExpanded] = useState(true);
  const [sort, setSort] = useState<StoredDocVersionsSort | null>(() =>
    loadDocVersionsSort(),
  );
  const [hiddenColumns, setHiddenColumns] = useState<
    Partial<Record<DocTableColumnId, boolean>>
  >(
    () =>
      loadHiddenDocVersionsColumns() as Partial<
        Record<DocTableColumnId, boolean>
      >,
  );
  const [familyFilter, setFamilyFilter] = useState<DocTableFamilyFilter>(() =>
    loadDocVersionsFamilyFilter(),
  );
  const [pageSize, setPageSize] = useState(() =>
    typeof rowsPerPageProp === 'number'
      ? rowsPerPageProp
      : loadDocVersionsPageSize(),
  );

  const {
    data: allDocs,
    isLoading,
    count,
    isFetching,
    isRefetching,
    refetch,
  } = useQueryDocVersions(
    1,
    {
      search,
      ...query,
      type,
    },
    DOC_VERSIONS_FETCH_LIMIT,
  );

  const { onOpenModal } = useModal();
  const { companyId } = useGetCompanyId();
  const { isMaster } = useAccess();
  const { preventDelete } = usePreventAction();
  const { showConfirmation } = useConfirmationModal();
  const deleteDocVersion = useMutDeleteDocVersion();
  const promoteTestToOfficial = useMutPromoteTestToOfficialDocumentVersion();
  const resetUnofficialVersions = useMutResetUnofficialVersions();
  const resetOfficialSeries = useMutResetOfficialSeries();

  const { data: documentData } = useQueryDocumentData({
    companyId: companyId ?? '',
    workspaceId: workspaceId ?? '',
    type,
  });

  const unofficialVersions = useMemo(
    () => filterUnofficialVersions(allDocs),
    [allDocs],
  );

  const activeOfficialVersions = useMemo(
    () =>
      filterOfficialVersionsBySeries(
        allDocs,
        documentData?.officialRevisionSeries ?? 1,
      ),
    [allDocs, documentData?.officialRevisionSeries],
  );

  const allColumnDefs: ColumnDef[] = useMemo(
    () => [
      {
        id: 'name',
        column: 'minmax(160px, 1.2fr)',
        label: 'Identificação',
        sortField: 'NAME',
      },
      {
        id: 'description',
        column: 'minmax(100px, 1fr)',
        label: 'Descrição',
        sortField: 'DESCRIPTION',
      },
      {
        id: 'workspace',
        column: 'minmax(100px, 1fr)',
        label: 'Estabelecimento',
        sortField: 'WORKSPACE',
      },
      {
        id: 'family',
        column: '90px',
        label: 'Tipo',
        sortField: 'FAMILY',
        justifyContent: 'center',
      },
      {
        id: 'version',
        column: '100px',
        label: 'Versão',
        sortField: 'VERSION',
        justifyContent: 'center',
      },
      {
        id: 'created',
        column: '110px',
        label: 'Criação',
        sortField: 'CREATED',
        justifyContent: 'center',
      },
      {
        id: 'status',
        column: 'minmax(120px, 130px)',
        label: 'Status',
        sortField: 'STATUS',
        justifyContent: 'center',
      },
      {
        id: 'actions',
        column: 'minmax(200px, 220px)',
        label: 'Download',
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
        .filter((c) => c.id !== 'actions')
        .map((c) => ({ label: c.label, value: c.id })),
    [allColumnDefs],
  );

  const gridTemplate = useMemo(
    () => visibleColumns.map((c) => c.column).join(' '),
    [visibleColumns],
  );

  const defaultSort: StoredDocVersionsSort = {
    field: 'CREATED',
    order: 'desc',
  };
  const sortForData = sort ?? defaultSort;
  const sortForHeader = sort ?? defaultSort;

  const familyFilteredDocs = useMemo(
    () => filterDocsByFamily(allDocs, familyFilter),
    [allDocs, familyFilter],
  );

  const sortedDocs = useMemo(() => {
    return [...familyFilteredDocs].sort((a, b) =>
      compareDocVersions(a, b, sortForData.field, sortForData.order),
    );
  }, [familyFilteredDocs, sortForData]);

  const totalCount = familyFilter === 'all' ? count : familyFilteredDocs.length;

  const pagedDocs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedDocs.slice(start, start + pageSize);
  }, [sortedDocs, page, pageSize]);

  useEffect(() => {
    const lastPage = Math.max(1, Math.ceil(totalCount / pageSize) || 1);
    if (page > lastPage) setPage(lastPage);
  }, [totalCount, pageSize, page, setPage]);

  const hasProcessingVersions = useMemo(
    () => allDocs.some((doc) => doc.status === StatusEnum.PROCESSING),
    [allDocs],
  );

  useEffect(() => {
    if (!hasProcessingVersions) return;

    const intervalId = window.setInterval(() => {
      refetch();
      queryClient.invalidateQueries([QueryEnum.DOCUMENT_VERSION]);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [hasProcessingVersions, refetch]);

  const getDeleteConfirmMessage = useCallback((doc: IRiskDocument) => {
    const processing = doc.status === StatusEnum.PROCESSING;
    const downloadExpired = isTestDownloadExpired(doc);

    if (processing) {
      return 'Este documento ainda está em processamento. Tem certeza que deseja excluí-lo?';
    }

    if (!downloadExpired) {
      return 'Este documento ainda está disponível para download. Tem certeza que deseja excluí-lo?';
    }

    return 'Tem certeza que deseja excluir este documento?';
  }, []);

  const handleDeleteDoc = useCallback(
    (doc: IRiskDocument) => {
      const isOfficialVersion = isOfficialDocumentVersion(doc.version);

      if (isOfficialVersion) {
        if (!isMaster) return;

        preventDelete(
          async () => {
            await deleteDocVersion
              .mutateAsync({ id: doc.id, companyId })
              .catch(() => {});
          },
          `Esta ação retirará a versão oficial da listagem e da sequência de revisões, preservando o histórico e os arquivos da emissão. A exclusão só é permitida da versão mais recente para a mais antiga.\n\nDocumento: ${doc.name}\nVersão: ${doc.version}\nRevisão: ${formatRevisionDisplayLabel(doc.version)}\nSérie oficial: ${resolveOfficialRevisionSeries(doc.officialRevisionSeries)}`,
          {
            title: 'Excluir versão oficial',
            confirmText: 'Excluir',
            tag: 'delete',
            inputConfirm: true,
            inputConfirmWord: 'EXCLUIR',
          },
        );
        return;
      }

      preventDelete(async () => {
        await deleteDocVersion
          .mutateAsync({ id: doc.id, companyId })
          .catch(() => {});
      }, getDeleteConfirmMessage(doc));
    },
    [
      companyId,
      deleteDocVersion,
      getDeleteConfirmMessage,
      isMaster,
      preventDelete,
    ],
  );

  const handleEditStatus = (_status: StatusEnum) => {
    // TODO edit checklist status
  };

  const documentMap: Record<DocumentTypeEnum, { title: string }> = {
    [DocumentTypeEnum.PGR]: {
      title: 'PGR',
    },
    [DocumentTypeEnum.PCSMO]: {
      title: 'PCMSO',
    },
    [DocumentTypeEnum.PERICULOSIDADE]: {
      title: 'PERICULOSIDADE',
    },
    [DocumentTypeEnum.LTCAT]: {
      title: 'LTCAT',
    },
    [DocumentTypeEnum.INSALUBRIDADE]: {
      title: 'INSALUBRIDADE',
    },
    [DocumentTypeEnum.FRPS]: {
      title: 'FRPS',
    },
    [DocumentTypeEnum.OTHER]: {
      title: 'Outros',
    },
  };

  const handleOpenDocModal = (doc: IRiskDocument) => {
    onOpenModal(ModalEnum.DOCUMENT_DOWNLOAD, {
      id: doc.id,
      companyId,
      workspaceId: workspaceId || doc.workspaceId || '',
      documentType: type,
    } as typeof initialViewDocDownloadState);
  };

  const onGenerateVersion = async () => {
    if (!workspaceId) return;
    onOpenModal(ModalEnum.DOCUMENT_DATA_UPSERT, {
      workspaceId,
      workspaceName: workspaceName || '',
      companyId,
      type,
    } as typeof initialMainDocState);
  };

  const handleEditVersion = useCallback(
    async (doc: IRiskDocument) => {
      if (!workspaceId || !companyId) return;
      if (!isUnofficialDocumentVersion(doc.version)) return;
      if (doc.status === StatusEnum.PROCESSING) return;

      const professionals = await resolveRegenerateProfessionals({
        companyId,
        generationSnapshot: doc.generationSnapshot,
        documentProfessionals: documentData?.professionals,
      });

      onOpenModal(ModalEnum.DOCUMENT_DATA_UPSERT, {
        regenerateVersionId: doc.id,
        lockedVersion: doc.version,
        workspaceId,
        workspaceName: workspaceName || doc.workspaceName || '',
        companyId,
        type,
        name: doc.name,
        doc_description: doc.description,
        documentDate: doc.documentDate,
        approvedBy: doc.approvedBy || documentData?.approvedBy,
        elaboratedBy: doc.elaboratedBy || documentData?.elaboratedBy,
        revisionBy: doc.revisionBy || documentData?.revisionBy,
        coordinatorBy:
          doc.generationSnapshot?.coordinatorBy ?? documentData?.coordinatorBy,
        modelId: doc.generationSnapshot?.modelId ?? documentData?.modelId,
        model: documentData?.model,
        generationSnapshot: doc.generationSnapshot,
        professionals,
        json: {
          ...(documentData?.json || {}),
          ...(doc.generationSnapshot?.json || {}),
          ...(doc.generationSnapshot?.legalResponsibleBy
            ? { legalResponsibleBy: doc.generationSnapshot.legalResponsibleBy }
            : {}),
        },
        versionFamily: 'test',
        downloadExpired: isTestDownloadExpired(doc),
      } as unknown as typeof initialMainDocState);
    },
    [
      companyId,
      documentData?.approvedBy,
      documentData?.coordinatorBy,
      documentData?.elaboratedBy,
      documentData?.json,
      documentData?.model,
      documentData?.modelId,
      documentData?.professionals,
      documentData?.revisionBy,
      onOpenModal,
      type,
      workspaceId,
      workspaceName,
    ],
  );

  const handlePromoteToOfficial = useCallback(
    async (doc: IRiskDocument) => {
      if (!companyId || !isPromoteToOfficialEnabledForDocumentType(type))
        return;
      if (!isUnofficialDocumentVersion(doc.version)) return;
      if (doc.status === StatusEnum.PROCESSING) return;

      const validation = validatePromoteTestToOfficial(
        doc.version,
        activeOfficialVersions,
      );

      if (validation.allowed === false) return;

      const confirmed = await showConfirmation({
        title: 'Converter em oficial',
        message: PROMOTE_TO_OFFICIAL_CONFIRMATION_MESSAGE,
        confirmText: 'Continuar',
        cancelText: 'Cancelar',
        variant: 'warning',
      });

      if (!confirmed) return;

      await promoteTestToOfficial
        .mutateAsync({
          documentVersionId: doc.id,
          companyId,
        })
        .catch(() => {});
    },
    [
      activeOfficialVersions,
      companyId,
      promoteTestToOfficial,
      showConfirmation,
      type,
    ],
  );

  const handleResetUnofficialVersions = useCallback(() => {
    if (!documentData?.id || !companyId) return;

    const versionLabels = unofficialVersions
      .map((doc) => doc.version)
      .join(', ');

    preventDelete(
      async () => {
        await resetUnofficialVersions
          .mutateAsync({
            companyId,
            documentDataId: documentData.id,
          })
          .catch(() => {});
      },
      `As versões de teste (${versionLabels}) serão excluídas permanentemente, incluindo anexos.\n\nA próxima versão sugerida voltará para 0.0.0.`,
      {
        title: 'Reiniciar versões de teste?',
        confirmText: 'Reiniciar',
        tag: 'delete',
        inputConfirm: true,
      },
    );
  }, [
    companyId,
    documentData?.id,
    preventDelete,
    resetUnofficialVersions,
    unofficialVersions,
  ]);

  const handleResetOfficialSeries = useCallback(async () => {
    if (!documentData?.id || !companyId) return;

    const confirmed = await showConfirmation({
      title: 'Iniciar nova série oficial?',
      message: `As versões oficiais atuais (${activeOfficialVersions
        .map((doc) => doc.version)
        .join(
          ', ',
        )}) permanecerão preservadas na lista.\n\nA próxima versão oficial sugerida voltará para 1.0.0 em uma nova série, sem misturar a tabela de revisões com a série anterior.`,
      confirmText: 'Reiniciar série',
      cancelText: 'Cancelar',
      variant: 'warning',
    });

    if (!confirmed) return;

    await resetOfficialSeries
      .mutateAsync({
        companyId,
        documentDataId: documentData.id,
      })
      .catch(() => {});
  }, [
    activeOfficialVersions,
    companyId,
    documentData?.id,
    resetOfficialSeries,
    showConfirmation,
  ]);

  const onSort = useCallback(
    (field: DocTableSortBy, order: 'asc' | 'desc') => {
      const next = { field, order };
      setSort(next);
      saveDocVersionsSort(next);
      setPage(1);
    },
    [setPage],
  );

  const onClearTablePreferences = useCallback(() => {
    setSort(null);
    saveDocVersionsSort(null);
    setHiddenColumns({});
    saveHiddenDocVersionsColumns({});
    setFamilyFilter('all');
    saveDocVersionsFamilyFilter('all');
    setSearch('');
    setSearchInputKey((k) => k + 1);
    setPage(1);
    if (typeof rowsPerPageProp !== 'number') {
      setPageSize(DEFAULT_DOC_VERSIONS_PAGE_SIZE);
      saveDocVersionsPageSize(DEFAULT_DOC_VERSIONS_PAGE_SIZE);
    }
  }, [rowsPerPageProp, setPage, setSearch]);

  const onHideColumn = useCallback((id: DocTableColumnId) => {
    setHiddenColumns((prev) => {
      const next = { ...prev, [id]: true };
      saveHiddenDocVersionsColumns(next);
      return next;
    });
  }, []);

  const setHiddenColumnsFromPicker = useCallback(
    (next: Record<DocTableColumnId, boolean>) => {
      setHiddenColumns(next);
      saveHiddenDocVersionsColumns(next);
    },
    [],
  );

  const onRegistersPerPageChange = useCallback(
    (size: number) => {
      if (!isAllowedDocVersionsPageSize(size)) return;
      setPageSize(size);
      saveDocVersionsPageSize(size);
      setPage(1);
    },
    [setPage],
  );

  const onFamilyFilterChange = useCallback(
    (event: SelectChangeEvent<DocTableFamilyFilter>) => {
      const value = event.target.value as DocTableFamilyFilter;
      setFamilyFilter(value);
      saveDocVersionsFamilyFilter(value);
      setPage(1);
    },
    [setPage],
  );

  const renderCell = (col: ColumnDef, row: IRiskDocument) => {
    const processing = row.status === StatusEnum.PROCESSING;
    const isOfficialVersion = isOfficialDocumentVersion(row.version);
    const downloadExpired = isTestDownloadExpired(row);
    const supportsPromoteToOfficial =
      isPromoteToOfficialEnabledForDocumentType(type);
    const promoteValidation =
      supportsPromoteToOfficial && !isOfficialVersion
        ? validatePromoteTestToOfficial(row.version, activeOfficialVersions)
        : null;
    const canPromote = promoteValidation?.allowed === true;
    const promoteBlockedReason =
      promoteValidation && promoteValidation.allowed === false
        ? promoteValidation.reason
        : undefined;

    switch (col.id) {
      case 'name':
        return (
          <TextIconRow
            key="name"
            color="text.primary"
            text={row.name || '--'}
          />
        );
      case 'description':
        return (
          <TextIconRow
            color="text.secondary"
            key="description"
            text={row.description || '--'}
            lineNumber={1}
          />
        );
      case 'workspace':
        return (
          <TextIconRow
            color="text.secondary"
            key="workspace"
            text={row.workspaceName || '--'}
            lineNumber={1}
            tooltipTitle={row.workspaceName || '--'}
            tooltipProps={{ minLength: 1 }}
          />
        );
      case 'family':
        return (
          <TextIconRow
            color="text.secondary"
            key="family"
            text={getDocumentVersionFamilyLabel(row.version)}
            justifyContent="center"
            textProps={
              isOfficialVersion
                ? {
                    sx: {
                      fontWeight: 600,
                      color: 'primary.main',
                    },
                  }
                : undefined
            }
          />
        );
      case 'version':
        return (
          <TextIconRow
            color="text.secondary"
            key="version"
            text={formatRevisionDisplayLabel(row.version)}
            justifyContent="center"
          />
        );
      case 'created':
        return (
          <TextIconRow
            color="text.secondary"
            key="created"
            text={dayjs(row.created_at).format('DD/MM/YYYY')}
            justifyContent="center"
          />
        );
      case 'status':
        return (
          <StatusSelect
            key="status"
            large
            sx={{
              minWidth: '110px',
              maxWidth: '130px',
              borderRadius: '999px',
              boxShadow: 'none',
            }}
            selected={row.status}
            loading={processing}
            statusOptions={[]}
            disabled
            handleSelectMenu={(option) => handleEditStatus(option.value)}
          />
        );
      case 'actions': {
        const showTestVersionActions = !isOfficialVersion;
        const supportsPromoteToOfficial =
          isPromoteToOfficialEnabledForDocumentType(type);
        const isLatestOfficialInSeries = isLatestOfficialVersionInSeries(
          row,
          allDocs,
        );
        const canDeleteOfficial =
          isMaster && isOfficialVersion && isLatestOfficialInSeries;
        const deleteDisabled = isOfficialVersion
          ? !canDeleteOfficial ||
            (deleteDocVersion.isLoading &&
              deleteDocVersion.variables?.id === row.id)
          : deleteDocVersion.isLoading &&
            deleteDocVersion.variables?.id === row.id;

        return (
          <SFlex
            key="actions"
            align="center"
            className="table-row-box"
            sx={{
              display: 'grid',
              width: '100%',
              pr: 1,
              gap: 1,
              alignItems: 'center',
              justifyContent: 'flex-end',
              gridTemplateColumns: supportsPromoteToOfficial
                ? `auto ${ACTION_ICON_SLOT_SIZE}px ${ACTION_ICON_SLOT_SIZE}px ${ACTION_ICON_SLOT_SIZE}px`
                : showTestVersionActions
                  ? `auto ${ACTION_ICON_SLOT_SIZE}px ${ACTION_ICON_SLOT_SIZE}px`
                  : `auto ${ACTION_ICON_SLOT_SIZE}px`,
            }}
          >
            <STagButton
              text="Baixar"
              onClick={() => handleOpenDocModal(row)}
              large
              disabled={processing || downloadExpired}
              tooltipTitle={
                downloadExpired ? EXPIRED_DOWNLOAD_TOOLTIP : undefined
              }
              icon={SDownloadIcon}
              sx={{
                flexShrink: 0,
                justifySelf: 'end',
                borderRadius: '999px',
                boxShadow: 'none',
              }}
            />
            {(supportsPromoteToOfficial || showTestVersionActions) &&
              (showTestVersionActions ? (
                <IconButtonRow
                  icon={<SReloadIcon />}
                  tooltipTitle={
                    processing ? 'Revisão em processamento' : 'Editar revisão'
                  }
                  sx={actionIconButtonSx}
                  disabled={processing}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditVersion(row);
                  }}
                />
              ) : supportsPromoteToOfficial ? (
                <ActionIconSlotPlaceholder />
              ) : null)}
            {supportsPromoteToOfficial &&
              (showTestVersionActions ? (
                <IconButtonRow
                  icon={<VerifiedIcon />}
                  tooltipTitle={
                    processing
                      ? 'Revisão em processamento'
                      : canPromote
                        ? 'Converter em oficial'
                        : promoteBlockedReason || 'Conversão indisponível'
                  }
                  sx={{
                    ...actionIconButtonSx,
                    svg: {
                      fontSize: 18,
                      color: canPromote ? 'primary.main' : 'grey.400',
                    },
                  }}
                  disabled={
                    processing ||
                    !canPromote ||
                    (promoteTestToOfficial.isLoading &&
                      promoteTestToOfficial.variables?.documentVersionId ===
                        row.id)
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePromoteToOfficial(row);
                  }}
                />
              ) : (
                <ActionIconSlotPlaceholder />
              ))}
            <IconButtonRow
              icon={<SDeleteIcon />}
              tooltipTitle={getOfficialDeleteTooltip({
                isOfficial: isOfficialVersion,
                isMaster,
                isLatestInSeries: isLatestOfficialInSeries,
              })}
              sx={actionIconButtonSx}
              disabled={deleteDisabled}
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteDoc(row);
              }}
            />
          </SFlex>
        );
      }
      default:
        return null;
    }
  };

  const tableChrome = (
    <RiskEditorSection
      title={
        hideTitle ? 'Versões' : `Versões (${documentMap[type]?.title || type})`
      }
      expanded={versionsExpanded}
      onExpandedChange={setVersionsExpanded}
      toolbarInline={!versionsExpanded}
      toolbarBelowTitle={versionsExpanded}
      toolbar={
        <Box
          sx={{
            width: '100%',
            '&&&& button:not([data-doc-add])': {
              borderRadius: '999px',
              minHeight: 32,
              borderColor: 'divider',
              backgroundColor: 'background.paper',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          <STableSearch
            mb={0}
            autoFocus={false}
            boxProps={{ sx: { width: { xs: 200, md: 340 }, flexShrink: 0 } }}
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
            key={searchInputKey}
            onChange={(e) => handleSearchChange(e.target.value)}
            identitySquareActions
            pinToolbarWithFilter
            onReloadClick={() => {
              refetch();
              queryClient.invalidateQueries([QueryEnum.DOCUMENT_VERSION]);
            }}
            loadingReload={isLoading || isFetching || isRefetching}
            toolbarAfterAdd={
              <>
                <STableColumnsButton<DocTableColumnId>
                  showLabel
                  rounded
                  columns={columnPickerItems}
                  hiddenColumns={
                    hiddenColumns as Record<DocTableColumnId, boolean>
                  }
                  setHiddenColumns={setHiddenColumnsFromPicker}
                  tableButtonProps={tableUtilityPillButtonProps}
                />
                <FormControl size="small" sx={{ minWidth: 130, ml: 2 }}>
                  <Select
                    value={familyFilter}
                    onChange={onFamilyFilterChange}
                    displayEmpty
                    sx={{
                      borderRadius: '999px',
                      backgroundColor: 'background.paper',
                      '& fieldset': { borderColor: 'divider' },
                      height: BRAND_IDENTITY_TOOLBAR_ACTION_HEIGHT,
                      fontSize: 13,
                      '& .MuiSelect-select': { py: 0.5 },
                    }}
                  >
                    <MenuItem value="all">
                      Tipo: {FAMILY_FILTER_LABELS.all}
                    </MenuItem>
                    <MenuItem value="test">
                      Tipo: {FAMILY_FILTER_LABELS.test}
                    </MenuItem>
                    <MenuItem value="official">
                      Tipo: {FAMILY_FILTER_LABELS.official}
                    </MenuItem>
                  </Select>
                </FormControl>
              </>
            }
            toolbarBeforeFilter={
              <SActionButton
                data-doc-add
                appearance="brand-heavy"
                size="small"
                onClick={() => onGenerateVersion()}
              >
                + Adicionar
              </SActionButton>
            }
            toolbarAfterReload={
              workspaceId && documentData?.id ? (
                <>
                  <STableButton
                    tooltip="Reiniciar versões de teste"
                    text="Reset teste"
                    icon={ReplayOutlined}
                    onClick={handleResetUnofficialVersions}
                    loading={resetUnofficialVersions.isLoading}
                    disabled={unofficialVersions.length === 0}
                    variant="outlined"
                    color="transparent"
                    iconColor="inherit"
                    sx={pgrResetOperationalSx}
                  />
                  <STableButton
                    tooltip={
                      activeOfficialVersions.length === 0
                        ? 'Não há versões oficiais na série atual. O reset inicia uma nova série e não exclui arquivos de séries anteriores.'
                        : 'Iniciar nova série oficial, preservando os arquivos existentes'
                    }
                    text="Reset oficial"
                    icon={ReplayOutlined}
                    onClick={handleResetOfficialSeries}
                    loading={resetOfficialSeries.isLoading}
                    disabled={activeOfficialVersions.length === 0}
                    variant="outlined"
                    color="transparent"
                    iconColor="inherit"
                    sx={pgrResetOperationalSx}
                  />
                </>
              ) : undefined
            }
          />
        </Box>
      }
    />
  );

  const tableHeader = (
    <STableHeader
      sx={{
        mt: 8,
        mb: 0,
        pb: 2,
        borderBottom: companyFlowSticky ? 0 : '1px solid',
        borderColor: 'divider',
        '&& > div, && .MuiTypography-root, && .table-row-text': {
          color: 'text.primary',
          fontWeight: 700,
        },
      }}
    >
      {visibleColumns.map((col) =>
        col.id === 'actions' ? (
          <STableHRow key={col.id} justifyContent={col.justifyContent}>
            {col.label}
          </STableHRow>
        ) : (
          <TableSortColumnHeader<DocTableSortBy>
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
  );

  const tableBody = (
    <STableBody<IRiskDocument>
      hideLoadMore
      rowsData={pagedDocs}
      rowsInitialNumber={pageSize}
      renderRow={(row) => {
        const isOfficialRow = isOfficialDocumentVersion(row.version);

        return (
          <STableRow
            key={row.id}
            sx={(theme) => ({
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
              '&:focus-within': { borderColor: 'primary.border' },
              ...(isOfficialRow && {
                borderLeft: `3px solid ${alpha(theme.palette.primary.main, 0.35)}`,
              }),
            })}
          >
            {visibleColumns.map((col) => renderCell(col, row))}
          </STableRow>
        );
      }}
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
        total={totalCount}
        isLoading={isLoading}
        page={page}
        setPage={setPage}
        {...(typeof rowsPerPageProp !== 'number' && {
          pageSizeOptions: [...DOC_VERSIONS_TABLE_PAGE_SIZES],
          onPageSizeChange: onRegistersPerPageChange,
        })}
      />
    </Box>
  );

  const tableContent = companyFlowSticky ? (
    <CompanyFlowTableSection
      shieldRows
      chrome={tableChrome}
      columns={gridTemplate}
      loading={isLoading}
      rowsNumber={pageSize}
      header={tableHeader}
      footer={tablePagination}
      belowModuleTabs={companyFlowBelowTabs}
    >
      {tableBody}
    </CompanyFlowTableSection>
  ) : (
    <>
      {tableChrome}
      <STable columns={gridTemplate} loading={isLoading} rowsNumber={pageSize}>
        {tableHeader}
        {tableBody}
      </STable>
      {tablePagination}
    </>
  );

  return (
    <>
      {tableContent}
      <ModalAddRiskGroup />
      <ModalShowHierarchyTree />
      <ModalSelectDocPgr />
      <ModalViewDocDownload />
    </>
  );
};
