import { FC, ReactNode, useCallback, useState } from 'react';

import { BoxProps } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import LockResetIcon from '@mui/icons-material/LockReset';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useAuth } from 'core/contexts/AuthContext';
import { canRequestAdminPasswordReset } from 'core/utils/auth/frps-privacy-auth';
import { ResetUserPasswordDialog } from 'components/organisms/modals/ModalAddUsers/components/ResetUserPasswordDialog';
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
import { STagButton } from 'components/atoms/STagButton';
import SText from 'components/atoms/SText';
import { ModalAddAccessGroup } from 'components/organisms/modals/ModalAddAccessGroup';
import { ModalAddUsers } from 'components/organisms/modals/ModalAddUsers';
import {
  inferUserAccessScope,
  initialUserState,
  resolveUserEditRolesAndPermissions,
} from 'components/organisms/modals/ModalAddUsers/hooks/useAddUser';
import { UserAccessScopeEnum } from 'core/enums/user-access-scope.enum';
import { ModalSelectAccessGroups } from 'components/organisms/modals/ModalSelectAccessGroup';
import { StatusSelect } from 'components/organisms/tagSelects/StatusSelect';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import { useSnackbar } from 'notistack';
import { PermissionEnum } from 'project/enum/permission.enum';
import { RoleEnum } from 'project/enum/roles.enums';
import { StatusEnum } from 'project/enum/status.enum';

import { SCopyIcon } from 'assets/icons/SCopyIcon';
import SDeleteIcon from 'assets/icons/SDeleteIcon';
import EditIcon from 'assets/icons/SEditIcon';
import STeamIcon from 'assets/icons/STeamIcon';

import { ModalEnum } from 'core/enums/modal.enums';
import { RoutesEnum } from 'core/enums/routes.enums';
import { useModal } from 'core/hooks/useModal';
import { useTableSearch } from 'core/hooks/useTableSearch';
import { IUser, IUserCompany } from 'core/interfaces/api/IUser';
import { useMutInviteDelete } from 'core/services/hooks/mutations/user/useMutInviteDelete';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { useQueryInvites } from 'core/services/hooks/queries/useQueryInvites';
import { useQueryUsers } from 'core/services/hooks/queries/useQueryUsers';

const USERS_TABLE_PAGE_SIZES = [15, 25, 50, 100] as const;
const DEFAULT_USERS_TABLE_PAGE_SIZE = 15;

function getUserCompanyForTable(
  companies: IUserCompany[] | undefined,
  companyId?: string,
): IUserCompany | undefined {
  if (!companies?.length) return undefined;
  return (
    companies.find((userCompany) => userCompany.companyId === companyId) ||
    companies[0]
  );
}

function getUserProfileLabel(
  companies: IUserCompany[] | undefined,
  companyId?: string,
): string {
  return getUserCompanyForTable(companies, companyId)?.group?.name || '--';
}

export const UsersTable: FC<
  { children?: any; title?: ReactNode; hideTitle?: boolean } & Omit<
    BoxProps,
    'title'
  >
> = ({ title = 'Usuários', hideTitle = false }) => {
  const { user: actor } = useAuth();
  const [resetUser, setResetUser] = useState<IUser | null>(null);
  const { data: users, isLoading } = useQueryUsers();
  const { data: invites, isLoading: isLoadingInvites } = useQueryInvites();
  const { data: company } = useQueryCompany();

  const { enqueueSnackbar } = useSnackbar();

  const deleteInviteMut = useMutInviteDelete();
  const { onStackOpenModal } = useModal();

  const data = [...invites, ...users];
  const [pageSize, setPageSize] = useState(DEFAULT_USERS_TABLE_PAGE_SIZE);

  const { handleSearchChange, results, page, setPage } = useTableSearch({
    data,
    keys: ['name'],
    rowsPerPage: pageSize,
    limit: Math.max(data.length, 1),
  });

  const onRegistersPerPageChange = useCallback(
    (size: number) => {
      if (!(USERS_TABLE_PAGE_SIZES as readonly number[]).includes(size)) return;
      setPageSize(size);
      setPage(1);
    },
    [setPage],
  );

  const handleEditUser = (user: IUser) => {
    const userCompany = getUserCompanyForTable(user?.companies, company.id);

    const linkedCompanyIds = user.companies?.map((uc) => uc.companyId) ?? [];

    const { roles, permissions } = resolveUserEditRolesAndPermissions({
      roles: (userCompany?.roles || []) as RoleEnum[],
      permissions: userCompany?.permissions || [],
      group: userCompany?.group || null,
    });

    onStackOpenModal(ModalEnum.USER_ADD, {
      id: user.id,
      roles,
      permissions,
      status: userCompany?.status || StatusEnum.ACTIVE,
      email: user.email,
      name: user.name,
      group: userCompany?.group || null,
      company: company,
      linkedCompanyIds,
      accessScope: inferUserAccessScope(company, linkedCompanyIds),
      sendEmail: false,
    } as typeof initialUserState);
  };

  const handleDeleteInvite = (inviteId: string) => {
    deleteInviteMut.mutate(inviteId);
  };

  const handleCopy = (link: string) => {
    navigator.clipboard.writeText(link);
    enqueueSnackbar('Link copiado com sucesso', { variant: 'success' });
  };

  const getUrl = window.location;
  const baseUrl = getUrl.protocol + '//' + getUrl.host;

  return (
    <>
      {/* <SText fontSize={14} color="grey.600">
        {`${company.initials || ''} ${company.name} (${company.fantasy || ''}${
          company.unit ? ` - ${company.unit}` : ''
        })`}{' '}
      </SText> */}
      {!hideTitle && (
        <STableTitle sx={{ color: 'text.primary' }} icon={STeamIcon}>
          {title}
        </STableTitle>
      )}

      <STableSearch
        placeholder="Pesquisar pelo nome..."
        toolbarSx={{ flexWrap: 'wrap', gap: 4 }}
        toolbarAfterAdd={
          <SActionButton
            appearance="brand-heavy"
            startIcon={<AddIcon />}
            onClick={() =>
              onStackOpenModal(ModalEnum.USER_ADD, {
                company,
                companies: [company],
                accessScope: UserAccessScopeEnum.SINGLE,
              })
            }
          >
            Adicionar
          </SActionButton>
        }
        style={{ minWidth: 0, maxWidth: '100%' }}
        onChange={(e) => handleSearchChange(e.target.value)}
      />
      <STable
        loading={isLoading || isLoadingInvites}
        rowsNumber={pageSize}
        columns="minmax(160px, 4fr) minmax(140px, 2fr) 180px minmax(180px, 3fr) 90px 80px"
      >
        <STableHeader
          sx={{
            mt: 8,
            mb: 4,
            pb: 2,
            borderBottom: '2px solid',
            borderColor: 'text.primary',
            '&& > div, && .MuiTypography-root, && .table-row-text': {
              color: 'text.primary',
              fontWeight: 700,
            },
          }}
        >
          <STableHRow>Nome</STableHRow>
          <STableHRow>Perfil</STableHRow>
          <STableHRow>Acesso</STableHRow>
          <STableHRow>Email</STableHRow>
          <STableHRow justifyContent="center">Status</STableHRow>
          <STableHRow justifyContent="center">Editar</STableHRow>
        </STableHeader>
        <STableBody<(typeof data)[0]>
          key={pageSize}
          rowsData={results}
          rowsInitialNumber={pageSize}
          hideLoadMore
          renderRow={(row) => {
            const userCompany =
              'companies' in row
                ? getUserCompanyForTable(row.companies, company.id)
                : undefined;
            const targetRoles = userCompany?.group?.roles?.length
              ? userCompany.group.roles
              : userCompany?.roles;
            const canReset =
              'companies' in row &&
              canRequestAdminPasswordReset({
                actorRoles: actor?.roles,
                actorUserId: actor?.id,
                targetUserId: row.id,
                targetRoles,
              });
            return (
              <STableRow
                clickable
                sx={{
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: 'none',
                  minHeight: 48,
                  px: 5,
                  backgroundColor: 'transparent',
                  '&& .table-row-text': { color: 'text.primary' },
                  '&:hover': {
                    backgroundColor: 'action.hover',
                    borderColor: 'primary.main',
                  },
                  '& .MuiButton-root': { borderRadius: '999px' },
                }}
                onClick={() =>
                  'companies' in row ? handleEditUser(row) : null
                }
                key={row.id}
              >
                <TextIconRow clickable text={'name' in row ? row.name : '--'} />
                <TextIconRow
                  clickable
                  text={getUserProfileLabel(
                    'companies' in row ? row.companies : undefined,
                    company.id,
                  )}
                />
                {'token' in row && row.token && !row.hasAccess ? (
                  <STagButton
                    tooltipTitle={'Copiar link de convite'}
                    icon={SCopyIcon}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(
                        `${baseUrl}${RoutesEnum.SIGN_UP}/?token=${
                          row.token
                        }&email=${row.email || ''}`,
                      );
                    }}
                    sx={{ mr: 4, borderRadius: '999px' }}
                    text={'Copiar convite'}
                  />
                ) : canReset && 'companies' in row ? (
                  <SActionButton
                    size="small"
                    startIcon={<LockResetIcon />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setResetUser(row);
                    }}
                    sx={{ mr: 4, whiteSpace: 'nowrap' }}
                  >
                    Redefinir senha
                  </SActionButton>
                ) : (
                  <SText fontSize={13} color="text.secondary">
                    Cadastrado
                  </SText>
                )}
                <TextIconRow clickable text={row.email} />
                <StatusSelect
                  expiresDate={
                    'expires_date' in row ? row.expires_date : undefined
                  }
                  large
                  disabled
                  sx={{ maxWidth: '120px', borderRadius: '999px' }}
                  selected={
                    'companies' in row
                      ? userCompany?.status
                      : dayjs(row.expires_date).isAfter(dayjs())
                        ? StatusEnum.PENDING
                        : StatusEnum.EXPIRED
                  }
                  statusOptions={[]}
                />
                {'companies' in row ? (
                  <IconButtonRow
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditUser(row);
                    }}
                    icon={<EditIcon />}
                  />
                ) : (
                  <IconButtonRow
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteInvite(row.id);
                    }}
                    icon={<SDeleteIcon />}
                    loading={deleteInviteMut.isLoading}
                  />
                )}
              </STableRow>
            );
          }}
        />
      </STable>
      <STablePagination
        sx={{
          '& > div:last-child > *': {
            borderRadius: '999px',
            minWidth: 28,
            height: 28,
            maxHeight: 28,
          },
        }}
        mt={2}
        registersPerPage={pageSize}
        totalCountOfRegisters={
          isLoading || isLoadingInvites ? undefined : data.length
        }
        currentPage={page}
        onPageChange={setPage}
        pageSizeOptions={[...USERS_TABLE_PAGE_SIZES]}
        onRegistersPerPageChange={onRegistersPerPageChange}
      />
      {resetUser && (
        <ResetUserPasswordDialog
          open
          userId={resetUser.id}
          companyId={company.id}
          onClose={() => setResetUser(null)}
        />
      )}
    </>
  );
};
