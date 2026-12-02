import React from 'react';

import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import SIconButton from 'components/atoms/SIconButton';

import { RiskFactorAiField } from './risk-factors-ai-scope.util';
import { useRiskFactorsAiOptional } from './RiskFactorsAiProvider';

const FIELD_TOOLTIP: Record<RiskFactorAiField, string> = {
  generateSource: 'Sugestão de IA para fonte geradora',
  existingEngineeringMeasures: 'Sugestão de IA para EPC/ENG existente',
  existingAdministrativeMeasures:
    'Sugestão de IA para medida administrativa existente',
  recommendedEngineeringMeasures:
    'Sugestão de IA para recomendação de engenharia',
  recommendedAdministrativeMeasures:
    'Sugestão de IA para recomendação administrativa',
};

export function RiskFactorFieldAiButton({
  riskId,
  riskName,
  field,
}: {
  riskId?: string;
  riskName?: string;
  field: RiskFactorAiField;
}) {
  const ai = useRiskFactorsAiOptional();
  if (!ai || !riskId) return null;

  return (
    <SIconButton
      size="small"
      tooltip={FIELD_TOOLTIP[field]}
      aria-label={FIELD_TOOLTIP[field]}
      sx={{ p: 0.25 }}
      onClick={(event) => {
        event.stopPropagation();
        ai.openField({ riskId, riskName, field });
      }}
    >
      <AutoAwesomeOutlinedIcon sx={{ fontSize: 16 }} />
    </SIconButton>
  );
}

export function RiskFactorRiskAiButton({
  riskId,
  riskName,
  originName,
}: {
  riskId?: string;
  riskName?: string;
  originName?: string;
}) {
  const ai = useRiskFactorsAiOptional();
  if (!ai || !riskId) return null;

  const label = originName
    ? `Gerar sugestões de IA para toda a linha de ${originName}`
    : 'Analisar este fator de risco com IA';

  return (
    <SIconButton
      size="small"
      tooltip={label}
      aria-label={label}
      sx={{ p: 0.25 }}
      onClick={(event) => {
        event.stopPropagation();
        ai.openRisk({ riskId, riskName });
      }}
    >
      <AutoAwesomeOutlinedIcon sx={{ fontSize: 16 }} />
    </SIconButton>
  );
}

export function RiskFactorProbabilityAiButton({
  riskId,
  riskName,
}: {
  riskId?: string;
  riskName?: string;
}) {
  const ai = useRiskFactorsAiOptional();
  if (
    !ai?.openProbability ||
    !ai.byRiskOccurrence ||
    !riskId ||
    !ai.byRiskOccurrence.canApproveProbability(ai.byRiskOccurrence.row)
  )
    return null;
  return (
    <SIconButton
      size="small"
      tooltip="Sugestão de IA para probabilidade efetiva"
      aria-label="Sugestão de IA para probabilidade efetiva"
      sx={{ p: 0.25, display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
      onClick={(event) => {
        event.stopPropagation();
        ai.openProbability!({ riskId, riskName });
      }}
    >
      <AutoAwesomeOutlinedIcon sx={{ fontSize: 16 }} />
    </SIconButton>
  );
}
