import { ActionPlanStatusTypeTranslate } from '@v2/models/security/translations/action-plan-status-type.translaton';
import { resolveActionPlanRiskAppearance } from '../helpers/resolve-action-plan-risk-appearance';
import { Box, Typography } from '@mui/material';
import { ActionPlanBrowseResultModel } from '@v2/models/security/models/action-plan/action-plan-browse-result.model';
import { recommendationTypeTranslation } from '@v2/models/security/translations/recommendation-type.translation';
import { riskTypeEnumTranslation } from '@v2/models/security/translations/risk-type.translation';
import { STextCopyRow } from '../../../addons/addons-rows/STextCopyRow/STextCopyRow';

// Mounted by the tooltip only when opened; uses the existing browse result.
function Summary({ row }: { row: ActionPlanBrowseResultModel }) {
  const sections = [
    ['Origem', `${row.originType}\n${row.origin.name}`],
    ['Recomendação', row.recommendation.name],
    [
      'Tipo de medida',
      recommendationTypeTranslation[row.recommendation.type] || 'Não informado',
    ],
    [
      'Agrupamento',
      row.hasMultipleApplications
        ? `Sim — ${row.actionApplicationsCount} aplicações/origens`
        : 'Não — uma aplicação/origem',
    ],
    ['Risco', `${riskTypeEnumTranslation[row.risk.type]}\n${row.risk.name}`],
    ['Fontes de geração', row.generateSourceNames || 'Não informadas'],
    [
      'Risco ocupacional',
      resolveActionPlanRiskAppearance(
        { ...row, level: row.ocupationalRisk },
        null,
      ).label || 'Não informado',
    ],
    ['Expostos', String(row.exposedWorkersCount)],
    ['Status', ActionPlanStatusTypeTranslate[row.status]],
    ['Responsável', row.responsible?.name || 'Não definido'],
    ['Prazo', row.formatedDoneAt],
  ];
  return (
    <Box
      sx={{
        p: '8px',
        maxHeight: 'min(560px, 65dvh)',
        overflowY: 'auto',
        overflowWrap: 'anywhere',
        '& .MuiTypography-root': { color: 'text.primary' },
      }}
    >
      <Typography sx={{ fontSize: 15, fontWeight: 700, mb: '12px' }}>
        Medida de controle · #{row.sequentialId}
      </Typography>
      {sections.map(([label, value]) => (
        <Box key={label} sx={{ mb: '10px' }}>
          <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
            {label}
          </Typography>
          <Typography
            sx={{ fontSize: 12, whiteSpace: 'pre-line', lineHeight: 1.5 }}
          >
            {value}
          </Typography>
        </Box>
      ))}
      <Typography sx={{ fontSize: 11 }}>Clique no ID para copiar.</Typography>
    </Box>
  );
}

export function ActionPlanIdSummary({
  row,
}: {
  row: ActionPlanBrowseResultModel;
}) {
  return (
    <STextCopyRow
      fontSize={12}
      lineNumber={1}
      text={String(row.sequentialId)}
      tooltipTitle={<Summary row={row} />}
      tooltipProps={{
        placement: 'right',
        componentsProps: {
          tooltip: {
            sx: {
              maxWidth: 'min(420px, calc(100vw - 32px))',
              bgcolor: 'background.paper',
              color: 'text.primary',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '16px',
              boxShadow: 6,
            },
          },
        },
      }}
      boxProps={{
        tabIndex: 0,
        'aria-label': `Resumo da medida ${row.sequentialId}`,
      }}
    />
  );
}
