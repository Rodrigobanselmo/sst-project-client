import { Box } from '@mui/material';
import CheckRounded from '@mui/icons-material/CheckRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';

import STooltip from '@v2/components/atoms/STooltip/STooltip';
import { ActionPlanOperationalScopeEnum } from '@v2/models/security/enums/action-plan-operational-grouping-filter.enum';

const SCOPE_LABEL: Record<ActionPlanOperationalScopeEnum, string> = {
  [ActionPlanOperationalScopeEnum.GLOBAL]: 'Equivalência GLOBAL',
  [ActionPlanOperationalScopeEnum.COMPANY]: 'Equivalência COMPANY',
};

export function ActionPlanOperationalGroupBadge({
  applicationsCount,
  scope,
}: {
  applicationsCount: number;
  scope?: ActionPlanOperationalScopeEnum | null;
}) {
  const grouped = applicationsCount > 1;
  const scopeLabel = scope ? SCOPE_LABEL[scope] : null;
  const label = grouped ? 'Agrupado' : 'Não agrupado';
  const title = grouped
    ? `Na visão Ações, esta ação possui ${applicationsCount} aplicações/origens.${
        scopeLabel ? `\n${scopeLabel}` : ''
      }`
    : `Na visão Ações, esta ação possui uma única aplicação/origem.${
        scopeLabel ? `\n${scopeLabel}` : ''
      }`;

  return (
    <STooltip
      minLength={0}
      placement="top"
      title={
        <Box component="span" sx={{ whiteSpace: 'pre-line' }}>
          {label}
          {'\n'}
          {title}
        </Box>
      }
    >
      <Box
        component="span"
        role="img"
        aria-label={label}
        tabIndex={0}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 36,
          height: 24,
          color: 'text.primary',
          flexShrink: 0,
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: 2,
            borderRadius: '4px',
          },
        }}
      >
        {grouped ? (
          <CheckRounded sx={{ fontSize: 20 }} />
        ) : (
          <CloseRounded sx={{ fontSize: 20 }} />
        )}
      </Box>
    </STooltip>
  );
}
