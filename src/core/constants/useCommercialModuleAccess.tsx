import { ReactElement } from 'react';
import { Tooltip } from '@mui/material';
import { useQuery } from 'react-query';

import { api } from 'core/services/apiClient';
import { PermissionCompanyEnum } from 'project/enum/permissionsCompany';

export type CommercialModuleAccessState = 'enabled' | 'consultation' | 'blocked';

export type CommercialModuleAccess = Partial<
  Record<PermissionCompanyEnum, CommercialModuleAccessState>
>;

export const COMMERCIAL_MODULE_CONSULTATION_TOOLTIP =
  'Este módulo não está habilitado para a empresa. Os registros existentes permanecem disponíveis para consulta. Para realizar novas operações, solicite a habilitação do módulo.';

export function useCommercialModuleAccess(companyId?: string | null) {
  return useQuery(
    ['commercial-module-access', companyId],
    async () => {
      const response = await api.get<CommercialModuleAccess>(
        `/company/${companyId}/commercial-module-access`,
      );
      return response.data;
    },
    {
      enabled: !!companyId,
      staleTime: 60 * 1000,
    },
  );
}

export function useFormsConsultation(companyId?: string | null) {
  const { data } = useCommercialModuleAccess(companyId);
  return data?.[PermissionCompanyEnum.forms] === 'consultation';
}

export function useModuleConsultation(
  companyId: string | null | undefined,
  code: PermissionCompanyEnum,
) {
  const { data } = useCommercialModuleAccess(companyId);
  return data?.[code] === 'consultation';
}

export function ConsultationLockedAction({
  locked,
  children,
}: {
  locked: boolean;
  children: ReactElement;
}) {
  if (!locked) return children;
  return (
    <Tooltip title={COMMERCIAL_MODULE_CONSULTATION_TOOLTIP}>
      <span style={{ display: 'inline-flex' }}>{children}</span>
    </Tooltip>
  );
}
