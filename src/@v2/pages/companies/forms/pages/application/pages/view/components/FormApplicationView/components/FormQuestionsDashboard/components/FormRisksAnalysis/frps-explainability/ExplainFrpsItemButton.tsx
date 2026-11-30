import { Box, IconButton, Tooltip } from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import type { FrpsAnalysisListItemType } from '@v2/services/forms/form-questions-answers-analysis/frps-explainability';
import { useFrpsExplainabilityOptional } from './FrpsExplainabilityContext';

type ExplainFrpsItemButtonProps = {
  analysisId: string;
  listItemType: FrpsAnalysisListItemType;
  itemName: string;
  itemKey?: string | null;
  riskFactorName?: string | null;
};

export function ExplainFrpsItemButton({
  analysisId,
  listItemType,
  itemName,
  itemKey,
  riskFactorName,
}: ExplainFrpsItemButtonProps) {
  const explainability = useFrpsExplainabilityOptional();
  if (!explainability) return null;

  return (
    <Tooltip
      arrow
      title={
        <Box>
          <Box sx={{ fontWeight: 700, mb: '4px' }}>Entender este item</Box>
          <Box>
            Abre a explicação técnica para compreender o significado deste item,
            sua relação com o fator de risco e a finalidade de utilizá-lo na
            análise.
          </Box>
        </Box>
      }
    >
      <IconButton
        type="button"
        aria-label="Entender este item"
        size="small"
        sx={{ width: '28px', height: '28px', color: 'text.secondary' }}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          explainability.openExplainItem({
            analysisId,
            listItemType,
            itemName,
            itemKey,
            riskFactorName,
          });
        }}
      >
        <HelpOutlineIcon sx={{ fontSize: '18px' }} />
      </IconButton>
    </Tooltip>
  );
}
