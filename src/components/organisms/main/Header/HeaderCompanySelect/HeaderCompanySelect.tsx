import Box from '@mui/material/Box';
import SArrowUpFilterIcon from 'assets/icons/SArrowUpFilterIcon';
import { SAutocompleteSelect } from '@v2/components/forms/fields/SAutocompleteSelect/SAutocompleteSelect';
import {
  documentsHeaderChipShellSx,
  getHeaderChipListMaxHeightPx,
  headerChipCompactAutocompleteSx,
  headerChipCompactInputProps,
  headerChipCompactListSx,
  headerChipCompactPaperComponentsProps,
} from '@v2/components/organisms/workspace/documentsHeaderChipSelectPreset';
import { useApplyHeaderCompanyChange } from '../hooks/useApplyHeaderCompanyChange';
import { useApplyHomeScopeChange } from '../hooks/useApplyHomeScopeChange';
import { useSidebarDrawer } from 'core/contexts/SidebarContext';
import {
  HOME_ALL_GROUP_COMPANIES_VALUE,
  isHomeCompanyPage,
  resolveHeaderCompaniesQueryType,
  shouldRestrictCompanySelectorToBusinessGroup,
} from 'core/constants/home-business-group-scope.constants';
import { useAuth } from 'core/contexts/AuthContext';
import { IdsEnum } from 'core/enums/ids.enums';
import { useHomeBusinessGroupScope } from 'core/hooks/useHomeBusinessGroupScope';
import { ICompany } from 'core/interfaces/api/ICompany';
import { useQueryCompanies } from 'core/services/hooks/queries/useQueryCompanies';
import { useQueryCompany } from 'core/services/hooks/queries/useQueryCompany';
import { isCompanyMaxAdminRole } from 'core/utils/auth/frps-privacy-auth';
import { getCompanyName } from 'core/utils/helpers/companyName';
import { useRouter } from 'next/router';
import { useMemo } from 'react';

import { usePermissionsAccess } from '@v2/hooks/usePermissionsAccess';

import { RoutesParamsEnum } from '../Location/hooks/useLocation';
import { STBox } from '../Tenant/Tenant';

const COMPANIES_PAGE_TAKE = 400;

type CompanyOption = { label: string; value: string; company?: ICompany };

export function HeaderCompanySelect(): JSX.Element | null {
  const { isTablet } = useSidebarDrawer();
  const router = useRouter();
  const { pathname, query } = router;
  const { data: company } = useQueryCompany();
  const { user } = useAuth();
  const { data: homeCompany } = useQueryCompany(user?.companyId);
  const { hasBusinessGroup, businessGroupId, isGroupConsolidated } =
    useHomeBusinessGroupScope();
  const { isMasterAdmin } = usePermissionsAccess();
  const companyId = (query.companyId as string) || company.id;
  const { applyCompanyChange } = useApplyHeaderCompanyChange();
  const { applyAllGroupCompaniesScope, applyHomeCompanySelection } =
    useApplyHomeScopeChange();

  const includeCompany = pathname.includes(RoutesParamsEnum.COMPANY);
  const includeClinic = pathname.includes(RoutesParamsEnum.CLINIC);
  const isHomePage = isHomeCompanyPage(pathname);
  const restrictSelectorToBusinessGroup =
    shouldRestrictCompanySelectorToBusinessGroup({
      isCompanyRoute: includeCompany,
      hasBusinessGroup,
      businessGroupId,
    });

  // Usuários comuns não têm permissão em GET /company.
  // Consultoria + Administrador Máximo, dentro de um grupo, usa GET /company?groupId=
  // (carteira por contrato ∩ membros). Demais continuam em /by-user.
  const companiesQueryType = resolveHeaderCompaniesQueryType({
    isMasterAdmin,
    homeCompanyIsConsulting: !!homeCompany?.isConsulting,
    isCompanyMaxAdmin: isCompanyMaxAdminRole(user?.roles),
    restrictToBusinessGroup: restrictSelectorToBusinessGroup,
  });

  const { companies, isLoading } = useQueryCompanies(
    1,
    {
      isClinic: includeClinic,
      disabled: !includeCompany,
      ...(restrictSelectorToBusinessGroup && businessGroupId
        ? { groupId: businessGroupId }
        : {}),
    },
    COMPANIES_PAGE_TAKE,
    companiesQueryType,
  );

  const options: CompanyOption[] = useMemo(() => {
    const companyOptions = (companies?.length ? [...companies] : [])
      .sort((a, b) =>
        getCompanyName(a).localeCompare(getCompanyName(b), 'pt-BR', {
          sensitivity: 'base',
        }),
      )
      .map((c) => ({
        label: getCompanyName(c),
        value: c.id,
        company: c,
      }));

    if (!restrictSelectorToBusinessGroup) {
      return companyOptions;
    }

    return [
      {
        label: 'Todas as empresas do grupo',
        value: HOME_ALL_GROUP_COMPANIES_VALUE,
      },
      ...companyOptions,
    ];
  }, [companies, restrictSelectorToBusinessGroup]);

  const displayName = isGroupConsolidated
    ? 'Todas as empresas do grupo'
    : getCompanyName(company);

  const value: CompanyOption | null = useMemo(() => {
    if (isGroupConsolidated) {
      return (
        options.find((o) => o.value === HOME_ALL_GROUP_COMPANIES_VALUE) ?? {
          label: 'Todas as empresas do grupo',
          value: HOME_ALL_GROUP_COMPANIES_VALUE,
        }
      );
    }

    const fromList = options.find((o) => o.value === companyId);
    if (fromList) return fromList;
    if (companyId && company?.id === companyId) {
      return {
        label: displayName,
        value: company.id,
        company,
      };
    }
    return null;
  }, [options, companyId, company, displayName, isGroupConsolidated]);

  if (!includeCompany) return null;

  const listMaxHeightPx = getHeaderChipListMaxHeightPx(options.length);

  return (
    <STBox
      ml="auto"
      display={isTablet ? 'none' : 'flex'}
      sx={{
        cursor: 'default',
        ...documentsHeaderChipShellSx,
        width: { md: 280, xl: 320 },
        minWidth: 260,
        maxWidth: 340,
        '& .MuiInputBase-input': { fontWeight: 700 },
        borderRadius: '999px',
        boxShadow: 'none',
        border: '1px solid',
        borderColor: 'divider',
        minHeight: 32,
        '&:hover, &:focus-within': { borderColor: 'primary.main' },
      }}
      onClick={(e) => e.stopPropagation()}
      title={displayName}
      id={IdsEnum.COMPANY_SELECT_NAVBAR}
    >
      <SArrowUpFilterIcon
        sx={{
          fontSize: '20px',
          mt: 0,
          mr: 0.75,
          flexShrink: 0,
          transform: 'rotate(-180deg)',
        }}
      />
      <Box sx={{ flex: 1, minWidth: 0 }} onClick={(e) => e.stopPropagation()}>
        <SAutocompleteSelect<CompanyOption, false, undefined, undefined>
          isOptionEqualToValue={(a, b) => a.value === b.value}
          ListboxProps={{
            style: { maxHeight: listMaxHeightPx },
            sx: headerChipCompactListSx(listMaxHeightPx),
          }}
          componentsProps={headerChipCompactPaperComponentsProps(
            listMaxHeightPx,
          )}
          label=""
          placeholder={value ? '' : 'Selecione a empresa'}
          options={options}
          value={value}
          getOptionLabel={(o) => o.label}
          onChange={(_, option) => {
            if (!option) return;

            if (
              restrictSelectorToBusinessGroup &&
              option.value === HOME_ALL_GROUP_COMPANIES_VALUE
            ) {
              if (!isGroupConsolidated && businessGroupId) {
                applyAllGroupCompaniesScope(businessGroupId);
              }
              return;
            }

            if (option.company) {
              if (isHomePage) {
                if (option.company.id !== companyId || isGroupConsolidated) {
                  void applyHomeCompanySelection(
                    option.company,
                    businessGroupId,
                  );
                }
                return;
              }

              if (option.company.id !== companyId) {
                void applyCompanyChange(option.company);
              }
            }
          }}
          loading={isLoading}
          inputProps={{
            ...headerChipCompactInputProps,
            sx: {
              ...headerChipCompactInputProps.sx,
              '& .MuiInputBase-input': {
                ...headerChipCompactInputProps.sx['& .MuiInputBase-input'],
                fontWeight: 700,
              },
            },
          }}
          sx={headerChipCompactAutocompleteSx}
        />
      </Box>
    </STBox>
  );
}
