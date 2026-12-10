import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { Box } from '@mui/material';
import STooltip from 'components/atoms/STooltip';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import { useRiskFactorsAiOptional } from '../../risk-factors-ai/RiskFactorsAiProvider';

export function RiskGeneralAnalysisButton({
  command = false,
}: {
  command?: boolean;
}) {
  const ai = useRiskFactorsAiOptional();
  if (!ai?.openGeneral) return null;
  return (
    <STooltip
      withWrapper
      title={
        <Box sx={{ maxWidth: 330 }}>
          <Box component="strong" sx={{ display: 'block', mb: 3 }}>
            Adicionar e caracterizar riscos com IA
          </Box>
          Sugere riscos e sua caracterização, incluindo fontes geradoras,
          medidas de controle, recomendações e probabilidade, conforme os dados
          disponíveis. Revise as sugestões antes de aplicá-las.
        </Box>
      }
    >
      <SActionButton
        type="button"
        appearance={command ? 'command' : 'brand-light'}
        size="small"
        startIcon={<AutoAwesomeOutlinedIcon sx={{ fontSize: 18 }} />}
        onClick={ai.openGeneral}
      >
        Adicionar e caracterizar riscos com IA
      </SActionButton>
    </STooltip>
  );
}
