import { Alert, Box, CircularProgress, Typography } from '@mui/material';
import { SActionButton } from '@v2/components/atoms/SActionButton/SActionButton';
import type { CharacterizationAiRiskAnalysisState } from '../../hooks/useCharacterizationAiRiskAnalysisState';
export function AiAnalysisPersistenceStatus({
  analysis,
  hideSaved = false,
}: {
  analysis: CharacterizationAiRiskAnalysisState;
  hideSaved?: boolean;
}) {
  const state = analysis.persistence;
  if (!state?.enabled) return null;
  if (hideSaved && state.status === 'saved') return null;
  if (state.status === 'error')
    return (
      <Alert severity="warning" sx={{ my: 4 }}>
        {state.message}
        <Box sx={{ mt: 3 }}>
          <SActionButton
            size="small"
            onClick={state.conflict ? state.reload : state.retry}
          >
            {state.conflict ? 'Carregar versão salva' : 'Tentar novamente'}
          </SActionButton>
        </Box>
      </Alert>
    );
  return (
    <Box
      role="status"
      sx={{ display: 'flex', alignItems: 'center', gap: 3, py: 3 }}
    >
      {state.status !== 'saved' && <CircularProgress size={12} />}
      <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
        {state.status === 'loading'
          ? 'Carregando análise salva…'
          : state.status === 'saving'
            ? 'Salvando revisão…'
            : 'Revisão salva para esta entidade'}
      </Typography>
    </Box>
  );
}
