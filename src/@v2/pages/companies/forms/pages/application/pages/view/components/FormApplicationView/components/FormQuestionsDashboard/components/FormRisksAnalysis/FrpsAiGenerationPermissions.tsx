import { Alert, Box, Typography } from '@mui/material';
import { useQueryFrpsPrivacySettings } from 'core/services/hooks/queries/useQueryFrpsPrivacySettings/useQueryFrpsPrivacySettings';

const labels: Record<number, string> = {
  1: 'Muito baixo',
  2: 'Baixo',
  3: 'Moderado',
};

/** Consulta das autorizações; a edição pertence ao cadastro da empresa. */
export function FrpsAiGenerationPermissions({
  companyId,
}: {
  companyId: string;
}) {
  const { data, isLoading, isError } = useQueryFrpsPrivacySettings(companyId);
  return (
    <Box sx={{ mb: 6, color: 'text.primary' }}>
      <Typography color="text.primary">
        Faixas liberadas para geração com IA
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Alto e Muito alto: padrão do sistema.
      </Typography>
      {isLoading ? (
        <Typography variant="body2">Carregando autorizações…</Typography>
      ) : isError ? (
        <Alert severity="error">Não foi possível carregar as liberações.</Alert>
      ) : (
        <>
          {!!data.aiGenerationAdditionalLevels?.length && (
            <Typography variant="body2" color="text.primary">
              {data.aiGenerationAdditionalLevels
                .map((level) => labels[level])
                .join(', ')}
              : liberação própria da empresa.
            </Typography>
          )}
          {data.aiGenerationInheritedSources?.map((source) => (
            <Typography
              key={source.companyId}
              variant="body2"
              color="text.primary"
            >
              {source.levels.map((level) => labels[level]).join(', ')}:
              autorização da consultoria {source.name}, válida para os usuários
              autorizados dela nos clientes com vínculo ativo.
            </Typography>
          ))}
          <Typography variant="body2" color="text.secondary">
            As faixas adicionais são configuradas em Editar empresa → Segurança
            SST → Privacidade do psicossocial. As permissões de acesso e
            execução de IA continuam sendo exigidas. O MASTER pode gerar em
            qualquer faixa.
          </Typography>
        </>
      )}
    </Box>
  );
}
