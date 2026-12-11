/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { PermissionEnum } from 'project/enum/permission.enum';
import { RoleEnum } from 'project/enum/roles.enums';
import { StatusEnum } from 'project/enum/status.enum';

import { rolesConstantMap } from 'core/constants/maps/roles.constant.map';
import { UserAccessScopeEnum } from 'core/enums/user-access-scope.enum';
import { ModalEnum } from 'core/enums/modal.enums';
import { useBusinessGroupCompanyContext } from 'core/hooks/useBusinessGroupCompanyContext';
import { useModal } from 'core/hooks/useModal';
import { usePreventAction } from 'core/hooks/usePreventAction';
import { useRegisterModal } from 'core/hooks/useRegisterModal';
import { IAccessGroup } from 'core/interfaces/api/IAccessGroup';
import { ICompany } from 'core/interfaces/api/ICompany';
import { useMutInviteUser } from 'core/services/hooks/mutations/user/useMutInviteUser';
import { useMutUpdateUserCompany } from 'core/services/hooks/mutations/user/useMutUpdateUserCompany';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { useQueryUser } from 'core/services/hooks/queries/useQueryUser';
import {
  IQueryCompanies,
  useQueryCompanies,
} from 'core/services/hooks/queries/useQueryCompanies';
import { removeDuplicate } from 'core/utils/helpers/removeDuplicate';
import {
  CONSULTING_USER_COMPANIES_TAKE,
  resolveConsultingEditCompanies,
  resolveInitialConsultingEditCompanies,
  shouldBlockConsultingUserSave,
} from 'core/utils/helpers/consulting-user-companies.helper';
import {
  getUserGroupLinkedCompanies,
  inferUserAccessScope,
  resolveCompaniesIdsForSubmit,
  resolveGroupCompaniesForScope,
  resolveGroupLinkedCompanyIds,
} from 'core/utils/helpers/user-access-scope.helper';
import { userManageSchema } from 'core/utils/schemas/user-manage.schema';

import { initialAccessGroupsSelectState } from '../../ModalSelectAccessGroup';
import { initialCompanySelectState } from '../../ModalSelectCompany';
import { useMutateAddUser } from '@v2/services/auth/user/add/hooks/useMutateAddUser';

export type IPermissionMap = Partial<Record<RoleEnum, string[]>>;

export const convertToPermissionsMap = (
  roles: RoleEnum[],
  permissions: string[],
) => {
  const permissionsMap: IPermissionMap = {};

  roles.forEach((role) => {
    permissionsMap[role] = permissions.filter(
      (permission) =>
        rolesConstantMap[role] &&
        rolesConstantMap[role].permissions?.includes(
          permission.split('-')[0] as PermissionEnum,
        ),
    );
  });
  return permissionsMap;
};

export const convertFromPermissionsMap = (permissions: IPermissionMap) => {
  const roles: RoleEnum[] = [];
  const permissionsList: string[] = [];

  Object.entries(permissions).forEach(([role, values]) => {
    if (Object.values(RoleEnum).includes(role as any)) {
      roles.push(role as RoleEnum);
      permissionsList.push(...values);
    }
  });

  return { roles, permissions: permissionsList };
};

type ResolveUserEditRolesParams = {
  roles?: RoleEnum[];
  permissions?: string[];
  permissionsMap?: IPermissionMap;
  group?: IAccessGroup | null;
};

/** UserCompany pode vir com roles/permissions vazios no banco; o perfil real está no AccessGroup. */
export function resolveUserEditRolesAndPermissions({
  roles = [],
  permissions = [],
  permissionsMap,
  group,
}: ResolveUserEditRolesParams): {
  roles: RoleEnum[];
  permissions: IPermissionMap;
} {
  const resolvedRoles = (
    roles.length ? roles : group?.roles || []
  ) as RoleEnum[];

  const resolvedPermissionStrings = permissions.length
    ? permissions
    : group?.permissions || [];

  const resolvedPermissionsMap =
    permissionsMap && Object.keys(permissionsMap).length > 0
      ? permissionsMap
      : convertToPermissionsMap(resolvedRoles, resolvedPermissionStrings);

  return {
    roles: resolvedRoles,
    permissions: resolvedPermissionsMap,
  };
}

export const initialUserState = {
  status: StatusEnum.ACTIVE,
  roles: [] as RoleEnum[],
  permissions: {} as IPermissionMap,
  errors: {
    roles: '',
  },
  email: '',
  sendEmail: true,
  company: null as ICompany | null,
  companies: [] as ICompany[],
  name: '',
  group: null as IAccessGroup | null,
  id: 0,
  employeeId: undefined as number | undefined,
  accessScope: UserAccessScopeEnum.SINGLE,
  linkedCompanyIds: [] as string[],
  onSubmit: (data: { id: number }) => {},
};

export const useAddUser = () => {
  const { registerModal, findModalData, isOpen } = useRegisterModal();
  const { onCloseModal, onStackOpenModal } = useModal();
  const initialDataRef = useRef(initialUserState);
  const hydratedModalRef = useRef<string | null>(null);
  const editLinksResolvedRef = useRef<string | null>(null);
  const userChangedScopeRef = useRef(false);
  const userChangedConsultingLinksRef = useRef(false);
  const [missingGroup, setMissingGroup] = useState(false);
  const [missingScopeSelection, setMissingScopeSelection] = useState(false);
  const [consultingLinksHydratedUserId, setConsultingLinksHydratedUserId] =
    useState<number | null>(null);

  const { handleSubmit, setError, control, setValue, reset, getValues } =
    useForm<any>({
      resolver: yupResolver(userManageSchema),
    });

  const inviteUserMut = useMutInviteUser();
  const addUserMut = useMutateAddUser();
  const updateUserMut = useMutUpdateUserCompany();

  const { preventUnwantedChanges } = usePreventAction();

  const { data: queryCompany } = useQueryCompany();

  const [userData, setUserData] = useState({
    ...initialUserState,
  });

  const isModalOpen = isOpen(ModalEnum.USER_ADD);

  const baseCompany = userData.company?.id
    ? userData.company
    : queryCompany?.id
      ? queryCompany
      : null;

  const {
    companyWithGroup,
    isBusinessGroup,
    businessGroupId,
    isLoadingGroupMembers,
    hasLoadedGroupMembers,
  } = useBusinessGroupCompanyContext(baseCompany);

  const activeCompany = companyWithGroup ?? baseCompany;

  const isConsulting = !!activeCompany?.isConsulting;
  const isEdit = !!userData.id;

  const { data: editUserDetails, isLoading: isLoadingEditUserLinks } =
    useQueryUser({
      userId:
        isModalOpen && isEdit && isBusinessGroup ? userData.id : undefined,
      companyId: activeCompany?.id,
    });

  const isConsultingLinksQueryEnabled =
    isModalOpen && isConsulting && isEdit && !!userData.id;

  const {
    companies: consultingCompanies = [],
    isLoading: isLoadingConsultingCompanies,
    isFetching: isFetchingConsultingCompanies,
    isSuccess: isConsultingCompaniesSuccess,
    isError: isConsultingCompaniesError,
  } = useQueryCompanies(
    1,
    {
      userId: isConsultingLinksQueryEnabled ? userData.id : undefined,
      findAll: true,
      disabled: !isConsultingLinksQueryEnabled,
    },
    CONSULTING_USER_COMPANIES_TAKE,
  );

  const hasHydratedConsultingLinks =
    !isConsultingLinksQueryEnabled ||
    consultingLinksHydratedUserId === userData.id;

  const isResolvingConsultingLinks = shouldBlockConsultingUserSave({
    isEdit,
    isConsulting,
    hasHydratedConsultingLinks,
  });

  const linkedCompanyIdsForEdit = useMemo(() => {
    if (userData.linkedCompanyIds?.length) return userData.linkedCompanyIds;
    if (userData.companies.length > 0) {
      return userData.companies.map((company) => company.id);
    }
    return activeCompany?.id ? [activeCompany.id] : [];
  }, [activeCompany?.id, userData.companies, userData.linkedCompanyIds]);

  useEffect(() => {
    if (!isModalOpen) {
      hydratedModalRef.current = null;
      editLinksResolvedRef.current = null;
      userChangedScopeRef.current = false;
      userChangedConsultingLinksRef.current = false;
      setConsultingLinksHydratedUserId(null);
      return;
    }

    const initialData = findModalData<Partial<typeof initialUserState>>(
      ModalEnum.USER_ADD,
    );

    if (
      !initialData ||
      !Object.keys(initialData)?.length ||
      (initialData as any).passBack
    ) {
      return;
    }

    const hydrationKey = JSON.stringify({
      id: initialData.id ?? 0,
      companyId: initialData.company?.id ?? '',
      email: initialData.email ?? '',
    });

    if (hydratedModalRef.current === hydrationKey) return;

    hydratedModalRef.current = hydrationKey;
    editLinksResolvedRef.current = null;
    userChangedScopeRef.current = false;
    userChangedConsultingLinksRef.current = false;
    setConsultingLinksHydratedUserId(null);

    setUserData((oldData) => {
      const { roles, permissions } = resolveUserEditRolesAndPermissions({
        roles: initialData.roles as RoleEnum[],
        permissionsMap: initialData.permissions as IPermissionMap,
        group: initialData.group ?? null,
      });

      const isConsultingEdit = !!(
        initialData.id && initialData.company?.isConsulting
      );

      const newData = {
        ...initialUserState,
        ...oldData,
        ...initialData,
        roles,
        permissions,
        sendEmail: initialData.id ? false : (initialData.sendEmail ?? true),
        companies: resolveInitialConsultingEditCompanies({
          isConsultingEdit,
          initialCompanies: initialData.companies,
          fallbackCompany: initialData.company,
        }),
      };

      initialDataRef.current = newData;
      reset({
        name: newData.name || '',
        email: newData.email || '',
      });
      return newData;
    });
  }, [findModalData, isModalOpen]);

  useEffect(() => {
    if (!isModalOpen || !isConsulting || !isEdit) return;
    if (!isConsultingLinksQueryEnabled) return;
    if (userChangedConsultingLinksRef.current) return;
    if (consultingLinksHydratedUserId === userData.id) return;
    if (isConsultingCompaniesError) return;
    if (isLoadingConsultingCompanies || isFetchingConsultingCompanies) return;
    if (!isConsultingCompaniesSuccess) return;

    const nextCompanies = resolveConsultingEditCompanies({
      fetchedCompanies: consultingCompanies,
      fallbackCompany: activeCompany,
    });

    setConsultingLinksHydratedUserId(userData.id);
    setUserData((oldData) => {
      const newData = {
        ...oldData,
        companies: nextCompanies,
        linkedCompanyIds: nextCompanies.map((company) => company.id),
      };

      initialDataRef.current = newData;
      return newData;
    });
  }, [
    activeCompany,
    consultingCompanies,
    consultingLinksHydratedUserId,
    isConsulting,
    isConsultingCompaniesError,
    isConsultingCompaniesSuccess,
    isConsultingLinksQueryEnabled,
    isEdit,
    isFetchingConsultingCompanies,
    isLoadingConsultingCompanies,
    isModalOpen,
    userData.id,
  ]);

  useEffect(() => {
    if (!isModalOpen || !isEdit || !isBusinessGroup || !hasLoadedGroupMembers) {
      return;
    }
    if (!activeCompany?.group?.companies?.length) return;
    if (!editUserDetails?.companies) return;
    if (userChangedScopeRef.current) return;

    const linkedInGroup = resolveGroupLinkedCompanyIds(
      activeCompany,
      editUserDetails.companies,
    );

    const resolutionKey = `${userData.id}:${[...linkedInGroup].sort().join(',')}`;
    if (editLinksResolvedRef.current === resolutionKey) return;

    editLinksResolvedRef.current = resolutionKey;

    setUserData((oldData) => {
      const nextData = {
        ...oldData,
        linkedCompanyIds: linkedInGroup,
        accessScope: inferUserAccessScope(activeCompany, linkedInGroup),
        companies: getUserGroupLinkedCompanies(activeCompany, linkedInGroup),
      };

      initialDataRef.current = nextData;
      return nextData;
    });
  }, [
    activeCompany,
    editUserDetails,
    hasLoadedGroupMembers,
    isBusinessGroup,
    isEdit,
    isModalOpen,
    userData.id,
  ]);

  const isResolvingEditLinks =
    (isEdit &&
      isBusinessGroup &&
      (isLoadingEditUserLinks || !editUserDetails?.companies)) ||
    isResolvingConsultingLinks;

  const onClose = (data?: any) => {
    onCloseModal(ModalEnum.USER_ADD, data);
    setUserData(initialUserState);
    reset();
    setMissingGroup(false);
    setMissingScopeSelection(false);
    hydratedModalRef.current = null;
    editLinksResolvedRef.current = null;
    userChangedScopeRef.current = false;
    userChangedConsultingLinksRef.current = false;
    setConsultingLinksHydratedUserId(null);
  };

  const onSubmit: SubmitHandler<{
    email?: string;
    name: string;
  }> = async (data) => {
    if (!userData.id && !data?.email && userData.sendEmail) {
      return setError('email', { message: 'E-mail é obrigatório' });
    }

    if (
      shouldBlockConsultingUserSave({
        isEdit: !!userData.id,
        isConsulting,
        hasHydratedConsultingLinks,
      })
    ) {
      return;
    }

    if (!userData?.group?.id) {
      return setMissingGroup(true);
    }

    const companiesIds = resolveCompaniesIdsForSubmit({
      scope: userData.accessScope,
      company: activeCompany,
      selectedCompanies: userData.companies,
      isEdit: !!userData.id,
      isBusinessGroup,
    });

    if (
      isBusinessGroup &&
      userData.accessScope !== UserAccessScopeEnum.SINGLE &&
      !companiesIds?.length
    ) {
      return setMissingScopeSelection(true);
    }

    if (
      isBusinessGroup &&
      userData.accessScope === UserAccessScopeEnum.SELECTED &&
      userData.companies.length === 0
    ) {
      return setMissingScopeSelection(true);
    }

    const { roles: effectiveRoles, permissions: effectivePermissionsMap } =
      resolveUserEditRolesAndPermissions({
        roles: userData.roles,
        permissionsMap: userData.permissions,
        group: userData.group,
      });

    if (effectiveRoles.length === 0 && !userData?.group?.id) {
      return setUserData((oldData) => ({
        ...oldData,
        errors: { roles: 'selecione ao menos uma role' },
      }));
    }

    const { permissions } = convertFromPermissionsMap(effectivePermissionsMap);

    const roles = effectiveRoles.filter((role) =>
      Object.values(RoleEnum).includes(role),
    );

    const submitData = {
      status: userData.status,
      roles: removeDuplicate(roles, { simpleCompare: true }),
      permissions: removeDuplicate(permissions, { simpleCompare: true }),
      companyId: activeCompany?.id,
      ...(userData.group ? { groupId: userData.group.id } : {}),
      ...(isConsulting
        ? { companiesIds: userData.companies.map((company) => company.id) }
        : {}),
      ...(isBusinessGroup && companiesIds?.length ? { companiesIds } : {}),
      name: data.name ?? userData.name,
      ...(userData.id ? {} : { email: data.email }),
    };

    if (userData.id == 0) {
      const createdUser = await addUserMut.mutateAsync({
        companyId: activeCompany?.id as string,
        groupId: submitData.groupId as number,
        name: submitData.name,
        email: submitData.email as string,
        employeeId: userData.employeeId,
        ...(isBusinessGroup && companiesIds?.length ? { companiesIds } : {}),
      });

      if (createdUser) userData.onSubmit(createdUser);
      onClose();
    } else {
      await updateUserMut.mutateAsync({
        ...submitData,
        userId: userData.id,
      });
      initialDataRef.current = {
        ...userData,
        linkedCompanyIds: companiesIds?.length
          ? companiesIds
          : userData.linkedCompanyIds,
        accessScope: userData.accessScope,
        companies: userData.companies,
      };
      onClose();
    }
  };

  const onEmailChanged = (userId: number, companyId: string, email: string) => {
    if (userData.id !== userId || userData.company?.id !== companyId) return;
    setUserData((current) =>
      current.id === userId && current.company?.id === companyId
        ? { ...current, email }
        : current,
    );
    setValue('email', email);
    initialDataRef.current = { ...initialDataRef.current, email };
  };

  const onCloseUnsaved = () => {
    const values = getValues();
    if (
      preventUnwantedChanges(
        { ...userData, ...values },
        initialDataRef.current,
        onClose,
      )
    )
      return;
    onClose();
  };

  const handleOpenAccessSelect = () => {
    const onSelectAccessGroup = (group: IAccessGroup) => {
      setUserData({
        ...userData,
        roles: group.roles,
        permissions: convertToPermissionsMap(group.roles, group.permissions),
        group,
      });

      setMissingGroup(false);
    };

    onStackOpenModal(ModalEnum.ACCESS_GROUP_SELECT, {
      title: 'Selecionar grupo de permissões',
      onSelect: onSelectAccessGroup,
    } as Partial<typeof initialAccessGroupsSelectState>);
  };

  const handleOpenCompanySelect = (query?: IQueryCompanies) => {
    if (isResolvingConsultingLinks) return;

    const onSelect = (companies: ICompany[]) => {
      userChangedConsultingLinksRef.current = true;
      setUserData({
        ...userData,
        companies,
      });
      setMissingScopeSelection(false);
    };

    onStackOpenModal(ModalEnum.COMPANY_SELECT, {
      userManagement: true,
      title: query?.isClinic
        ? 'Selecionar clínicas'
        : query?.isGroup
          ? 'Selecionar grupos empresariais'
          : 'Selecionar empresas',
      multiple: true,
      onSelect,
      selected: userData.companies,
      query,
    } as Partial<typeof initialCompanySelectState>);
  };

  const handleOpenGroupCompanySelect = () => {
    handleOpenCompanySelect({
      groupId: businessGroupId ?? activeCompany?.group?.id,
    });
  };

  const handleRemoveCompany = (company: ICompany) => {
    if (isResolvingConsultingLinks) return;

    userChangedConsultingLinksRef.current = true;
    setUserData({
      ...userData,
      companies: userData.companies.filter((c) => c.id !== company.id),
    });
  };

  const handleAccessScopeChange = (accessScope: UserAccessScopeEnum) => {
    userChangedScopeRef.current = true;

    const nextCompanies = resolveGroupCompaniesForScope(
      accessScope,
      activeCompany,
      userData.companies,
    );

    setUserData({
      ...userData,
      accessScope,
      companies:
        accessScope === UserAccessScopeEnum.SELECTED
          ? userData.companies
          : nextCompanies,
    });
    setMissingScopeSelection(false);
  };

  return {
    registerModal,
    onCloseUnsaved,
    onEmailChanged,
    onSubmit,
    onClose,
    loading:
      inviteUserMut.isLoading ||
      updateUserMut.isLoading ||
      addUserMut.isPending ||
      isResolvingConsultingLinks,
    userData,
    setUserData,
    control,
    handleSubmit,
    isEdit,
    handleOpenAccessSelect,
    handleOpenCompanySelect,
    handleOpenGroupCompanySelect,
    handleRemoveCompany,
    handleAccessScopeChange,
    isConsulting,
    isBusinessGroup,
    setValue,
    missingGroup,
    missingScopeSelection,
    isLoadingGroupMembers,
    hasLoadedGroupMembers,
    isResolvingEditLinks,
    isResolvingConsultingLinks,
    isConsultingCompaniesError,
  };
};

export type IUseAddUser = ReturnType<typeof useAddUser>;

export { inferUserAccessScope, getUserGroupLinkedCompanies };
