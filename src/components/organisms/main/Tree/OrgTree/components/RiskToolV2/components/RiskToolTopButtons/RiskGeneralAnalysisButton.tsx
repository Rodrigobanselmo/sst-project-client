import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { Box } from '@mui/material';
import STooltip from 'components/atoms/STooltip';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useRiskFactorsAiOptional } from '../../risk-factors-ai/RiskFactorsAiProvider';

export function RiskGeneralAnalysisButton() {
  const ai = useRiskFactorsAiOptional();
  if (!ai?.openGeneral) return null;
  return (
    <STooltip
      withWrapper
      title={
        <Box sx={{ maxWidth: 330 }}>
          <Box component="strong" sx={{ display: 'block', mb: 3 }}>
            Análise geral com IA
          </Box>
          Analisa o contexto de forma ampla e pode propor vários fatores de
          risco, fontes geradoras, medidas de controle e recomendações. Os
          campos sugeridos dependem dos dados disponíveis e do escopo da
          análise. Revise as sugestões antes de aplicá-las.
        </Box>
      }
    >
      <SActionButton
        type="button"
        appearance="brand-light"
        size="small"
        startIcon={<AutoAwesomeOutlinedIcon sx={{ fontSize: 18 }} />}
        onClick={ai.openGeneral}
      >
        Análise geral com IA
      </SActionButton>
    </STooltip>
  );
}
