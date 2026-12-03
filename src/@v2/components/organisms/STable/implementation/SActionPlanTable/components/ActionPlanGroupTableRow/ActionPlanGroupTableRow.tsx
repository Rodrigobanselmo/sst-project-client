import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { ActionPlanGroupEffectiveness } from '@v2/pages/companies/action-plan/components/ActionPlanViewModal/components/ActionPlanGroupEffectiveness';
import { useAuth } from 'core/contexts/AuthContext';
import { usePermissionsAccess } from '@v2/hooks/usePermissionsAccess';
import { useState } from 'react';
import { Button } from '@mui/material';
import { ActionPlanGroupPlanning } from '@v2/pages/companies/action-plan/components/ActionPlanViewModal/components/ActionPlanGroupPlanning';
import { ActionPlanGroupEditCell } from './ActionPlanGroupEditCell';
import { ActionPlanStatusTypeTranslate } from '@v2/models/security/translations/action-plan-status-type.translaton';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { alpha, Box, IconButton } from '@mui/material';

import STooltip from '@v2/components/atoms/STooltip/STooltip';
import { ActionPlanRiskTypeLabel } from '../ActionPlanRiskTypeLabel/ActionPlanRiskTypeLabel';
import { STextRow } from '@v2/components/organisms/STable/addons/addons-rows/STextRow/STextRow';
import { ActionPlanRecommendationTypeBadge } from '@v2/components/organisms/STable/implementation/SActionPlanTable/components/ActionPlanRecommendationTypeBadge/ActionPlanRecommendationTypeBadge';
import { ActionPlanColumnsEnum } from '@v2/components/organisms/STable/implementation/SActionPlanTable/enums/action-plan-columns.enum';
import { getHiddenColumn } from '@v2/components/organisms/STable/implementation/SActionPlanTable/helpers/get-hidden-column';
import { ACTION_PLAN_GROUPED_COLUMN_ORDER } from '@v2/components/organisms/STable/implementation/SActionPlanTable/maps/action-plan-column-order';
import {
  formatActionPlanGroupRiskCount,
  uniqueActionPlanGroupRisks,
} from '@v2/components/organisms/STable/implementation/SActionPlanTable/helpers/unique-action-plan-group-risks';
import { STableRow } from '@v2/components/organisms/STable/common/STableRow/STableRow';
import { ActionPlanBrowseGroupModel } from '@v2/models/security/models/action-plan/action-plan-browse-group.model';
import {
  ActionPlanGroupApplicationsLabel,
  ActionPlanGroupSummaryText,
} from '@v2/pages/companies/action-plan/components/ActionPlanTable/components/ActionPlanGroupSummary/ActionPlanGroupSummary';

const COLUMN_ORDER = ACTION_PLAN_GROUPED_COLUMN_ORDER;

export function ActionPlanGroupTableRow({
  group,
  companyId,
  disabledResponsible,
  expanded,
  onToggle,
  hiddenColumns,
  riskSubgroup = false,
}: {
  group: ActionPlanBrowseGroupModel;
  companyId: string;
  disabledResponsible?: boolean;
  riskSubgroup?: boolean;
  expanded: boolean;
  onToggle: () => void;
  hiddenColumns: Record<ActionPlanColumnsEnum, boolean>;
}) {
  const { user } = useAuth();
  const { isMasterAdmin } = usePermissionsAccess();
  const planningSource = group.applications.find(
    (row) =>
      isMasterAdmin || (user?.id && row.responsible?.id === String(user.id)),
  );
  const [planning, setPlanning] = useState(false);
  const [effectiveness, setEffectiveness] = useState(false);
  const effectivenessAction =
    !riskSubgroup && planningSource && group.applications.length > 1 ? (
      <Box sx={{ mt: '16px' }} onClick={(event) => event.stopPropagation()}>
        <Button
          size="small"
          sx={{ fontSize: 11, borderRadius: '999px' }}
          startIcon={<AutoAwesomeOutlinedIcon />}
          onClick={() => setEffectiveness(true)}
        >
          Analisar eficácia do grupo com IA
        </Button>
        {effectiveness && (
          <ActionPlanGroupEffectiveness
            companyId={companyId}
            source={planningSource.uuid}
            onClose={() => setEffectiveness(false)}
          />
        )}
      </Box>
    ) : null;
  const cells = COLUMN_ORDER.filter(
    (column) => !getHiddenColumn(hiddenColumns, column),
  ).map((column) => {
    if (column === ActionPlanColumnsEnum.CHECK_BOX) {
      return (
        <Box key={column} onClick={(event) => event.stopPropagation()}>
          <IconButton
            size="small"
            aria-expanded={expanded}
            aria-label={
              riskSubgroup
                ? `${expanded ? 'Recolher' : 'Expandir'} aplicações de ${group.risks[0]?.name}`
                : expanded
                  ? 'Recolher origens'
                  : 'Expandir origens'
            }
            onClick={onToggle}
          >
            {expanded ? (
              <KeyboardArrowDownIcon fontSize="small" />
            ) : (
              <KeyboardArrowRightIcon fontSize="small" />
            )}
          </IconButton>
        </Box>
      );
    }

    if (column === ActionPlanColumnsEnum.ORIGIN) {
      return (
        <ActionPlanGroupApplicationsLabel
          key={column}
          count={group.applicationsCount}
        />
      );
    }

    if (
      (column === ActionPlanColumnsEnum.RISK &&
        (!riskSubgroup ||
          getHiddenColumn(
            hiddenColumns,
            ActionPlanColumnsEnum.RECOMMENDATION,
          ))) ||
      (column === ActionPlanColumnsEnum.RECOMMENDATION && riskSubgroup)
    ) {
      if (group.risksCount > 1) {
        const distinctRisks = uniqueActionPlanGroupRisks(group.risks);
        return (
          <Box key={column} sx={{ minWidth: 0 }}>
            <STooltip
              minLength={0}
              placement="right"
              withWrapper
              title={
                <Box
                  component="ul"
                  sx={{ m: 0, pl: 2, py: 0.5, maxWidth: 420 }}
                >
                  {distinctRisks.map((risk) => (
                    <Box component="li" key={risk.id} sx={{ mb: 0.5 }}>
                      {risk.name}
                    </Box>
                  ))}
                </Box>
              }
            >
              <STextRow
                text={formatActionPlanGroupRiskCount(distinctRisks.length)}
                tooltipTitle=""
                tooltipMinLength={Number.MAX_SAFE_INTEGER}
              />
            </STooltip>
            {effectivenessAction}
          </Box>
        );
      }

      const singleRisk = group.risks[0];
      return (
        <Box
          key={column}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            minWidth: 0,
            pl: riskSubgroup ? '16px' : 0,
          }}
        >
          {singleRisk && (
            <ActionPlanRiskTypeLabel
              type={singleRisk.type}
              subTypes={singleRisk.subTypes}
            />
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <STextRow
              text={singleRisk?.name || '—'}
              tooltipMinLength={20}
              bottomText={
                riskSubgroup
                  ? `${group.applicationsCount} ${group.applicationsCount === 1 ? 'aplicação' : 'aplicações'}`
                  : singleRisk?.severity != null
                    ? `Severidade ${singleRisk.severity}`
                    : undefined
              }
            />
            {effectivenessAction}
          </Box>
        </Box>
      );
    }

    if (column === ActionPlanColumnsEnum.RECOMMENDATION) {
      return (
        <Box
          key={column}
          sx={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}
        >
          {group.recommendation.type && !group.recommendation.multiple && (
            <ActionPlanRecommendationTypeBadge
              type={group.recommendation.type}
              variant="text"
            />
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <STextRow
              fontSize={12}
              textProps={{ fontWeight: 700 }}
              tooltipMinLength={30}
              lineNumber={2}
              text={group.recommendation.name || 'Múltiplas recomendações'}
              bottomText={`${group.applicationsCount} ${group.applicationsCount === 1 ? 'aplicação' : 'aplicações'}`}
            />
            {!riskSubgroup &&
              planningSource &&
              group.applications.length > 1 && (
                <Box onClick={(event) => event.stopPropagation()}>
                  <Button
                    size="small"
                    sx={{ fontSize: 11, borderRadius: '999px' }}
                    startIcon={<AutoAwesomeOutlinedIcon />}
                    onClick={() => setPlanning(true)}
                  >
                    Planejar este grupo com IA
                  </Button>
                  {planning && (
                    <ActionPlanGroupPlanning
                      companyId={companyId}
                      source={planningSource.uuid}
                      onClose={() => setPlanning(false)}
                    />
                  )}
                </Box>
              )}
          </Box>
        </Box>
      );
    }

    if (column === ActionPlanColumnsEnum.STATUS) {
      if (!riskSubgroup) {
        return (
          <ActionPlanGroupEditCell
            key={column}
            companyId={companyId}
            group={group}
            field="status"
          />
        );
      }
      if (riskSubgroup) {
        const counts = new Map<string, number>();
        group.applications.forEach((application) => {
          const label = ActionPlanStatusTypeTranslate[application.status];
          counts.set(label, (counts.get(label) ?? 0) + 1);
        });
        return (
          <Box key={column} sx={{ fontSize: 12, lineHeight: 1.5 }}>
            {Array.from(counts, ([label, count]) => (
              <Box key={label}>
                {label}: {count}
              </Box>
            ))}
          </Box>
        );
      }
      return (
        <ActionPlanGroupSummaryText key={column} group={group} field="status" />
      );
    }

    if (column === ActionPlanColumnsEnum.RESPONSIBLE) {
      if (!riskSubgroup && !disabledResponsible) {
        return (
          <ActionPlanGroupEditCell
            key={column}
            companyId={companyId}
            group={group}
            field="responsible"
          />
        );
      }
      return (
        <ActionPlanGroupSummaryText
          key={column}
          group={group}
          field="responsible"
        />
      );
    }

    if (column === ActionPlanColumnsEnum.VALID_DATE) {
      if (!riskSubgroup) {
        return (
          <ActionPlanGroupEditCell
            key={column}
            companyId={companyId}
            group={group}
            field="validDate"
          />
        );
      }
      return (
        <ActionPlanGroupSummaryText
          key={column}
          group={group}
          field="validDate"
        />
      );
    }

    return <Box key={column} />;
  });

  return (
    <STableRow
      clickable
      onClick={onToggle}
      minHeight={35}
      sx={{
        borderRadius: 0,
        border: 0,
        borderBottom: '1px solid',
        borderColor: !riskSubgroup && !expanded ? 'divider' : 'transparent',
        px: '12px',
        py: '10px',
        backgroundColor: 'transparent',
        boxShadow: 'none',
        transition: 'border-color 150ms ease, background-color 150ms ease',
        '&:hover, &:focus-within': {
          borderColor:
            !riskSubgroup && !expanded ? 'primary.border' : 'transparent',
          backgroundColor: (theme) =>
            alpha('#ccdf52', theme.palette.mode === 'dark' ? 0.12 : 0.18),
        },
      }}
    >
      {cells}
    </STableRow>
  );
}
