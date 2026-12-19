import {
  editorCommandSearchSx,
  editorCommandSearchBoxSx,
} from 'components/organisms/main/CompanyFlow/RiskCommandBar';
import {
  outlinedTableHeaderSx,
  outlinedTableRowSx,
} from '@v2/components/organisms/STable/common/outlined-table.styles';
import { FC } from 'react';

import BadgeIcon from '@mui/icons-material/Badge';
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
import { initialAccessGroupState } from 'components/organisms/modals/ModalAddAccessGroup/hooks/useAddAccessGroup';
import { convertToPermissionsMap } from 'components/organisms/modals/ModalAddUsers/hooks/useAddUser';

import EditIcon from 'assets/icons/SEditIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { useModal } from 'core/hooks/useModal';
import { useTableSearchAsync } from 'core/hooks/useTableSearchAsync';
import { IAccessGroup } from 'core/interfaces/api/IAccessGroup';
import { useQueryAccessGroups } from 'core/services/hooks/queries/useQueryAccessGroups';

export const AccessGroupsTable: FC<
  { children?: any } & BoxProps & {
      hideTitle?: boolean;
      rowsPerPage?: number;
      onSelectData?: (group: IAccessGroup) => void;
    }
> = ({ rowsPerPage = 8, onSelectData, hideTitle = false }) => {
  const { handleSearchChange, search, page, setPage } = useTableSearchAsync();

  const {
    data: group,
    isLoading: loadGroup,
    count,
  } = useQueryAccessGroups(page, { search }, rowsPerPage);

  const isSelect = !!onSelectData;

  const { onOpenModal } = useModal();

  const onAddAccessGroup = () => {
    onOpenModal(ModalEnum.ACCESS_GROUP_ADD);
  };

  const onSelectRow = (group: IAccessGroup) => {
    if (isSelect) {
      onSelectData(group);
    } else onEditAccessGroup(group);
  };

  const onEditAccessGroup = (group: IAccessGroup) => {
    onOpenModal(ModalEnum.ACCESS_GROUP_ADD, {
      id: group.id,
      name: group.name,
      description: group.description,
      roles: group.roles,
      permissions: convertToPermissionsMap(group.roles, group.permissions),
      companyId: group.companyId,
    } as Partial<typeof initialAccessGroupState>);
  };

  return (
    <>
      {!isSelect && !hideTitle && (
        <STableTitle icon={BadgeIcon}>Grupo de Permissões</STableTitle>
      )}
      <STableSearch
        glass
        sx={editorCommandSearchSx}
        autoFocus={false}
        commandActions
        toolbarSx={{ flexWrap: 'wrap', gap: 6 }}
        boxProps={{ sx: editorCommandSearchBoxSx }}
        onAddClick={onAddAccessGroup}
        onChange={(e) => handleSearchChange(e.target.value)}
      />
      <STable
        loading={loadGroup}
        rowsNumber={rowsPerPage}
        columns="minmax(150px, 2fr) minmax(200px, 4fr) 100px"
      >
        <STableHeader sx={{ ...outlinedTableHeaderSx, mt: 8, mb: 4 }}>
          <STableHRow>Nome</STableHRow>
          <STableHRow>Descrição</STableHRow>
          <STableHRow justifyContent="center">Editar</STableHRow>
        </STableHeader>
        <STableBody<(typeof group)[0]>
          rowsData={group}
          hideLoadMore
          rowsInitialNumber={rowsPerPage}
          renderRow={(row) => {
            return (
              <STableRow
                onClick={() => onSelectRow(row)}
                clickable
                sx={outlinedTableRowSx}
                key={row.id}
              >
                <TextIconRow clickable text={row.name} />
                <TextIconRow clickable text={row.description} />
                <IconButtonRow
                  aria-label="Editar grupo de permissões"
                  tooltipTitle="Editar grupo de permissões"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditAccessGroup(row);
                  }}
                  icon={<EditIcon />}
                />
              </STableRow>
            );
          }}
        />
      </STable>
      <STablePagination
        sx={{
          '&& [data-pagination-item]': {
            borderRadius: '50%',
            width: 30,
            minWidth: 30,
            maxWidth: 30,
            height: 30,
            minHeight: 30,
            maxHeight: 30,
            p: 0,
            boxShadow: 'none',
          },
        }}
        mt={2}
        registersPerPage={rowsPerPage}
        totalCountOfRegisters={loadGroup ? undefined : count}
        currentPage={page}
        onPageChange={setPage}
      />
    </>
  );
};
