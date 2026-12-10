import { useEffect } from 'react';
import { Box, Tooltip } from '@mui/material';
import { useRouter } from 'next/router';
import { CompanyActionEnum } from 'core/enums/company-action.enum';
import { companyPrimaryStagePath } from './company-primary-navigation.constants';
import { commercialModuleForDashboardPath } from './company-commercial-module';
import {
  COMMERCIAL_MODULE_CONSULTATION_TOOLTIP,
  useCommercialModuleAccess,
} from './useCommercialModuleAccess';

/** Closes an empty disabled module and identifies a module kept for consultation. */
export function CommercialModuleRouteGuard() {
  const router = useRouter();
  const companyId = typeof router.query.companyId === 'string' ? router.query.companyId : '';
  const code = commercialModuleForDashboardPath(router.asPath);
  const { data: access, isFetched, isError } = useCommercialModuleAccess(companyId || null);
  const state = code && access ? access[code] : undefined;

  useEffect(() => {
    if (!companyId || !code || !isFetched || isError) return;
    if (state !== 'blocked') return;
    const home = companyPrimaryStagePath(companyId, CompanyActionEnum.COMPANY_GROUP_PAGE);
    if (router.asPath.split('?')[0] === home) return;
    router.replace(home);
  }, [companyId, code, isError, isFetched, router, state]);

  if (state !== 'consultation') return null;

  return (
    <Tooltip title={COMMERCIAL_MODULE_CONSULTATION_TOOLTIP}>
      <Box
        sx={{
          mx: 8,
          mt: 6,
          mb: 2,
          px: 6,
          py: 3,
          borderRadius: '12px',
          border: '1px solid',
          borderColor: 'divider',
          color: 'text.secondary',
          fontSize: 13,
          lineHeight: 1.4,
        }}
      >
        Módulo disponível para consulta e conclusão das operações já iniciadas.
      </Box>
    </Tooltip>
  );
}
