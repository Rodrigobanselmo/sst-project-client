import { FC, useState } from 'react';

import { BoxProps } from '@mui/material';
import {
  STable,
  STableBody,
  STableHeader,
  STableHRow,
  STableRow,
} from 'components/atoms/STable';
import IconButtonRow from 'components/atoms/STable/components/Rows/IconButtonRow';
import TextIconRow from 'components/atoms/STable/components/Rows/TextIconRow';
import STablePagination from 'components/atoms/STable/components/STablePagination';
import STableSearch from 'components/atoms/STable/components/STableSearch';
import STableTitle from 'components/atoms/STable/components/STableTitle';
import { useAuthShow } from 'components/molecules/SAuthShow';
import { initialEditDocumentModelState } from 'components/organisms/modals/ModalEditDocumentModel/hooks/useEditDocumentModel';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import { DocumentTypeEnum } from 'project/enum/document.enums';
import { PermissionEnum } from 'project/enum/permission.enum';
import { StatusEnum } from 'project/enum/status.enum';

import { SCopyIcon } from 'assets/icons/SCopyIcon';
import EditIcon from 'assets/icons/SEditIcon';

import { documentTypeMap } from 'core/constants/maps/document-type.map';
import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import { IDocumentModel } from 'core/interfaces/api/IDocumentModel';
import {
  IQueryDocumentModels,
  useQueryDocumentModels,
} from 'core/services/hooks/queries/useQueryDocumentModels/useQueryDocumentModels';
import { dateToString } from 'core/utils/date/date-format';

import { DocumentModelClassificationChips } from './DocumentModelClassificationChips';
import { DocumentModelDuplicateDialog } from './DocumentModelDuplicateDialog';

export const DocumentModelTable: FC<
  { children?: any } & BoxProps & {
      rowsPerPage?: number;
      onSelectData?: (group: IDocumentModel) => void;
      hideTitle?: boolean;
      companyId?: string;
      title?: string;
      query?: IQueryDocumentModels;
      emptyMessage?: string;
    }
> = ({
  rowsPerPage = 12,
  title,
  onSelectData,
  hideTitle,
  companyId,
  query,
  emptyMessage,
  children,
}) => {
  const { handleSearchChange, search, page, setPage } = useTableSearchAsync();

  const {
    data: documentModel,
    isLoading: loadGroup,
    count,
  } = useQueryDocumentModels(
    page,
    // Admin status filter drives showInactive/status via `query`.
    // Do not force showInactive here — operational callers must stay ACTIVE-only.
    { search, ...query },
    rowsPerPage,
    companyId,
  );

  const isSelect = !!onSelectData;
  const { isAuthSuccess } = useAuthShow();
  const canCreateDocumentModel = isAuthSuccess({
    permissions: [PermissionEnum.DOCUMENT_MODEL],
    cruds: 'c',
  });
  const [duplicateSource, setDuplicateSource] = useState<IDocumentModel | null>(
    null,
  );

  const { onStackOpenModal } = useModal();

  const onAddModel = () => {
    onStackOpenModal(ModalEnum.DOCUMENT_MODEL_EDIT_DATA, {
      type: DocumentTypeEnum.PGR,
      companyId,
    } as typeof initialEditDocumentModelState);
  };

  const onSelectRow = (documentModel: IDocumentModel) => {
    if (isSelect) {
      onSelectData(documentModel);
    } else onEditModel(documentModel);
  };

  const onEditModel = (documentModel: IDocumentModel) => {
    const typeLabel =
      documentTypeMap[documentModel.type]?.content || 'Documento';
    onStackOpenModal(ModalEnum.DOCUMENT_MODEL_EDIT_DATA, {
      id: documentModel.id,
      title: `Modelo Documento ${typeLabel}`,
      companyId: documentModel.companyId,
    } as typeof initialEditDocumentModelState);
  };

  const onDuplicateModel = (documentModel: IDocumentModel) => {
    setDuplicateSource(documentModel);
  };

  const header: (BoxProps & { text: string; column: string })[] = [
    { text: 'Nome', column: 'minmax(220px, 1fr)' },
    { text: 'Descrição', column: 'minmax(240px, 1.6fr)' },
    { text: 'Classificações', column: 'minmax(140px, 220px)' },
    { text: 'Tipo', column: '100px' },
    { text: 'Criação', column: 'minmax(100px, 130px)' },
    { text: 'Status', column: '150px' },
    { text: 'Editar', column: '50px' },
    ...(canCreateDocumentModel && !isSelect
      ? [{ text: 'Duplicar', column: '50px' }]
      : []),
  ];

  return (
    <>
      <>
        {!hideTitle && (
          <STableTitle>{title || 'Modelos de Documentos'}</STableTitle>
        )}
        <STableSearch
          glass
          roundedActions
          onAddClick={onAddModel}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        {children}
      </>
      <STable
        loading={loadGroup}
        rowsNumber={rowsPerPage}
        columns={header.map(({ column }) => column).join(' ')}
      >
        <STableHeader>
          {header.map(({ text, ...props }) => (
            <STableHRow key={text} {...props}>
              {text}
            </STableHRow>
          ))}
        </STableHeader>
        <STableBody<(typeof documentModel)[0]>
          rowsData={documentModel}
          hideLoadMore
          rowsInitialNumber={rowsPerPage}
          contentEmpty={emptyMessage}
          renderRow={(row) => {
            return (
              <STableRow
                onClick={() => onSelectRow(row)}
                clickable
                key={row.id}
                status={
                  row.status === StatusEnum.INACTIVE || row.status == 'CANCELED'
                    ? 'inactive'
                    : undefined
                }
              >
                <TextIconRow
                  text={row.name}
                  lineNumber={3}
                  tooltipTitle={row.name}
                  tooltipProps={{ minLength: 0 }}
                />
                <TextIconRow text={row?.description?.trim()} />
                <DocumentModelClassificationChips
                  classifications={row.classifications}
                />
                <TextIconRow text={documentTypeMap[row.type]?.content} />
                <TextIconRow text={`${dateToString(row.created_at)}`} />
                <StatusSelect
                  large
                  sx={{ maxWidth: '100px' }}
                  selected={row.status}
                  statusOptions={[]}
                />
                <IconButtonRow
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditModel(row);
                  }}
                  tooltipTitle="Editar"
                  icon={<EditIcon />}
                />
                {canCreateDocumentModel && !isSelect && (
                  <IconButtonRow
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateModel(row);
                    }}
                    tooltipTitle="Duplicar modelo"
                    icon={<SCopyIcon />}
                  />
                )}
              </STableRow>
            );
          }}
        />
      </STable>
      <STablePagination
        mt={2}
        registersPerPage={rowsPerPage}
        totalCountOfRegisters={loadGroup ? undefined : count}
        currentPage={page}
        onPageChange={setPage}
      />
      <DocumentModelDuplicateDialog
        source={duplicateSource}
        onClose={() => setDuplicateSource(null)}
      />
    </>
  );
};
